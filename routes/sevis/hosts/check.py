# /// script
# requires-python = ">=3.10"
# dependencies = ["python-calamine==0.6.2", "rapidfuzz==3.14.3"]
# ///
"""Draw the hand-check sample: 50 matched and 50 unmatched sites with third-party placements (so not
academic, hospital, government or self-hosted) that hosted a Research Scholar or Specialist. For unmatched sites, list the closest IRS names (same ZIP, or
same state with a looser score) so a reviewer can judge whether a real match was missed.

Usage: uv run --with python-calamine==0.6.2 --with rapidfuzz==3.14.3 python -I check.py
Writes match-check.csv with empty verdict columns; the verdicts are filled in by hand.
"""
import csv
import gzip
import random
import sys
from pathlib import Path

from rapidfuzz import fuzz

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from build import norm_name  # noqa: E402
from irs import load_bmf  # noqa: E402


def main():
    with gzip.open(HERE / "sites-irs.csv.gz", "rt", newline="") as fh:
        sites = [s for s in csv.DictReader(fh) if int(s["third_party_placements"]) > 0
                 and int(s["n_research_scholar"] or 0) + int(s["n_specialist"] or 0) > 0]
    rng = random.Random(20261206)
    matched = rng.sample([s for s in sites if s["irs_ein"]], 50)
    unmatched = rng.sample([s for s in sites if not s["irs_ein"]], 50)
    orgs = load_bmf()
    by_zip, by_state = {}, {}
    for o in orgs.values():
        by_zip.setdefault(o["zip"], []).append(o)
        by_state.setdefault(o["state"], []).append(o)
    rows = []
    for kind, group in (("matched", matched), ("unmatched", unmatched)):
        for s in group:
            row = {"sample": kind, "site_id": s["site_id"], "site": s["name"], "site_street": s["street"],
                   "site_city": s["city"], "site_state": s["state"], "site_zip": s["zip"],
                   "method": s["match_method"], "irs_ein": s["irs_ein"], "irs_name": s["irs_name"],
                   "irs_street": s["irs_street"], "irs_city": s["irs_city"], "irs_zip": s["irs_zip"],
                   "candidates": "", "verdict": "", "note": ""}
            if kind == "unmatched":
                name = norm_name(s["name"])
                pool = by_zip.get(s["zip"], []) + by_state.get(s["state"], [])
                best = sorted({(round(fuzz.token_set_ratio(name, norm_name(o["name"]))), o["ein"], o["name"],
                                o["city"], o["zip"]) for o in pool}, reverse=True)[:4]
                row["candidates"] = " | ".join(f"{sc} {e} {n} ({c} {z})" for sc, e, n, c, z in best)
            rows.append(row)
    with (HERE / "match-check.csv").open("w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


if __name__ == "__main__":
    main()
