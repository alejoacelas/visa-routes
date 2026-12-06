"""Find candidate visitors among authors affiliated with a small US institution.

An author-host pair (host = institution in institutions.csv) is a candidate visitor when:
  1. host affiliation years lie within 2018-2025 and span at most 2 calendar years
     (max - min + 1 <= 2);
  2. the author has a non-US affiliation in some year <= first host year (prior / alongside)
     and a non-US affiliation in some year >= last host year (after / alongside);
  3. the author has no other US affiliation in any host year (so the host is not one of
     several US addresses of a US-based person).
"strict" marks pairs where the foreign years are strictly before and strictly after the host
years (not merely alongside). Home country = country of the non-US affiliation(s) in the
latest year <= first host year; ties joined with ';'.
OpenAlex affiliation years are years in which works were published with that affiliation,
not employment dates.
Usage: uv run --with duckdb python -I scripts/classify.py <outdir>
"""
import csv, json, os, random, sys
from collections import Counter, defaultdict
import duckdb

out = sys.argv[1]
hosts = {}
with open(os.path.join(out, "institutions.csv")) as f:
    for r in csv.DictReader(f):
        hosts["https://openalex.org/" + r["openalex_id"]] = r

con = duckdb.connect()
rows = con.execute(f"SELECT id, affiliations FROM read_parquet('{out}/raw/authors/*.parquet')").fetchall()
print("authors with any small-US-host affiliation 2018-2025:", len(rows))

cands = []
pairs_checked = 0
for aid, affs in rows:
    for a in affs:
        inst = a["institution"]
        if inst["id"] not in hosts:
            continue
        ys = [y for y in a["years"] if y is not None]
        if not ys:
            continue
        pairs_checked += 1
        lo, hi = min(ys), max(ys)
        if lo < 2018 or hi > 2025 or hi - lo + 1 > 2:
            continue
        foreign = [(y, b["institution"]) for b in affs for y in b["years"]
                   if b["institution"]["country_code"] not in (None, "US")]
        before = [(y, i) for y, i in foreign if y <= lo]
        after = [(y, i) for y, i in foreign if y >= hi]
        if not before or not after:
            continue
        other_us = [b for b in affs if b["institution"]["id"] != inst["id"]
                    and b["institution"]["country_code"] == "US"
                    and any(lo <= y <= hi for y in b["years"])]
        if other_us:
            continue
        py = max(y for y, _ in before)
        prior = sorted({i["country_code"] for y, i in before if y == py})
        prior_names = sorted({i["display_name"] for y, i in before if y == py})
        strict = min(y for y, _ in before) < lo and max(y for y, _ in after) > hi
        cands.append({
            "author_openalex_id": aid.replace("https://openalex.org/", ""),
            "host_openalex_id": inst["id"].replace("https://openalex.org/", ""),
            "host_name": inst["display_name"],
            "host_type": hosts[inst["id"]]["type"],
            "host_years": ";".join(str(y) for y in sorted(set(ys))),
            "first_host_year": lo,
            "home_country": ";".join(prior),
            "prior_year": py,
            "prior_institutions": "; ".join(prior_names),
            "foreign_strictly_before_and_after": strict,
        })

print("author-host pairs in window:", pairs_checked, "candidates:", len(cands))

# Filters against the main error types seen in the first precision sample (FINDINGS.md):
# country-suffixed branch names ("Toshiba (United States)") catch foreign staff of the parent;
# hosts with many candidates per work are credit strings (consortia, societies, licences).
import re
raw_count = Counter(c["host_openalex_id"] for c in cands)
for c in cands:
    h = hosts["https://openalex.org/" + c["host_openalex_id"]]
    c["host_is_country_branch"] = bool(re.search(r"\([^)]*\)\s*$", h["name"]))
    c["host_candidates_per_work"] = round(raw_count[c["host_openalex_id"]] / int(h["works_2018_2025"]), 3)
    c["passes_filters"] = (c["foreign_strictly_before_and_after"] and not c["host_is_country_branch"]
                           and c["host_candidates_per_work"] <= 0.2)
filt = [c for c in cands if c["passes_filters"]]
with open(os.path.join(out, "raw", "filtered-pairs.csv"), "w", newline="") as f:
    w = csv.writer(f); w.writerow(["author_openalex_id", "host_openalex_id"])
    w.writerows([(c["author_openalex_id"], c["host_openalex_id"]) for c in filt])

# Address check: the author's own raw affiliation string on a work tagged with the host names
# a US place. Needs raw/works/ from fetch_works.py.
STATES = ("Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|"
          "Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|"
          "Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|"
          "New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|"
          "South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|"
          "Wisconsin|Wyoming|District of Columbia")
US_RE = re.compile(r"\b(USA|U\.S\.A|United States|" + STATES + r")\b|\b[A-Z]{2},? \d{5}\b")
strings = defaultdict(list)
wdir = os.path.join(out, "raw", "works")
if os.path.isdir(wdir):
    for fn in sorted(os.listdir(wdir)):
        for wk in json.load(open(os.path.join(wdir, fn))):
            for au in wk["authorships"]:
                aid = (au["author"]["id"] or "").replace("https://openalex.org/", "")
                for inst in au["institutions"]:
                    hid = inst["id"].replace("https://openalex.org/", "")
                    strings[(aid, hid)] += au.get("raw_affiliation_strings") or []
for c in cands:
    ss = strings.get((c["author_openalex_id"], c["host_openalex_id"]))
    c["host_string_names_us_place"] = "" if not c["passes_filters"] else bool(ss and any(US_RE.search(s) for s in ss))
    c["tier"] = ("address_checked" if c["host_string_names_us_place"] is True
                 else "filtered" if c["passes_filters"] else "raw")

fields = list(cands[0].keys())
with open(os.path.join(out, "candidate-visitors.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fields)
    w.writeheader()
    w.writerows(sorted(cands, key=lambda c: (c["host_name"], c["first_host_year"])))

# hosts.csv: one row per host; best-tier visitors by first host year and by home country
by = defaultdict(list)
for c in cands:
    by[c["host_openalex_id"]].append(c)
years = list(range(2018, 2026))
with open(os.path.join(out, "hosts.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["host_openalex_id", "ror", "name", "type", "city", "works_2018_2025",
                "candidates_raw", "candidates_filtered", "candidates_address_checked"]
               + [f"address_checked_{y}" for y in years] + ["address_checked_home_countries"])
    rows_out = []
    for hid, cs in by.items():
        h = hosts["https://openalex.org/" + hid]
        best = [c for c in cs if c["tier"] == "address_checked"]
        yc = Counter(c["first_host_year"] for c in best)
        cc = Counter(c["home_country"] for c in best)
        rows_out.append([hid, h["ror"], h["name"], h["type"], h["city"], h["works_2018_2025"], len(cs),
                         sum(c["passes_filters"] for c in cs), len(best)]
                        + [yc.get(y, 0) for y in years]
                        + ["; ".join(f"{k}:{v}" for k, v in cc.most_common())])
    rows_out.sort(key=lambda r: (-r[8], -r[7], -r[6]))
    w.writerows(rows_out)

for t in ("raw", "filtered", "address_checked"):
    sel = [c for c in cands if c["tier"] == t or (t == "raw") or (t == "filtered" and c["passes_filters"])]
    print(t, "candidates:", len(sel), "hosts:", len({c["host_openalex_id"] for c in sel}),
          "by type:", dict(Counter(c["host_type"] for c in sel)))
best = [c for c in cands if c["tier"] == "address_checked"]
print("best by year:", sorted(Counter(c["first_host_year"] for c in best).items()))
print("best top home:", Counter(c["home_country"] for c in best).most_common(12))
random.seed(20261206)
if best:
    with open(os.path.join(out, "raw", "precision-sample.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fields)
        w.writeheader()
        w.writerows(random.sample(best, min(40, len(best))))
