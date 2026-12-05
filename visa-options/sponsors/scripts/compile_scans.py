"""Collect the frontmatter of every scans/<slug>.md into scans-summary.csv."""
import csv, glob, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows, keys = [], []
for p in sorted(glob.glob(os.path.join(root, "scans", "*.md"))):
    t = open(p, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---", t, re.S)
    if not m:
        print("no frontmatter:", p, file=sys.stderr); continue
    row, cur = {}, None
    for line in m.group(1).splitlines():
        km = re.match(r"^([A-Za-z_0-9]+):\s?(.*)$", line)
        if km:
            cur = km.group(1); row[cur] = km.group(2).strip()
            if cur not in keys: keys.append(cur)
        elif cur:
            row[cur] += " " + line.strip()
    rows.append(row)
with open(os.path.join(root, "scans-summary.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=keys); w.writeheader(); w.writerows(rows)
print(len(rows), "scans,", len(keys), "fields")
