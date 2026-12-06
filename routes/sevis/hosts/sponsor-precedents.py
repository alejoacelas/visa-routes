"""Per catalog sponsor: third-party scholar/specialist hosts FY2004-23 and the hand-reviewed small or young
precedents. Reads sponsor-hosts.csv and precedent-review.csv; writes sponsor-precedents.json for the interface.
Usage: python3 -I sponsor-precedents.py <hosts dir>"""
import csv, json, sys
from pathlib import Path
root = Path(sys.argv[1])
IDS = {"institute of international education": "iie", "ciee": "ciee", "council on international educational exchange": "ciee",
       "international research and exchanges board": "irex", "international arts & artists": "iaa",
       "cultural vistas": "culturalVistas", "pan atlantic consultants": "panAtlantic", "cultural exchange network": "cenet",
       "american immigration council": "aic", "society for human resource management": "shrm", "intrax": "intrax",
       "stage-global": "stageGlobal", "american institute for foreign study": "aifs", "gravity international": "gravity"}
def sid(name):
    n = name.casefold()
    return next((v for k, v in IDS.items() if k in n), None)
# Year each sponsor began offering scholar or specialist categories, from ../../datasets/vetting/FINDINGS.md
# and the Intrax scan. Sponsors absent here held them throughout the file's years.
SINCE = {"cenet": "2025", "shrm": "2025", "stageGlobal": "2026", "aifs": "January 2027", "gravity": "2026 (Specialist only)",
         "aic": "2024", "intrax": "2023"}
out = {i: {"hosts": 0, "placements": 0, "precedents": []} for i in set(IDS.values())}
for r in csv.DictReader(open(root / "sponsor-hosts.csv")):
    i = sid(r["sponsor"])
    if i and r["group"] == "scholar":
        out[i]["hosts"] += int(r["hosts"]); out[i]["placements"] += int(r["placements"])
for r in csv.DictReader(open(root / "precedent-review.csv")):
    i = sid(r["sponsor"])
    if i and r["verdict"] == "small_or_young_precedent":
        out[i]["precedents"].append({"host": r["host"], "place": f'{r["city"]}, {r["state"]}', "category": r["category"],
                                     "years": r["placement_years"], "evidence": r["reason"]})
for i, y in SINCE.items(): out[i]["scholarSince"] = y
json.dump({"years": "FY2004–2023", "scope": "Research Scholar and Specialist placements at a site that is not the sponsor's own, a university, a hospital or a government body. Precedents are hosts matched to IRS records and checked by hand: revenue under $50,000, no employees, or recognised by the IRS under three years before the placement. The file records only placements that happened.",
           "sponsors": dict(sorted(out.items()))}, open(root / "sponsor-precedents.json", "w"), indent=1, ensure_ascii=False)
