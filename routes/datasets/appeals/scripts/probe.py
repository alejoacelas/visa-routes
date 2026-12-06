"""Find decisions the listing hides in months with more than 100 decisions.

usage: python3 -I scripts/probe.py LISTING_CSV LOG OUT_CSV

The listing pages over an unstable sort, so in a month with more than 100
decisions paging returns duplicates instead of the rest. File names follow
MMMDDYYYY_NN<suffix>.pdf in a per-year folder. For each overflowing month (a
"100 rows" line in the crawl LOG), this sends HEAD requests for every weekday
and NN = 01, 02, ... until two numbers past the highest known one miss, and
writes every URL that exists but is absent from the listing.
"""
import calendar, csv, os, re, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

UA = "Mozilla/5.0 (research crawler; low rate)"
MON = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split()


def exists(url):
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                time.sleep(0.2)
                return r.status == 200 and "pdf" in r.headers.get("Content-Type", "")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                time.sleep(0.2)
                return False
            time.sleep(5 * 2 ** attempt)
        except Exception:
            time.sleep(5 * 2 ** attempt)
    print("unresolved", url, file=sys.stderr)
    return False


def main():
    listing, log, out = sys.argv[1:4]
    rows = list(csv.DictReader(open(listing)))
    known = {r["url"] for r in rows}
    sample = rows[0]["url"]
    prefix = sample.split("/Decisions_Issued_in_")[0]
    suffix = re.match(r"[A-Z]+\d+_\d+(.*)\.pdf", os.path.basename(sample)).group(1)
    maxnn = {}
    for u in known:
        m = re.match(r"([A-Z]{3})(\d{2})(\d{4})_(\d+)", os.path.basename(u))
        if m:
            k = (m.group(3), m.group(1), m.group(2))
            maxnn[k] = max(maxnn.get(k, 0), int(m.group(4)))
    months = sorted({tuple(map(int, m)) for m in re.findall(r"(\d{4})-(\d+) page \d+: 100 rows", open(log).read())})
    print("overflow months", months, file=sys.stderr)

    def probe_day(args):
        y, mo, d = args
        mname, dd = MON[mo - 1], f"{d:02d}"
        top = maxnn.get((str(y), mname, dd), 0)
        found, nn, misses = [], 1, 0
        while misses < 2 or nn <= top:
            url = f"{prefix}/Decisions_Issued_in_{y}/{mname}{dd}{y}_{nn:02d}{suffix}.pdf"
            if url in known or exists(url):
                misses = 0
                if url not in known:
                    found.append(url)
            else:
                misses += 1
            nn += 1
        return [(u, y, mo, d) for u in found]

    days = [(y, mo, d) for y, mo in months for d in range(1, calendar.monthrange(y, mo)[1] + 1)
            if calendar.weekday(y, mo, d) < 5]
    new = []
    with ThreadPoolExecutor(3) as ex:
        for res in ex.map(probe_day, days):
            new += res
    with open(out, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["url", "title", "date", "size", "filter_year"])
        for u, y, mo, d in new:
            w.writerow([u, "found by file-name probe", f"{y}-{mo:02d}-{d:02d}", "", y])
    print(f"{len(new)} unlisted decisions found in {len(days)} weekdays", file=sys.stderr)


if __name__ == "__main__":
    main()
