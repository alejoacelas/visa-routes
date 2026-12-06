"""For each sampled candidate, pull the works that carry the host affiliation and print the
author's raw affiliation strings on them, to judge whether the person was physically at the host.
One list call per candidate (OpenAlex no-key budget: 1 credit each). Generic mailto only.
Usage: uv run python -I scripts/precision_dump.py <outdir>
"""
import csv, json, os, sys, time, urllib.request

out = sys.argv[1]
MAIL = "research@example.org"
dump = []
with open(os.path.join(out, "raw", "precision-sample.csv")) as f:
    sample = list(csv.DictReader(f))
for c in sample:
    a, h = c["author_openalex_id"], c["host_openalex_id"]
    author = json.load(urllib.request.urlopen(f"https://api.openalex.org/authors/{a}?mailto={MAIL}"))
    url = (f"https://api.openalex.org/works?filter=authorships.author.id:{a},authorships.institutions.id:{h}"
           f"&select=id,doi,title,publication_year,authorships&per-page=25&mailto={MAIL}")
    works = json.load(urllib.request.urlopen(url))["results"]
    rec = {"author": a, "name": author["display_name"], "orcid": author.get("orcid"),
           "host": c["host_name"], "host_years": c["host_years"], "home": c["home_country"],
           "prior": c["prior_institutions"],
           "affiliations": [(x["institution"]["display_name"], x["institution"]["country_code"], sorted(x["years"]))
                            for x in author["affiliations"]],
           "works": []}
    for w in works:
        mine = [au for au in w["authorships"] if (au["author"]["id"] or "").endswith(a)]
        rec["works"].append({"id": w["id"], "doi": w["doi"], "year": w["publication_year"], "title": w["title"],
                             "n_authors": len(w["authorships"]),
                             "raw": [s for au in mine for s in au.get("raw_affiliation_strings", [])]})
    dump.append(rec)
    time.sleep(0.2)
json.dump(dump, open(os.path.join(out, "raw", "precision-dump.json"), "w"), indent=1, ensure_ascii=False)
print("dumped", len(dump))
