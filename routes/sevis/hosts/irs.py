# /// script
# requires-python = ">=3.10"
# dependencies = ["python-calamine==0.6.2", "rapidfuzz==3.14.3"]
# ///
"""Join sites.csv.gz to IRS exempt-organization records.

Usage: uv run --with python-calamine==0.6.2 --with rapidfuzz==3.14.3 python -I irs.py

Reads the public IRS files in raw/ (downloaded by hand, see FINDINGS.md):
  eo1.csv-eo4.csv          Exempt Organizations Business Master File extract (current exempt organizations)
  revocation.zip           Automatic-revocation list (organizations no longer exempt, so absent from the BMF)
  epostcard.zip            Form 990-N (e-Postcard) filings, one row per organization and tax year
  NNeo(fin)extract990*.zip SOI annual extract of Form 990 data; noemplyeesw3cnt is Part V line 2a, the
                           W-3 employee count that Part I line 5 repeats. A 0 there is recorded as "0w" when
                           the same return reports salaries, wages or payroll taxes (Part IX lines 5-7, 10),
                           because then 0 means "no W-3 of its own", not "no paid staff".
  NNeo(fin)extractez*.zip  SOI annual extract of Form 990-EZ data (no employee count on that form)
Writes sites-irs.csv.gz. Raw files are treated as data only.
"""
from collections import Counter, defaultdict
import csv
import gzip
import io
from pathlib import Path
import re
import sys
from zipfile import ZipFile

from rapidfuzz import fuzz

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from build import norm_name, norm_street, zip5  # noqa: E402

RAW = HERE / "raw"
FILING_REQ = {"01": "990 or 990-EZ", "02": "990-N (gross receipts normally under $50,000)",
              "03": "group return", "04": "990-BL", "06": "not required (church)",
              "07": "government 501(c)(1)", "13": "not required (religious)",
              "14": "not required (government instrumentality)", "00": "not required (other)"}
# Names this generic are too weak for a statewide match.
GENERIC = {"foundation", "research", "institute", "center", "society", "association", "council",
           "laboratory", "lab", "museum", "studio", "group", "trust", "fund", "project", "program"}
# Words an IRS name may add after a site's full name under the same-ZIP prefix rule. Others such as
# "foundation" or "booster club" usually mean a different, related organisation.
PREFIX_EXTRAS = {"center", "centre", "international", "institute", "usa", "us", "america", "of", "national",
                 "corporation", "society", "council", "association"}
FUZZY_CUTOFF = 93
FUZZY_MARGIN = 3


def tax_year(period):
    """IRS tax year is the calendar year in which the accounting period begins."""
    period = re.sub(r"\D", "", str(period))
    if len(period) < 6:
        return None
    year, month = int(period[:4]), int(period[4:6])
    return year if month == 12 else year - 1


def read_csv_rows(fh):
    reader = csv.reader(fh)
    header = [h.strip().lstrip("﻿").lower() for h in next(reader)]
    for row in reader:
        yield dict(zip(header, row))


def load_bmf():
    orgs = {}
    for n in range(1, 5):
        with (RAW / f"eo{n}.csv").open(newline="", encoding="latin-1") as fh:
            for r in read_csv_rows(fh):
                orgs[r["ein"]] = {
                    "ein": r["ein"], "source": "bmf", "name": r["name"], "alt_name": r["sort_name"],
                    "street": r["street"], "city": r["city"], "state": r["state"], "zip": zip5(r["zip"]),
                    "subsection": r["subsection"], "ruling": r["ruling"], "foundation": r["foundation"],
                    "filing_req_cd": r["filing_req_cd"], "pf_filing_req_cd": r["pf_filing_req_cd"],
                    "asset_cd": r["asset_cd"], "income_cd": r["income_cd"], "asset_amt": r["asset_amt"],
                    "income_amt": r["income_amt"], "revenue_amt": r["revenue_amt"], "ntee": r["ntee_cd"],
                    "bmf_tax_period": r["tax_period"], "revocation_date": ""}
    with ZipFile(RAW / "revocation.zip") as z, z.open(z.namelist()[0]) as raw:
        for line in io.TextIOWrapper(raw, encoding="latin-1"):
            f = line.rstrip("\r\n").split("|")
            if len(f) < 11 or not f[0].strip().isdigit() or f[0] in orgs:
                continue
            orgs[f[0]] = {"ein": f[0], "source": "revoked", "name": f[1], "alt_name": f[2],
                          "street": f[3], "city": f[4], "state": f[5], "zip": zip5(f[6]),
                          "subsection": f[8], "ruling": "", "foundation": "", "filing_req_cd": "",
                          "pf_filing_req_cd": "", "asset_cd": "", "income_cd": "", "asset_amt": "",
                          "income_amt": "", "revenue_amt": "", "ntee": "", "bmf_tax_period": "",
                          "revocation_date": f[9]}
    return orgs


def build_index(orgs):
    by_name_zip = defaultdict(set)
    by_state_name = defaultdict(lambda: defaultdict(set))
    token_df = defaultdict(Counter)
    for ein, o in orgs.items():
        primary = norm_name(o["name"])
        alt = norm_name(o["alt_name"]) if o["alt_name"] else ""
        for name in {primary, alt}:
            if not name:
                continue
            by_name_zip[(name, o["zip"])].add(ein)
            # Secondary names are often place names of chapters ("Santa Clara"): statewide only when 3+ words.
            if name == primary or len(name.split()) >= 3:
                by_state_name[o["state"]][name].add(ein)
    by_zip = defaultdict(lambda: defaultdict(set))  # primary names only, for the prefix rule
    for ein, o in orgs.items():
        by_zip[o["zip"]][norm_name(o["name"])].add(ein)
    tokens = defaultdict(lambda: defaultdict(set))
    for state, names in by_state_name.items():
        for name in names:
            for t in set(name.split()):
                token_df[state][t] += 1
                tokens[state][t].add(name)
    return by_name_zip, by_state_name, tokens, token_df, by_zip


def pick(eins, site, orgs):
    """Several EINs share a name and ZIP: keep one only if exactly one also shares the street, else none."""
    eins = sorted(eins)
    if len(eins) == 1:
        return eins[0]
    current = [e for e in eins if orgs[e]["source"] == "bmf"]
    if len(current) == 1:
        return current[0]
    street = norm_street(site["street"])
    same = [e for e in (current or eins) if street and norm_street(orgs[e]["street"]) == street]
    return same[0] if len(same) == 1 else None


def candidates(name, state, tokens, token_df, limit=4000):
    words = [w for w in set(name.split()) if w in token_df[state]]
    if not words:
        return set()
    rare = sorted(words, key=lambda w: token_df[state][w])[:2]
    pool = set()
    for w in rare:
        if token_df[state][w] <= limit:
            pool |= tokens[state][w]
    return pool


def match(site, orgs, index):
    by_name_zip, by_state_name, tokens, token_df, by_zip = index
    name, state, zipc = site["normalized_name"], site["state"], site["zip"]
    if not name:
        return None, "", "", 0
    if zipc and (name, zipc) in by_name_zip:
        eins = by_name_zip[(name, zipc)]
        ein = pick(eins, site, orgs)
        return ein, "name_zip" if ein else "ambiguous_name_zip", 100, len(eins)
    words = name.split()
    if len(words) < 2 or len(name) < 8 or set(words) <= GENERIC:
        return None, "", 0, 0
    if zipc:
        # Same ZIP and one full name is the start of the other ("Meridian International" / "... Center").
        hits = set()
        for other, eins in by_zip[zipc].items():
            extra = set(other[len(name):].split()) if other.startswith(name + " ") else None
            if (extra and extra <= PREFIX_EXTRAS) or (name.startswith(other + " ") and len(other.split()) >= 2
                                                 and len(other) >= 10 and not set(other.split()) <= GENERIC):
                hits |= eins
        if hits:
            ein = pick(hits, site, orgs)
            return ein, "name_zip_prefix" if ein else "ambiguous_name_zip_prefix", 100, len(hits)
    if name in by_state_name[state]:
        eins = by_state_name[state][name]
        ein = pick(eins, site, orgs)
        return ein, "name_state_exact" if ein else "ambiguous_name_state", 100, len(eins)
    scored = sorted(((fuzz.ratio(name, c), c) for c in candidates(name, state, tokens, token_df)),
                    reverse=True)
    if not scored or scored[0][0] < FUZZY_CUTOFF:
        return None, "", round(scored[0][0]) if scored else 0, 0
    best_score, best = scored[0]
    runner = next((s for s, c in scored[1:] if c != best), 0)
    if best_score - runner < FUZZY_MARGIN:
        return None, "ambiguous_name_state_fuzzy", round(best_score), 0
    eins = by_state_name[state][best]
    ein = pick(eins, site, orgs)
    return ein, "name_state_fuzzy" if ein else "ambiguous_name_state_fuzzy", round(best_score), len(eins)


def soi_files(kind):
    for path in sorted(RAW.glob("*.zip")):
        n = path.name.lower()
        if not re.match(r"\d\d", n) or n.startswith("12"):
            continue  # The 2012 extract has no employee field; skip it for both forms.
        is_ez = "ez" in n
        if (kind == "ez") == is_ez:
            yield path


def read_soi(path, wanted):
    """Yield (ein, tax_year, employees-or-None) for EINs in `wanted`. Employees is an int, or "0w"."""
    with ZipFile(path) as z, z.open(z.namelist()[0]) as raw:
        fh = io.TextIOWrapper(raw, encoding="latin-1", newline="")
        first = fh.readline()
        comma = "," in first
        header = [h.strip().lstrip("﻿").lower() for h in (first.split(",") if comma else first.split())]
        ein_i = header.index("ein")
        tp_i = next(header.index(h) for h in ("tax_pd", "tax_prd", "taxpd", "taxprd", "a_tax_prd") if h in header)
        emp_i = header.index("noemplyeesw3cnt") if "noemplyeesw3cnt" in header else None
        wage_i = [header.index(h) for h in ("compnsatncurrofcr", "compnsatnandothr", "othrsalwages", "payrolltx")
                  if h in header]
        rows = csv.reader(fh) if comma else (line.split() for line in fh)
        for f in rows:
            if len(f) <= max(ein_i, tp_i) or f[ein_i].zfill(9) not in wanted:
                continue
            emp = None
            if emp_i is not None and len(f) == len(header):
                try:
                    emp = int(float(f[emp_i]))
                    if emp == 0 and any(float(f[i] or 0) > 0 for i in wage_i):
                        emp = "0w"
                except ValueError:
                    emp = None
            yield f[ein_i].zfill(9), tax_year(f[tp_i]), emp


def load_filings(wanted):
    filings = defaultdict(dict)  # ein -> tax year -> (form, employees)
    for path in soi_files("990"):
        for ein, year, emp in read_soi(path, wanted):
            if year:
                filings[ein][year] = ("990", emp)
    for path in soi_files("ez"):
        for ein, year, _ in read_soi(path, wanted):
            if year and year not in filings[ein]:
                filings[ein][year] = ("990EZ", None)
    with ZipFile(RAW / "epostcard.zip") as z, z.open(z.namelist()[0]) as raw:
        for line in io.TextIOWrapper(raw, encoding="latin-1"):
            f = line.split("|", 2)
            if len(f) > 2 and f[0] in wanted and f[1].isdigit():
                filings[f[0]].setdefault(int(f[1]), ("990N", None))
    return filings


def main():
    with gzip.open(HERE / "sites.csv.gz", "rt", newline="") as fh:
        sites = list(csv.DictReader(fh))
    orgs = load_bmf()
    print("orgs", len(orgs), flush=True)
    index = build_index(orgs)
    methods = Counter()
    for s in sites:
        ein, method, score, n = match(s, orgs, index)
        s.update({"irs_ein": ein or "", "match_method": method if ein else (method or "unmatched"),
                  "match_score": score, "match_candidates": n})
        methods[s["match_method"]] += 1
    print(methods, flush=True)
    wanted = {s["irs_ein"] for s in sites if s["irs_ein"]}
    filings = load_filings(wanted)
    out = []
    for s in sites:
        o = orgs.get(s["irs_ein"], {})
        f = filings.get(s["irs_ein"], {})
        ref = int(s["last_year"])
        near = min(f, key=lambda y: (abs(y - ref), -y)) if f else None
        near_emp = [(y, e) for y, (form, e) in f.items() if form == "990" and e is not None]
        near_e = min(near_emp, key=lambda t: (abs(t[0] - ref), -t[0])) if near_emp else None
        row = {k: s[k] for k in ("site_id", "name", "street", "city", "state", "zip", "first_year",
                                  "last_year", "placements", "n_research_scholar", "n_specialist",
                                  "n_intern", "third_party_placements", "self_hosted", "academic_or_hospital",
                                  "government")}
        row.update({"match_method": s["match_method"], "match_score": s["match_score"],
                    "match_candidates": s["match_candidates"], "irs_ein": s["irs_ein"]})
        row.update({f"irs_{k}": o.get(k, "") for k in (
            "source", "name", "street", "city", "state", "zip", "subsection", "ruling", "foundation",
            "ntee", "filing_req_cd", "pf_filing_req_cd", "asset_cd", "income_cd", "asset_amt",
            "income_amt", "revenue_amt", "bmf_tax_period", "revocation_date")})
        row["irs_filing_req"] = FILING_REQ.get(o.get("filing_req_cd", ""), "")
        row["filings_by_tax_year"] = " ".join(
            f"{y}:{form}" + (f"={e}" if e is not None else "") for y, (form, e) in sorted(f.items()))
        row["nearest_filing_year"] = near if near is not None else ""
        row["nearest_filing_form"] = f[near][0] if near is not None else ""
        row["nearest_990_year"] = near_e[0] if near_e else ""
        row["nearest_990_employees"] = near_e[1] if near_e else ("not reported" if s["irs_ein"] else "")
        row["ever_filed_990n"] = int(any(form == "990N" for form, _ in f.values())) if s["irs_ein"] else ""
        out.append(row)
    with gzip.GzipFile(HERE / "sites-irs.csv.gz", "wb", compresslevel=9, mtime=0) as gz, \
            io.TextIOWrapper(gz, newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(out[0]))
        w.writeheader()
        w.writerows(out)
    print("matched", len(wanted), "with filings", sum(1 for e in wanted if filings.get(e)))


if __name__ == "__main__":
    main()
