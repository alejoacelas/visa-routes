"""Print url | title from exa-pp-cli --agent websearch JSON files."""
import json
import sys
for f in sys.argv[1:]:
    d = json.load(open(f))
    print("==", f)
    for r in d["results"]["results"]:
        print(r.get("url"), "|", (r.get("title") or "")[:90], "|", r.get("publishedDate"))
