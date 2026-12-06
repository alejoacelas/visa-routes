# /// script
# requires-python = ">=3.10"
# dependencies = ["python-calamine==0.6.2", "rapidfuzz==3.14.3"]
# ///
"""Turn every non-student J-1 record in the IFP SEVIS workbooks into placement and host-site tables.

Usage: uv run --with python-calamine==0.6.2 --with rapidfuzz==3.14.3 python -I build.py <zip>

Person keys are read only inside each worker for deduplication. Birth dates, names and
participant street addresses are never read.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
import csv
from datetime import date, datetime
import gzip
import hashlib
import io
from io import BytesIO
import json
from pathlib import Path
import re
import unicodedata
from zipfile import ZipFile

from python_calamine import CalamineWorkbook
from rapidfuzz import fuzz

HERE = Path(__file__).parent
YEARS = range(2004, 2024)
# Statuses that mean the participant started the program (TRANSFERRED: moved on to another sponsor).
# NOSHOW and INVALID are kept in placements.csv.gz but not counted on sites.csv.gz.
HAPPENED = {"ACTIVE", "INACTIVE", "TERMINATED", "TRANSFERRED"}
FUNDING = ["AGENCY_CODE1_SUPP_TOTAL", "AGENCY_CODE2_SUPP_TOTAL", "INTL_ORG1_SUPP_TOTAL",
           "INTL_ORG2_SUPP_TOTAL", "EXV_GOVERNMENT_SUPP_TOTAL", "EXV_BINAT_COM_SUPP_TOTAL",
           "OTHER_ORG_SUPP_TOTAL", "PROGRAM_SPONSOR_TOTAL", "PERSONAL_FUND_TOTAL"]
NEEDED = ["Individual Key", "CATEGORY", "SPONSOR_NAME", "PROGRAM_NUMBER", "PRIMARY_SOA_NAME",
          "PRIMARY_SOA_ADDR1", "PRIMARY_SOA_ADDR2", "PRIMARY_SOA_CITY", "PRIMARY_SOA_STATE_CODE",
          "PRIMARY_SOA_POSTAL_CODE", "US_PHYSICALADDR_POSTAL_CODE", "COUNTRY_OF_CITIZENSHIP",
          "SUBJECT_FIELD_CODE", "PROG_START_DATE", "PROG_END_DATE", "DATE_OF_ENTRY",
          "VISA_ISSUE_DATE", "STATUS_CODE", *FUNDING]
BLANK_SITES = {"", "n a", "na", "none", "unknown", "b 6 b 7 c", "tbd", "null"}

# Academic or hospital host, judged from the site name alone.
ACADEMIC_OR_HOSPITAL = re.compile(
    r"universi|\buniv\b|\buc\b|\bu of\b|college|\bschool\b|\bschools\b|hospital|medical (center|centre|ctr|school|college|branch)|"
    r"school of medicine|health science|health system|healthcare system|\bclinic\b|"
    r"institute of technology|polytechnic|\bseminary\b|\bcuny\b|\bsuny\b|\bmit\b|\bucla\b|"
    r"\bucsf\b|\bucsd\b|\bnyu\b|\busc\b|cancer center|children s|medical college|"
    r"faculty of|department of (medicine|surgery|pediatrics|psychiatry)|\bcoll\b|\bharvard\b|\byale\b|"
    r"\bagcenter\b|\belementary\b|\bhigh school\b|language village|cancer institute|\bcancer inst\b|"
    r"\bu -|\bu\. |inst of technology|maritime academy", re.I)
# Government host or sponsor, judged from the name alone.
GOVERNMENT = re.compile(
    r"\bu ?s\b (dept|department|agency|army|navy|air force|embassy|geological|forest|fish)|united states|"
    r"\busda\b|\bnih\b|national institutes? of health|\bnasa\b|\bepa\b|environmental protection agency|"
    r"\bfda\b|food and drug administration|\bcdc\b|centers? for disease control|\bnoaa\b|national oceanic|"
    r"national weather service|forest service|geological survey|\busgs\b|national park service|"
    r"fish and wildlife service|department of (agriculture|energy|defense|interior|commerce|state|health|"
    r"veterans|the army|the navy|the air force|homeland|justice|labor|transportation|education)|"
    r"veterans affairs|\bva medical\b|national laborator|\bnational lab\b|\bnist\b|"
    r"national institute of standards|smithsonian|library of congress|\barmy\b|\bnavy\b|\bnaval\b|"
    r"air force|\bafb\b|federal reserve|\bstate of\b|\bcounty of\b|\bcity of\b|"
    r"\busaid\b|agency for international development|fulbright|voice of america|radio free|\bvoa\b|"
    r"national park|national monument|national historic|national wildlife refuge|national forest|"
    r"national cancer|national museum of|air and space museum|\bcourts?\b|court system|research unit|"
    r"ranger district|\busfs\b|agricultural research service|national laboratory|\bpnnl\b|\bnoaa\b|"
    r"center for coastal environmental health|usepa|\bnmfs\b|\bnwfsc\b|usuhs|afrri|trade commission|"
    r"national institute of allergy|jefferson lab", re.I)
# Government sponsors that run exchanges through outside hosts; other agencies host at their own sites.
EXCHANGE_AGENCY = re.compile(r"department of state|agency for international development|\busaid\b|fulbright", re.I)
# Hospital systems and medical research sponsors whose names lack the words above.
MEDICAL_SPONSOR = re.compile(r"medical|medicine|health|brigham|mass general|kaiser|mayo|sloan|dana.farber|"
                             r"cedars|research institute|clinic", re.I)
ABBREVIATIONS = {"intl": "international", "natl": "national", "assn": "association", "assoc": "association",
                 "ctr": "center", "cntr": "center", "fdn": "foundation", "fndn": "foundation", "inst": "institute",
                 "soc": "society", "svcs": "services", "mus": "museum", "amer": "american", "ste": "saint", "st": "saint",
                 "mt": "mount", "dept": "department", "univ": "university", "coll": "college"}
SUFFIXES = {"inc", "incorporated", "llc", "corp", "corporation", "co", "company", "ltd",
            "limited", "pc", "lp", "llp", "pllc", "plc", "na", "us", "usa"}
STREET_WORDS = {"street": "st", "avenue": "ave", "av": "ave", "road": "rd", "boulevard": "blvd",
                "drive": "dr", "lane": "ln", "court": "ct", "place": "pl", "parkway": "pkwy",
                "highway": "hwy", "square": "sq", "suite": "ste", "north": "n", "south": "s",
                "east": "e", "west": "w", "floor": "fl", "building": "bldg", "room": "rm",
                "circle": "cir", "terrace": "ter", "plaza": "plz", "first": "1st", "second": "2nd",
                "third": "3rd", "fourth": "4th", "fifth": "5th"}
UNIT_WORDS = {"ste", "rm", "fl", "unit", "apt", "bldg", "no", "dept", "mailstop", "ms"}
UNIT_SIGNAL = re.compile(r"\b(apt|apartment|unit|#)\s*\w|\bp\.?\s*o\.?\s*box\b", re.I)


def ascii_fold(text):
    return unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode().casefold()


def norm_name(text):
    """Lowercase words with punctuation, every 'the', and trailing corporate suffixes removed;
    common abbreviations spelled out."""
    text = ascii_fold(text).replace("&", " and ")
    text = re.sub(r"\bint['`]?l\b", "international", text)
    text = re.sub(r"[.'`]", "", text)
    words = [ABBREVIATIONS.get(w, w) for w in re.findall(r"[a-z0-9]+", text) if w != "the"]
    while len(words) > 1 and words[-1] in SUFFIXES:
        words.pop()
    return " ".join(words)


def norm_street(text):
    words = [STREET_WORDS.get(w, w) for w in re.findall(r"[a-z0-9#]+", re.sub(r"[.,'`]", "", ascii_fold(text)))]
    out, skip = [], False
    for w in words:
        if skip:
            skip = False
            continue
        if w in UNIT_WORDS or w == "#":
            skip = True
            continue
        if w.startswith("#"):
            continue
        out.append(w)
    return " ".join(out)


def zip5(value):
    """ZIPs come as floats such as 2139.0; restore leading zeros. ZIP+4 keeps its first five digits."""
    if value in ("", None):
        return ""
    if isinstance(value, float):
        value = str(int(value))
    digits = re.sub(r"\D", "", str(value).split("-")[0].split(".")[0])
    if not digits:
        return ""
    if len(digits) > 5:
        digits = digits[:5] if len(digits) == 9 else digits[:5]
    return digits.zfill(5)


def as_date(value):
    if isinstance(value, datetime):
        return value.date()
    return value if isinstance(value, date) else None


def number(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def text(value):
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return str(value).strip() if value is not None else ""


def read_year(args):
    """One workbook to deduplicated placements. Person keys stay inside this function."""
    path, year = args
    with ZipFile(path) as archive:
        name = next(n for n in archive.namelist()
                    if f"/Student/FY{year} " in n and not n.startswith("__MACOSX"))
        data = archive.read(name)
    audit = Counter()
    categories = Counter()
    statuses = Counter()
    seen = {}
    fy_start, fy_end = date(year - 1, 10, 1), date(year, 9, 30)
    with CalamineWorkbook.from_filelike(BytesIO(data)) as book:
        rows = book.get_sheet_by_index(0).iter_rows()
        header = next(rows)
        missing = [c for c in NEEDED if c not in header]
        if missing:
            raise ValueError(f"FY{year} lacks {missing}")
        i = {c: header.index(c) for c in NEEDED}
        for row in rows:
            audit["rows"] += 1
            category = text(row[i["CATEGORY"]]).upper()
            categories[category] += 1
            if category.startswith("STUDENT"):
                continue
            audit["non-student rows"] += 1
            start = as_date(row[i["PROG_START_DATE"]])
            if not start or not fy_start <= start <= fy_end:
                continue
            audit["program start in file FY"] += 1
            raw_site = text(row[i["PRIMARY_SOA_NAME"]])
            person = row[i["Individual Key"]]
            program = text(row[i["PROGRAM_NUMBER"]])
            key = (person, program, start, norm_name(raw_site) if raw_site else "", category)
            if key in seen:
                audit["duplicate person/program/start/site/category"] += 1
                continue
            end = as_date(row[i["PROG_END_DATE"]])
            funds = {c: number(row[i[c]]) for c in FUNDING}
            total = sum(v for v in funds.values() if v > 0)
            site_zip = zip5(row[i["PRIMARY_SOA_POSTAL_CODE"]])
            home_zip = zip5(row[i["US_PHYSICALADDR_POSTAL_CODE"]])
            status = text(row[i["STATUS_CODE"]]).upper()
            statuses[status] += 1
            seen[key] = {
                "fiscal_year": year, "category": category,
                "sponsor": text(row[i["SPONSOR_NAME"]]), "program_number": program,
                "site_name": raw_site, "site_addr1": text(row[i["PRIMARY_SOA_ADDR1"]]),
                "site_addr2": text(row[i["PRIMARY_SOA_ADDR2"]]),
                "site_city": text(row[i["PRIMARY_SOA_CITY"]]),
                "site_state": text(row[i["PRIMARY_SOA_STATE_CODE"]]).upper(), "site_zip": site_zip,
                "citizenship": text(row[i["COUNTRY_OF_CITIZENSHIP"]]),
                "subject_field_code": text(row[i["SUBJECT_FIELD_CODE"]]),
                "prog_start": start.isoformat(), "prog_end": end.isoformat() if end else "",
                "stay_months": round((end - start).days / 30.4375, 1) if end and end >= start else "",
                "status": status,
                "has_visa_date": int(as_date(row[i["VISA_ISSUE_DATE"]]) is not None),
                "has_entry_date": int(as_date(row[i["DATE_OF_ENTRY"]]) is not None),
                "personal_fund_share": round(max(funds["PERSONAL_FUND_TOTAL"], 0) / total, 3) if total else "",
                "participant_zip_is_site_zip": int(home_zip == site_zip) if home_zip and site_zip else "",
            }
    audit["placements"] = len(seen)
    return year, list(seen.values()), {"flow": dict(audit), "categories": dict(categories),
                                      "statuses": dict(statuses)}


class Union:
    def __init__(self):
        self.parent = {}

    def find(self, x):
        self.parent.setdefault(x, x)
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def join(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        self.parent[rb] = ra
        return True


FILLER = {"of", "the", "at", "and", "for", "dept", "department", "univ", "university", "main", "campus"}


def similar_names(a, b):
    """Same words apart from filler and one-to-one spelling slips (each pair at least 85% alike)."""
    wa, wb = set(a.split()), set(b.split())
    left, right = sorted(wa - wb - FILLER), sorted(wb - wa - FILLER)
    if len(left) != len(right):
        return False
    unused = list(right)
    for w in left:
        best = max(unused, key=lambda v: fuzz.ratio(w, v))
        if fuzz.ratio(w, best) < 85:
            return False
        unused.remove(best)
    return bool(wa & wb)


def same_org(site, sponsor):
    """Site name names the sponsor itself (exact, near-exact, or every word of the shorter in the longer)."""
    if not site or not sponsor:
        return False
    if site == sponsor or fuzz.ratio(site, sponsor) >= 90:
        return True
    shorter = min(site, sponsor, key=len)
    if len(shorter.split()) >= 2 and fuzz.token_set_ratio(site, sponsor) == 100:
        return True
    # One-word sponsor names (often acronyms such as EPRI) match a site whose name starts with them.
    return len(sponsor.split()) == 1 and len(sponsor) >= 3 and site.split()[0] == sponsor


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path)
    args = parser.parse_args()
    with ProcessPoolExecutor(max_workers=6) as pool:
        results = sorted(pool.map(read_year, [(args.zip.resolve(), y) for y in YEARS]),
                         key=lambda r: r[0])
    placements = [p for _, rows, _ in results for p in rows]
    audit = {str(y): a for y, _, a in results}
    print({y: a["flow"]["placements"] for y, a in audit.items()}, flush=True)

    # --- Site variants. A variant is one exact raw name at one ZIP (or city/state when no ZIP).
    for p in placements:
        p["_name"] = norm_name(p["site_name"]) if p["site_name"] else ""
        p["_loc"] = p["site_zip"] or f"nozip:{ascii_fold(p['site_city'])}:{p['site_state']}"
    raw_variants = {(p["site_name"], p["_loc"]) for p in placements if p["_name"] not in BLANK_SITES}
    union = Union()
    # Rule 1: same normalized name and ZIP. Each group is one node.
    groups = {(p["_name"], p["_loc"]) for p in placements if p["_name"] not in BLANK_SITES}
    rule1_merges = len(raw_variants) - len(groups)
    # Rule 2: same normalized street and ZIP, with similar names.
    street_counts = defaultdict(Counter)
    for p in placements:
        if p["_name"] not in BLANK_SITES and p["site_zip"]:
            street = norm_street(p["site_addr1"])
            if re.search(r"\d", street) and len(street) >= 5:
                street_counts[(p["_name"], p["_loc"])][street] += 1
    by_address = defaultdict(set)
    for g, counter in street_counts.items():
        by_address[(counter.most_common(1)[0][0], g[1])].add(g)
    rule2_merges = 0
    rule2_examples = []
    for (street, zipc), members in by_address.items():
        members = sorted(members)
        for a_i, a in enumerate(members):
            for b in members[a_i + 1:]:
                if a[0] != b[0] and similar_names(a[0], b[0]) and union.join(a, b):
                    rule2_merges += 1
                    if len(rule2_examples) < 60:
                        rule2_examples.append([a[0], b[0], zipc])
    for g in groups:
        union.find(g)

    # --- Site ids and attributes.
    cluster_of = {g: union.find(g) for g in groups}
    group_size = Counter((p["_name"], p["_loc"]) for p in placements if p["_name"] not in BLANK_SITES)
    clusters = defaultdict(list)
    for g, root in cluster_of.items():
        clusters[root].append(g)
    site_id_of = {}
    for root, members in clusters.items():
        top = max(members, key=lambda g: (group_size[g], g))
        sid = "s" + hashlib.sha1(f"{top[0]}|{top[1]}".encode()).hexdigest()[:10]
        for g in members:
            site_id_of[g] = sid
    for p in placements:
        p["site_id"] = site_id_of.get((p["_name"], p["_loc"]), "")

    # --- Self-hosting at the sponsor/site pair level.
    sponsor_norm = {s: norm_name(s) for s in {p["sponsor"] for p in placements}}
    counted = [p for p in placements if p["status"] in HAPPENED and p["site_id"]]
    sponsor_sites = defaultdict(Counter)
    sponsor_addresses = defaultdict(Counter)
    for p in counted:
        sponsor_sites[p["sponsor"]][p["site_id"]] += 1
        sponsor_addresses[p["sponsor"]][(norm_street(p["site_addr1"]), p["site_zip"])] += 1
    sole_site = {}  # sponsor -> its only site, when it has 3+ placements all at one site or one address
    for sponsor, sites in sponsor_sites.items():
        n = sum(sites.values())
        if n < 3:
            continue
        if len(sites) == 1:
            sole_site[sponsor] = ("site", next(iter(sites)))
        else:
            (addr, k), = sponsor_addresses[sponsor].most_common(1)
            if addr[0] and k == n:
                sole_site[sponsor] = ("address", addr)
    # Sponsors that mostly host their own visitors: their other sites in a ZIP where they have a
    # site named after themselves are treated as the sponsor's own premises.
    named = defaultdict(Counter)
    for p in counted:
        named[p["sponsor"]][same_org(p["_name"], sponsor_norm[p["sponsor"]])] += 1
    home_zips = defaultdict(set)
    for p in counted:
        n = named[p["sponsor"]]
        if n[True] > n[False] and p["site_zip"] and same_org(p["_name"], sponsor_norm[p["sponsor"]]):
            home_zips[p["sponsor"]].add(p["site_zip"])
    sponsor_type = {s: "academic_or_hospital" if ACADEMIC_OR_HOSPITAL.search(s)
                    or (MEDICAL_SPONSOR.search(s) and "foreign medical graduates" not in s.lower())
                    or re.search(r"universities", s, re.I)
                    else ("government_exchange" if EXCHANGE_AGENCY.search(s) else "government")
                    if GOVERNMENT.search(s) else "other" for s in sponsor_norm}
    pair_cache = {}
    for p in placements:
        pair = (p["sponsor"], p["site_id"])
        if pair not in pair_cache:
            reason = ""
            if same_org(p["_name"], sponsor_norm[p["sponsor"]]):
                reason = "name"
            elif p["sponsor"] in sole_site:
                kind, value = sole_site[p["sponsor"]]
                if kind == "site" and value == p["site_id"]:
                    reason = "sponsor_sole_site"
            if not reason and p["site_zip"] in home_zips.get(p["sponsor"], ()):
                reason = "sponsor_home_zip"
            pair_cache[pair] = reason
        reason = pair_cache[pair]
        if not reason and p["sponsor"] in sole_site and sole_site[p["sponsor"]][0] == "address" \
                and sole_site[p["sponsor"]][1] == (norm_street(p["site_addr1"]), p["site_zip"]):
            reason = "sponsor_sole_address"
        p["self_hosted"] = reason
        p["sponsor_type"] = sponsor_type[p["sponsor"]]

    # Site-level name flags, checked against every raw name variant of the site.
    variants = defaultdict(set)
    for p in placements:
        if p["site_id"]:
            variants[p["site_id"]].add(p["site_name"])
    site_academic = {sid: int(any(ACADEMIC_OR_HOSPITAL.search(v) for v in names)) for sid, names in variants.items()}
    site_government = {sid: int(any(GOVERNMENT.search(v) for v in names)) for sid, names in variants.items()}
    for p in placements:
        # Third party: a non-academic, non-government site that is not the sponsor's own, placed by a sponsor
        # that is not itself a university, hospital or government agency (their other sites are almost all
        # their own units). State Department and USAID exchange programs are kept: they place with outside hosts.
        p["third_party"] = int(bool(p["site_id"]) and not p["self_hosted"]
                               and not site_academic.get(p["site_id"]) and not site_government.get(p["site_id"])
                               and p["sponsor_type"] not in ("academic_or_hospital", "government"))

    # --- Sites table.
    by_site = defaultdict(list)
    for p in placements:
        if p["site_id"]:
            by_site[p["site_id"]].append(p)
    cats = sorted({p["category"] for p in placements})
    site_rows = []
    for sid, rows in by_site.items():
        happened = [p for p in rows if p["status"] in HAPPENED]
        basis = happened or rows
        raw = Counter(p["site_name"] for p in basis).most_common(1)[0][0]
        addr = Counter((p["site_addr1"], p["site_addr2"], p["site_city"], p["site_state"], p["site_zip"])
                       for p in basis).most_common(1)[0][0]
        sponsors = Counter(p["sponsor"] for p in happened)
        self_share = sum(bool(p["self_hosted"]) for p in happened) / len(happened) if happened else 0
        reasons = Counter(p["self_hosted"] for p in happened if p["self_hosted"])
        name = norm_name(raw)
        street = " ".join(x for x in addr[:2] if x)
        row = {"site_id": sid, "name": raw, "normalized_name": name,
               "street": street, "city": addr[2], "state": addr[3], "zip": addr[4],
               "first_year": min(p["fiscal_year"] for p in rows),
               "last_year": max(p["fiscal_year"] for p in rows),
               "placements": len(happened), "placements_any_status": len(rows),
               **{f"n_{c.lower().replace(' ', '_')}": sum(p["category"] == c for p in happened) for c in cats},
               "sponsors": "; ".join(f"{s} ({n})" for s, n in sponsors.most_common()),
               "n_sponsors": len(sponsors),
               "self_hosted": int(self_share > 0.5),
               "self_hosted_reason": "; ".join(f"{r} ({n})" for r, n in reasons.most_common()),
               "academic_or_hospital": site_academic[sid],
               "government": site_government[sid],
               "third_party_placements": sum(p["third_party"] for p in happened),
               "name_variants": len({p["site_name"] for p in rows}),
               "address_unit_or_po_box": int(bool(UNIT_SIGNAL.search(street)))}
        site_rows.append(row)
    site_rows.sort(key=lambda r: (-r["placements"], r["site_id"]))
    with gzip.GzipFile(HERE / "sites.csv.gz", "wb", compresslevel=9, mtime=0) as gz, \
            io.TextIOWrapper(gz, newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(site_rows[0]))
        writer.writeheader()
        writer.writerows(site_rows)

    fields = ["fiscal_year", "category", "sponsor", "program_number", "site_id", "citizenship",
              "subject_field_code", "prog_start", "prog_end", "stay_months", "status",
              "has_visa_date", "has_entry_date", "personal_fund_share",
              "participant_zip_is_site_zip", "self_hosted", "sponsor_type", "third_party"]
    with gzip.GzipFile(HERE / "placements.csv.gz", "wb", compresslevel=9, mtime=0) as gz, \
            io.TextIOWrapper(gz, newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(sorted(placements, key=lambda p: (p["fiscal_year"], p["category"], p["sponsor"],
                                                          p["site_id"], p["prog_start"], p["prog_end"],
                                                          p["citizenship"])))
    summary = {"years": audit,
               "site_merges": {"raw_name_zip_variants": len(raw_variants),
                               "rule1_same_normalized_name_and_zip": rule1_merges,
                               "rule2_same_street_and_zip_similar_name": rule2_merges,
                               "sites": len(site_rows), "rule2_examples": rule2_examples},
               "placements_without_site_name": sum(not p["site_id"] for p in placements),
               "sole_site_sponsors": len(sole_site)}
    (HERE / "build-audit.json").write_text(json.dumps(summary, indent=1, sort_keys=True) + "\n")
    print(json.dumps(summary["site_merges"], indent=1)[:3000])


if __name__ == "__main__":
    main()
