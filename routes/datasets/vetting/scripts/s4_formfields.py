# usage: python3 -I formfields.py page.html  -- prints visible text with form fields inline (labels, inputs, selects with options)
import sys, html
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.out=[]; s.skip=0; s.sel=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in("script","style","noscript"): s.skip+=1
        elif t=="input" and a.get("type") not in("hidden","submit"):
            s.out.append(f"\n[INPUT type={a.get('type','text')} name={a.get('name')} value={a.get('value','')!s:.40} req={'required' in a}]")
        elif t=="textarea": s.out.append(f"\n[TEXTAREA name={a.get('name')}]")
        elif t=="select": s.sel=[]; s.out.append(f"\n[SELECT name={a.get('name')} req={'required' in a}")
        elif t=="option" and s.sel is not None: s.sel.append("")
        elif t in("p","div","label","li","h1","h2","h3","h4","br","tr","legend"): s.out.append("\n")
    def handle_endtag(s,t):
        if t in("script","style","noscript"): s.skip-=1
        elif t=="select":
            s.out.append(" options: "+" | ".join(x.strip() for x in s.sel)+"]\n"); s.sel=None
    def handle_data(s,d):
        if s.skip: return
        if s.sel is not None and s.sel: s.sel[-1]+=d; return
        if d.strip(): s.out.append(d.strip()+" ")
p=P(); p.feed(open(sys.argv[1],encoding="utf-8",errors="replace").read())
import re
print(re.sub(r"\n\s*\n+","\n","".join(p.out)))
