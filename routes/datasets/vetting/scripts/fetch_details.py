"""Fetch regulations.gov comment details (inline text, organization, attachments) with DEMO_KEY.

Usage: python3 -I fetch_details.py OUTDIR IDFILE
IDFILE: one comment id per line, in priority order. Skips ids already saved.
On HTTP 429 waits 5 minutes and retries. Prints one line per saved id.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request


def main():
    out, idfile = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    ids = [l.strip() for l in open(idfile) if l.strip()]
    for cid in ids:
        path = os.path.join(out, cid + ".json")
        if os.path.exists(path):
            continue
        url = (f"https://api.regulations.gov/v4/comments/{cid}"
               "?include=attachments&api_key=DEMO_KEY")
        while True:
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "research-script"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    data = json.load(r)
                break
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    time.sleep(300)
                    continue
                print("HTTP", e.code, cid, flush=True)
                data = None
                break
            except Exception as e:  # network hiccup
                print("ERR", cid, e, flush=True)
                time.sleep(60)
        if data is None:
            continue
        json.dump(data, open(path, "w"), indent=1)
        a = data["data"]["attributes"]
        print(cid, a.get("organization"), a.get("firstName"), a.get("lastName"),
              len(data.get("included", [])), flush=True)
        time.sleep(20)


main()
