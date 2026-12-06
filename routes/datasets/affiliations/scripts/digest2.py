"""Compact digest: keyword windows from visa/intl highlights, emails from all results."""
import json, sys, pathlib, re
RAW = pathlib.Path(sys.argv[1])
VISA = re.compile(r"visa|ESTA|immigra|J-?1\b|B-?1|O-?1\b|H-?1B|work authori|eligible to work|sponsor", re.I)
INTL = re.compile(r"international|countr|abroad|overseas|worldwide|around the world|non-US|foreign", re.I)
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
def windows(text, rx, w=220):
    spans=[]
    for m in rx.finditer(text):
        a,b=max(0,m.start()-w),min(len(text),m.end()+w)
        if spans and a<=spans[-1][1]: spans[-1][1]=b
        else: spans.append([a,b])
    return [text[a:b].replace("\n"," ") for a,b in spans]
for key in sys.argv[2:]:
    print(f"##### {key}")
    emails=set()
    for q,rx in (("visa",VISA),("intl",INTL),("contact",None)):
        p=RAW/f"{key}--{q}.json"
        d=json.loads(p.read_text())
        for r in d["results"]["results"]:
            t="\n".join(r.get("highlights",[]))
            emails|=set(EMAIL.findall(t))
            if rx is None: continue
            ws=windows(t,rx)
            if ws: print(f"[{q}] {r['url']} :: "+" ... ".join(ws)[:1100])
    print("[emails]", ", ".join(sorted(emails)))
