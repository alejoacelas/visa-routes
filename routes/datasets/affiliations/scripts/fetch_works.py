"""Fetch the works behind the filtered candidate pairs, to read each author's own raw affiliation
string for the host. Batches of <=50 authors and <=50 hosts per query (OR filters), so the run fits
the OpenAlex no-key budget. Pairing is checked locally later. Generic mailto only.
Input: raw/filtered-pairs.csv (author_openalex_id, host_openalex_id). Output: raw/works/<batch>.json
Usage: uv run python -I scripts/fetch_works.py <outdir>
"""
import csv, json, os, sys, time, urllib.parse, urllib.request, urllib.error

out = sys.argv[1]
MAIL = "research@example.org"
dest = os.path.join(out, "raw", "works")
os.makedirs(dest, exist_ok=True)
pairs = list(csv.DictReader(open(os.path.join(out, "raw", "filtered-pairs.csv"))))
pairs.sort(key=lambda p: p["host_openalex_id"])
batches, cur_a, cur_h = [], set(), set()
for p in pairs:
    if len(cur_a | {p["author_openalex_id"]}) > 50 or len(cur_h | {p["host_openalex_id"]}) > 50:
        batches.append((cur_a, cur_h)); cur_a, cur_h = set(), set()
    cur_a.add(p["author_openalex_id"]); cur_h.add(p["host_openalex_id"])
batches.append((cur_a, cur_h))
print("batches", len(batches), flush=True)
calls = 0
for i, (au, ho) in enumerate(batches):
    target = os.path.join(dest, f"{i:04d}.json")
    if os.path.exists(target):
        continue
    results, page, count = [], 1, None
    while count is None or len(results) < count:
        url = (f"https://api.openalex.org/works?filter=authorships.author.id:{'|'.join(sorted(au))},"
               f"authorships.institutions.id:{'|'.join(sorted(ho))},publication_year:2018-2025"
               f"&select=id,doi,publication_year,authorships&per-page=100&page={page}&mailto={MAIL}")
        for attempt in range(4):
            try:
                d = json.load(urllib.request.urlopen(url, timeout=60)); break
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    print("budget exhausted at batch", i, flush=True); sys.exit(2)
                time.sleep(3)
        calls += 1
        results += d["results"]
        count = d["meta"]["count"]; page += 1
        if not d["results"]:
            break
    json.dump(results, open(target, "w"))
    print(i, len(results), "calls", calls, flush=True)
