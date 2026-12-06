"""Print compact digest of raw Exa results for given keys."""
import json, sys, pathlib
RAW = pathlib.Path(sys.argv[1])
keys = sys.argv[3:]
qs = sys.argv[2].split(",")
for key in keys:
    print(f"##### {key}")
    for q in qs:
        p = RAW/f"{key}--{q}.json"
        if not p.exists(): continue
        d = json.loads(p.read_text())
        if "error" in d: print(f"[{q}] ERROR {d['error'][:200]}"); continue
        for r in d["results"]["results"]:
            hl = " | ".join(h.replace("\n"," ") for h in r.get("highlights",[]))
            print(f"[{q}] {r['url']} :: {hl[:1400]}")
