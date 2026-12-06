# usage: python3 -I s4_msforms.py form.json  -- print MS Forms title, description, questions (with subtitles and choices) in order
import json,sys,re
d=json.load(open(sys.argv[1]))
print("TITLE:",d.get("title")); print("DESCRIPTION:",d.get("description"))
for q in sorted(d.get("questions") or [],key=lambda q:q.get("order",0)):
    ch=[c.get("description") for c in q.get("choices") or []]
    info=q.get("questionInfo") or ""
    if not ch and info:
        try: ch=[c.get("Description") for c in json.loads(info).get("Choices",[])]
        except Exception: pass
    print("Q:",q.get("title"),"| SUB:",(q.get("subtitle") or "").strip(),"| REQ:",q.get("required"),"| CHOICES:",ch)
