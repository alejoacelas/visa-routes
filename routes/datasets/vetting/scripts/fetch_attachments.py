"""Download comment attachments from downloads.regulations.gov by guessing URLs.

Usage: python3 -I fetch_attachments.py APIDIR OUTDIR DOCKET [DOCKET ...]
Reads APIDIR/comments_<docket>.json; writes OUTDIR/<commentId>_attachment_<n>.<ext>.
Logs results to OUTDIR/fetch_log.tsv.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130 Safari/537.36")
EXTS = ["pdf", "docx", "doc", "txt", "rtf", "htm", "wpd", "xlsx"]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError:
        return None


def main():
    api, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    log = open(os.path.join(out, "fetch_log.tsv"), "a")
    for d in sys.argv[3:]:
        data = json.load(open(os.path.join(api, f"comments_{d}.json")))["data"]
        for c in sorted(data, key=lambda c: c["id"]):
            cid = c["id"]
            n = 1
            while True:
                got = False
                for ext in EXTS:
                    path = os.path.join(out, f"{cid}_attachment_{n}.{ext}")
                    if os.path.exists(path):
                        got = True
                        break
                    body = fetch(f"https://downloads.regulations.gov/{cid}/attachment_{n}.{ext}")
                    time.sleep(0.2)
                    if body:
                        open(path, "wb").write(body)
                        log.write(f"{cid}\t{n}\t{ext}\t{len(body)}\n")
                        got = True
                        break
                if not got:
                    if n == 1:
                        log.write(f"{cid}\t0\tnone\t0\n")
                    break
                n += 1
            log.flush()
            print(cid, n - 1, flush=True)


main()
