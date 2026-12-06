# /// script
# requires-python = ">=3.10"
# dependencies = ["python-calamine==0.6.2"]
# ///
"""Extract grouped evidence from the public IFP J-1 workbooks. No person keys leave memory."""
import argparse
from collections import Counter, defaultdict
from datetime import date, datetime
from io import BytesIO
import json
from pathlib import Path
import re
from zipfile import ZipFile
from python_calamine import CalamineWorkbook

ROOT = Path(__file__).parent
CATEGORIES = {"RESEARCH SCHOLAR": "jResearchScholar", "SPECIALIST": "jSpecialist",
              "SHORT-TERM SCHOLAR": "jShortTermScholar", "SHORT TERM SCHOLAR": "jShortTermScholar"}

def normalize(value):
    return " ".join(re.findall(r"\w+", str(value).casefold()))

ALIASES = {
    "cenet": ["Cultural Exchange Network, Inc."],
    "culturalVistas": ["Cultural Vistas Inc."],
    "ciee": ["CIEE, Inc.", "Council on International Educational Exchange, Inc."],
    "iie": ["Institute of International Education, Inc."],
    "irex": ["International Research and Exchanges Board (IREX)"],
    "aic": ["American Immigration Council, Inc.", "American Immigration Council"],
    "shrm": ["Society for Human Resource Management"],
    "intrax": ["Intrax Internship Program", "International Training and Exchange, Inc.", "International Training and Exchange, Inc. dba Intrax"],
    "stageGlobal": ["Stage-Global", "Stage-Global USA, Inc."],
    "panAtlantic": ["Pan Atlantic Consultants", "Pan Atlantic Consultants, Inc."],
    "aifs": ["American Institute for Foreign Study", "American Institute for Foreign Study, Inc."],
    "iaa": ["International Arts & Artists", "International Arts and Artists"],
    "gravity": ["Gravity International Programs Inc."],
}
SPONSOR = {normalize(name): key for key, names in ALIASES.items() for name in names}
FIELD = {**dict.fromkeys([11, 14, 15, 26, 27, 40, 41], "stem"),
         **dict.fromkeys([5, 16, 22, 23, 38, 42, 44, 45, 54], "social"),
         50: "arts", 52: "business"}

def as_date(value):
    if isinstance(value, datetime):
        return value.date()
    return value if isinstance(value, date) else None

def field_answer(value):
    try:
        return FIELD.get(int(float(value)))
    except (TypeError, ValueError):
        return None

def stay_answer(start, end):
    if not end or end < start:
        return None
    months = ((end - start).days + 1) / (365.25 / 12)
    if months < 0.75:
        return None
    for upper, band in [(3.5, "upTo3"), (6.5, "4to6"), (12.5, "7to12")]:
        if months < upper:
            return band
    return "over12"

def write(name, obj):
    (ROOT / name).write_text(json.dumps(obj, indent=2, sort_keys=True) + "\n")

def load_year(archive, year):
    filename = next(n for n in archive.namelist() if f"/Student/FY{year} " in n)
    with CalamineWorkbook.from_filelike(BytesIO(archive.read(filename))) as book:
        sheet = book.get_sheet_by_index(0)
        rows = sheet.iter_rows()
        header = next(rows)
        idx = {name: header.index(name) for name in [
            "Individual Key", "CATEGORY", "SPONSOR_NAME", "PRIMARY_SOA_NAME",
            "PROG_START_DATE", "PROG_END_DATE", "PROGRAM_NUMBER", "DATE_OF_ENTRY",
            "VISA_ISSUE_DATE", "STATUS_CODE", "SUBJECT_FIELD_CODE"]}
        audit = Counter()
        categories = Counter()
        cohort = {}
        fy_start, fy_end = date(year-1,10,1), date(year,9,30)
        for row in rows:
            audit["all rows"] += 1
            category = row[idx["CATEGORY"]]
            categories[category] += 1
            if category not in CATEGORIES:
                continue
            audit["target category"] += 1
            start = as_date(row[idx["PROG_START_DATE"]])
            if not start or not fy_start <= start <= fy_end:
                continue
            audit["program started in file FY"] += 1
            entry = as_date(row[idx["DATE_OF_ENTRY"]])
            issue = as_date(row[idx["VISA_ISSUE_DATE"]])
            if not entry or not issue or entry > fy_end or issue > fy_end:
                continue
            audit["entry and visa date by FY end"] += 1
            if row[idx["STATUS_CODE"]] not in ("ACTIVE", "INACTIVE"):
                continue
            audit["active or inactive"] += 1
            site = normalize(row[idx["PRIMARY_SOA_NAME"]])
            sponsor = normalize(row[idx["SPONSOR_NAME"]])
            person = row[idx["Individual Key"]]
            program = row[idx["PROGRAM_NUMBER"]]
            if site in ("", "n a", "none", "unknown", "b 6 b 7 c") or not sponsor or not person or not program:
                continue
            audit["complete linkage rows"] += 1
            end = as_date(row[idx["PROG_END_DATE"]])
            answers = (field_answer(row[idx["SUBJECT_FIELD_CODE"]]), stay_answer(start, end))
            key = (person, program, start, site, CATEGORIES[category])
            value = (sponsor, answers)
            if key in cohort and cohort[key] != value:
                raise ValueError(f"Inconsistent observations within {year} linkage key")
            cohort[key] = value
        audit["distinct linkage keys"] = len(cohort)
        audit["matched catalog sponsor"] = sum(s in SPONSOR for s, _ in cohort.values())
        return cohort, {"flow":dict(audit), "rawCategoryRows":dict(categories)}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path)
    args = parser.parse_args()
    history = Counter()
    global_history = Counter()
    past_sites = set()
    audits = {}
    site_facts = json.loads((ROOT / "host-facts.json").read_text())
    example_counts = Counter()
    tests = Counter()
    cells = defaultdict(lambda: {"records":0, "sites":set()})
    with ZipFile(args.zip) as archive:
        for year in (2019,2020,2021,2022):
            cohort, audits[year] = load_year(archive, year)
            print(year, audits[year]["flow"], flush=True)
            for (_, _, _, site, category), (sponsor, (field, stay)) in cohort.items():
                route = SPONSOR.get(sponsor)
                if year < 2022:
                    past_sites.add(site)
                    if route:
                        history[site,route] += 1
                        global_history[route] += 1
                    continue
                if not route:
                    continue
                if site in site_facts:
                    example_counts[site,route,category] += 1
                cells[route,category]["records"] += 1
                cells[route,category]["sites"].add(site)
                # Only aggregates leave memory. Ranking ties use public route ID.
                order = sorted(ALIASES, key=lambda r: (-history[site,r],-global_history[r],r))
                global_order = sorted(ALIASES, key=lambda r: (-global_history[r],r))
                tests[route,category,field or "",stay or "",site in past_sites,
                      order.index(route)+1,global_order.index(route)+1] += 1
    sponsors = {r:{} for r in ALIASES}
    for (route, category), cell in cells.items():
        sponsors[route][category] = {"records":cell["records"],"sites":len(cell["sites"])}
    write("sponsor-evidence.json", {
        "fiscalYear":2022, "scope":"FY2022 starts in the FY2022 SEVIS Student workbook with recorded visa issue and U.S. entry by year end, active/inactive status, and a named primary site. Deduplicated person/program/start/site/category. Sites are normalized site labels. No application denominator.",
        "sponsors":sponsors})
    write("flow.json", audits)
    write("host-matches.json", [{"site":site,"route":route,"category":category,"n":n}
         for (site,route,category),n in sorted(example_counts.items())])
    write("cohort.json", [{"route":r,"category":c,"answers":{k:v for k,v in
        [("field",f),("stayMonths",t)] if v},"previousSite":seen,"siteHistoryRank":sr,
        "globalHistoryRank":gr,"n":n} for (r,c,f,t,seen,sr,gr),n in sorted(tests.items())])

if __name__ == "__main__":
    main()
