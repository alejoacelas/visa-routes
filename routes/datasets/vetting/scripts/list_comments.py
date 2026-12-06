"""List comments (and documents) in regulations.gov dockets via API v4 with DEMO_KEY.

Usage: python3 -I list_comments.py OUTDIR DOCKET [DOCKET ...]
Saves OUTDIR/comments_<docket>.json and OUTDIR/documents_<docket>.json. Skips existing files.
Stops on HTTP 429.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

KEY = "DEMO_KEY"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "research-script"})
    with urllib.request.urlopen(req, timeout=60) as r:
        rem = r.headers.get("x-ratelimit-remaining")
        return json.load(r), rem


def main():
    out = sys.argv[1]
    for d in sys.argv[2:]:
        for kind in os.environ.get("KINDS", "comments").split(","):
            path = os.path.join(out, f"{kind}_{d}.json")
            if os.path.exists(path):
                continue
            url = (f"https://api.regulations.gov/v4/{kind}?filter[docketId]={d}"
                   f"&page[size]=250&api_key={KEY}")
            try:
                data, rem = get(url)
            except urllib.error.HTTPError as e:
                print("HTTP", e.code, d, kind)
                if e.code == 429:
                    return
                continue
            json.dump(data, open(path, "w"), indent=1)
            print(d, kind, data["meta"]["totalElements"], "remaining", rem, flush=True)
            time.sleep(3)


main()
