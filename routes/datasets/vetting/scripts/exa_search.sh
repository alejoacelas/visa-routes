#!/bin/bash
# Usage: exa_search.sh "query" [num]  -> prints url | title for each result
q="$1"; n="${2:-8}"
cd /tmp && exa-pp-cli websearch --query "$q" --num-results "$n" --agent 2>/dev/null | python3 -I -c '
import json,sys
d=json.load(sys.stdin)
for x in d["results"]["results"]: print(x.get("url"), "|", (x.get("title") or "")[:90])
'
