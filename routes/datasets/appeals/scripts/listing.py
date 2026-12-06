"""Crawl the USCIS AAO non-precedent decision listing.

usage: python3 -I scripts/listing.py OUT_DIR [--monthly] CATEGORY_ID [CATEGORY_ID ...]

For each topic id (the `uri_1` value of the listing's "Decision Category"
select), pages through the listing (100 rows, newest first) until a page
is exhausted, once per year filter from 2015 to 2026 (the unfiltered listing
is not sorted by date; with --monthly also per month, so each query stays
small and paging over an unstable sort cannot drop rows), and writes OUT_DIR/listing-<id>.csv
with url, title, display date, size.
"""
import csv, html, re, sys, time, urllib.request
from datetime import datetime

BASE = "https://www.uscis.gov/administrative-appeals/aao-decisions/aao-non-precedent-decisions"
UA = "Mozilla/5.0 (research crawler; low rate)"
ROW = re.compile(
    r'<a href="(/sites/default/files/err/[^"]+\.pdf)">(.*?)<span class="extra-info">\(PDF, ([^)]*)\)</span>'
    r'.*?views-field-field-display-date">\s*<div class="field-content">\s*([^<]+?)\s*</div>', re.S)


def get(url):
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            wait = 5 * 2 ** attempt
            print(f"  retry {attempt} {url}: {e}; sleep {wait}", file=sys.stderr)
            time.sleep(wait)
    raise RuntimeError(f"failed {url}")


YEAR_IDS = {2026 - i: i + 1 for i in range(12)}  # select values: 1=2026 ... 12=2015


def crawl(out_dir, cat, monthly):
    rows = []
    months = [str(m) for m in range(1, 13)] if monthly else ["All"]
    for year, yid in sorted(YEAR_IDS.items()):
      for mo in months:
        page = 0
        while True:
            url = f"{BASE}?uri_1={cat}&m={mo}&y={yid}&items_per_page=100&page={page}"
            h = get(url)
            found = ROW.findall(h)
            for href, title, size, date in found:
                d = datetime.strptime(date.strip(), "%B %d, %Y").date()
                rows.append(("https://www.uscis.gov" + href, html.unescape(title).strip(), d.isoformat(), size, year))
            print(f"cat {cat} {year}-{mo} page {page}: {len(found)} rows", file=sys.stderr)
            time.sleep(0.7)
            if not found or 'rel="next"' not in h:
                break
            page += 1
    with open(f"{out_dir}/listing-{cat}.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["url", "title", "date", "size", "filter_year"])
        w.writerows(sorted(set(rows), key=lambda r: (r[2], r[0])))
    print(f"cat {cat}: {len(rows)} decisions {min(YEAR_IDS)}-{max(YEAR_IDS)}", file=sys.stderr)


if __name__ == "__main__":
    monthly = "--monthly" in sys.argv
    for c in [a for a in sys.argv[2:] if a != "--monthly"]:
        crawl(sys.argv[1], c, monthly)
