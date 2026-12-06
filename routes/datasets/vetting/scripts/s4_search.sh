#!/bin/bash
# usage (run from vetting/): s4_search.sh <outname> <query> [include-domain]  -- saves raw/search/forms/<outname>.json, prints date|title|url
out="raw/search/forms/$1.json"; q="$2"; dom="$3"
args=(websearch --query "$q" --num-results 10 --agent)
[ -n "$dom" ] && args+=(--include-domains "[\"$dom\"]")
exa-pp-cli "${args[@]}" > "$out" 2>&1
python3 -I -c 'import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception: print("ERR",open(sys.argv[1]).read()[:300]); sys.exit()
print("##",sys.argv[2])
for x in d["results"]["results"]: print("-",(x.get("publishedDate") or "")[:10],(x.get("title") or "")[:90],"|",x.get("url"))' "$out" "$q"
