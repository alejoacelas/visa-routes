#!/bin/bash
# usage: forms_exa_search.sh <outname> <query> [include-domain]  (run from vetting/; saves raw/forms/search/<outname>.json)
out="$1"; q="$2"; dom="$3"
mkdir -p raw/forms/search
args=(websearch --query "$q" --num-results 10 --agent)
[ -n "$dom" ] && args+=(--include-domains "[\"$dom\"]")
exa-pp-cli "${args[@]}" > "raw/forms/search/$out.json" 2>&1
python3 -I -c 'import json,sys
try:
  d=json.load(open(sys.argv[1]))
except Exception as e:
  print("ERR",open(sys.argv[1]).read()[:300]); sys.exit()
r=d["results"]["results"]
print("##",sys.argv[2])
for x in r: print("-",(x.get("publishedDate") or "")[:10],(x.get("title") or "")[:100],"|",x.get("url"))' "raw/forms/search/$out.json" "$q"
