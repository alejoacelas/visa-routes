"""usage: python3 -I wb_discover.py DOMAIN OUT.json [REGEX]
Lists captured URLs (200, html/pdf) under a domain since 2018 whose URL matches REGEX, with years seen."""
import sys, json, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb
dom, out = sys.argv[1], sys.argv[2]
rx = sys.argv[3] if len(sys.argv) > 3 else ".*(host|fee|research|scholar|employer|requirement|specialist|intern|trainee|cost|pric|eligib|faq|program).*"
rows = wb.cdx(dom, matchType="domain", fl="original,timestamp,mimetype", filter=["statuscode:200", "original:(?i)" + rx], **{"from": "2018"}, limit="150000")
years = collections.defaultdict(set)
for r in rows:
    if r["mimetype"] not in ("text/html", "application/pdf"):
        continue
    u = r["original"].split("?")[0].rstrip("/").replace("http://", "https://").replace("://www.", "://")
    years[u].add(r["timestamp"][:4])
res = {u: sorted(y) for u, y in sorted(years.items())}
json.dump(res, open(out, "w"), indent=0)
print(len(rows), "rows", len(res), "urls")
