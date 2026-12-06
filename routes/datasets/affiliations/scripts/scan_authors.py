"""Scan the OpenAlex authors snapshot for anyone affiliated with an institution in institutions.csv.

Reads only the id and affiliations columns of each parquet file (HTTP range requests,
anonymous public bucket). Writes one parquet per snapshot file into raw/authors/, so the
scan can resume. Output rows: author id, full affiliations list.
Usage: uv run --with duckdb python -I scripts/scan_authors.py <outdir> [workers]
"""
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import duckdb

out = sys.argv[1]
workers = int(sys.argv[2]) if len(sys.argv) > 2 else 6
dest = os.path.join(out, "raw", "authors")
os.makedirs(dest, exist_ok=True)
manifest = json.load(urllib.request.urlopen(
    "https://openalex.s3.amazonaws.com/data/parquet/authors/manifest.json"))
files = [f["url"] for f in manifest["files"]]
ids_csv = os.path.join(out, "institutions.csv")


def run(url):
    name = url.split("authors/")[1].replace("/", "__").replace("updated_date=", "")
    target = os.path.join(dest, name)
    if os.path.exists(target):
        return name, "skip"
    con = duckdb.connect()
    con.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='us-east-1'; SET threads=2;")
    con.execute(f"CREATE TABLE ids AS SELECT 'https://openalex.org/' || openalex_id AS iid FROM read_csv_auto('{ids_csv}')")
    tmp = target + ".tmp"
    for attempt in range(3):
        try:
            con.execute(f"""
            COPY (
              WITH a AS (SELECT id, affiliations FROM read_parquet('{url}'))
              SELECT id, affiliations FROM a
              WHERE EXISTS (SELECT 1 FROM unnest(a.affiliations) AS t(af)
                            WHERE af.institution.id IN (SELECT iid FROM ids)
                              AND list_max(af.years) >= 2018 AND list_min(af.years) <= 2025)
            ) TO '{tmp}' (FORMAT parquet)""")
            os.replace(tmp, target)
            return name, "ok"
        except Exception as e:  # network hiccup: retry the whole file
            err = e
    return name, f"FAILED {err}"


with ThreadPoolExecutor(workers) as ex:
    for i, (name, status) in enumerate(ex.map(run, files)):
        print(i + 1, len(files), name, status, flush=True)
