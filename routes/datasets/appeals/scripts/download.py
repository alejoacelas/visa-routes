"""Download the PDFs named in listing CSVs into RAW_DIR/<label>/.

usage: python3 -I scripts/download.py RAW_DIR LABEL=LISTING_CSV [LABEL=LISTING_CSV ...]

Three parallel downloads, retries with backoff, skips files already present.
"""
import csv, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

UA = "Mozilla/5.0 (research crawler; low rate)"


def fetch(job):
    url, dest = job
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return "skip"
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
            if not data.startswith(b"%PDF"):
                raise ValueError("not a PDF")
            with open(dest + ".part", "wb") as f:
                f.write(data)
            os.replace(dest + ".part", dest)
            time.sleep(0.3)
            return "ok"
        except Exception as e:
            print(f"retry {attempt} {url}: {e}", file=sys.stderr)
            time.sleep(5 * 2 ** attempt)
    return "fail " + url


def main():
    raw = sys.argv[1]
    jobs = []
    for arg in sys.argv[2:]:
        label, path = arg.split("=", 1)
        os.makedirs(os.path.join(raw, label), exist_ok=True)
        for row in csv.DictReader(open(path)):
            name = os.path.basename(urllib.parse.unquote(urllib.parse.urlparse(row["url"]).path))
            jobs.append((row["url"], os.path.join(raw, label, name)))
    print(f"{len(jobs)} jobs", file=sys.stderr)
    done = {}
    with ThreadPoolExecutor(3) as ex:
        for i, res in enumerate(ex.map(fetch, jobs)):
            k = res.split()[0]
            done[k] = done.get(k, 0) + 1
            if res.startswith("fail"):
                print(res, file=sys.stderr)
            if i % 200 == 0:
                print(i, done, file=sys.stderr)
    print("final", done, file=sys.stderr)


if __name__ == "__main__":
    main()
