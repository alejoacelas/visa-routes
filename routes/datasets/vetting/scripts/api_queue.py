"""Work through a queue of regulations.gov API v4 requests with DEMO_KEY, slowly.

Usage: python3 -I api_queue.py OUTDIR QUEUEFILE
QUEUEFILE lines: "<name>\t<path-and-query without api_key>", e.g.
  search_2009_host\tcomments?filter[docketId]=DOS-2009-0114&filter[searchTerm]=host&page[size]=250
  DOS-2009-0114-0068\tcomments/DOS-2009-0114-0068?include=attachments
The queue file is re-read after every request, so lines can be added or reordered while it runs.
Saves OUTDIR/<name>.json; skips names already saved. On 429 waits 5 minutes.
Exits when every line is done.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request


def pending(out, qfile):
    for line in open(qfile):
        if "\t" not in line:
            continue
        name, q = line.rstrip("\n").split("\t", 1)
        if not os.path.exists(os.path.join(out, name + ".json")):
            return name, q
    return None


def main():
    out, qfile = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    failed = set()
    while True:
        item = pending(out, qfile)
        while item and item[0] in failed:
            # skip permanently failed items by marking them
            open(os.path.join(out, item[0] + ".json"), "w").write('{"error": "failed"}')
            item = pending(out, qfile)
        if not item:
            return
        name, q = item
        sep = "&" if "?" in q else "?"
        url = f"https://api.regulations.gov/v4/{q}{sep}api_key=DEMO_KEY"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "research-script"})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                print("429 wait", name, time.strftime("%H:%M"), flush=True)
                time.sleep(300)
                continue
            print("HTTP", e.code, name, flush=True)
            failed.add(name)
            continue
        except Exception as e:
            print("ERR", name, e, flush=True)
            time.sleep(60)
            continue
        json.dump(data, open(os.path.join(out, name + ".json"), "w"), indent=1)
        print("OK", name, time.strftime("%H:%M"), flush=True)
        time.sleep(15)


main()
