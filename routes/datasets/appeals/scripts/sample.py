"""Draw the random coding sample: 30 O-1 and 30 H-1B decisions.

usage: python3 -I scripts/sample.py APPEALS_DIR

Fixed seed, drawn from every indexed decision (appeals and motions alike) with
at least 1,000 characters of extracted text. Writes sample-ids.csv.
"""
import csv, os, random, sys

base = sys.argv[1]
rows = list(csv.DictReader(open(os.path.join(base, "decisions.csv"))))
rng = random.Random(20261206)
out = []
for cat in ("o1", "h1b"):
    pool = sorted(r["file"] for r in rows if r["category"] == cat and int(r["text_chars"]) >= 1000)
    out += [(cat, f) for f in rng.sample(pool, 30)]
with open(os.path.join(base, "sample-ids.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["category", "file"])
    w.writerows(out)
print(len(out), "sampled", file=sys.stderr)
