"""Run domain-scoped Exa searches per org and save raw JSON to raw/organisers/."""
import json, subprocess, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
RAW = pathlib.Path(sys.argv[2])
QUERIES = {
 "visa": ("visa J-1 B-1 international participants immigration", "Do international participants need a visa? J-1, B-1/B-2, ESTA, O-1 visa sponsorship"),
 "intl": ("international fellows residents from abroad countries", "participants from countries outside the United States, international fellows or residents"),
 "contact": ("contact us email", "contact email address"),
}
def run(key, domains, q):
    out = RAW / f"{key}--{q}.json"
    if out.exists(): return
    query, hq = QUERIES[q]
    cmd = ["exa-pp-cli","websearch","--agent","--query",query,"--include-domains",json.dumps(domains),
           "--num-results","4","--contents",json.dumps({"highlights":{"query":hq,"numSentences":3,"highlightsPerUrl":2,"maxCharacters":900}})]
    r = subprocess.run(cmd, capture_output=True, text=True, cwd="/tmp")
    out.write_text(r.stdout if r.returncode==0 else json.dumps({"error":r.stderr}))
jobs=[]
for line in open(sys.argv[1]):
    if not line.strip(): continue
    key, doms = line.rstrip("\n").split("\t")
    only = sys.argv[3:] 
    for q in QUERIES:
        if only and key not in only: continue
        jobs.append((key, doms.split(","), q))
with ThreadPoolExecutor(8) as ex:
    list(ex.map(lambda j: run(*j), jobs))
print(len(jobs))
