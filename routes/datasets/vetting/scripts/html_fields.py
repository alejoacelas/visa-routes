"""usage: python3 -I html_fields.py in.html  -> dumps visible text plus form fields (labels, inputs, selects with options, hrefs to forms)."""
import sys
from html.parser import HTMLParser

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.out=[]; s.skip=0; s.sel=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('script','style','noscript'): s.skip+=1; return
        if t=='input' and a.get('type') not in ('hidden',):
            s.out.append(f"[input type={a.get('type')} name={a.get('name')} value={a.get('value')} placeholder={a.get('placeholder')} required={'required' in a}]")
        elif t=='textarea': s.out.append(f"[textarea name={a.get('name')} placeholder={a.get('placeholder')}]")
        elif t=='select': s.out.append(f"[select name={a.get('name')}]")
        elif t=='option': s.out.append("  [option]")
        elif t=='a' and a.get('href') and any(k in a['href'] for k in ('form','inquir','apply','application','pdf','login','register')):
            s.out.append(f"[link {a['href']}]")
        elif t=='form': s.out.append(f"[form action={a.get('action')} method={a.get('method')}]")
    def handle_endtag(s,t):
        if t in('script','style','noscript'): s.skip-=1
    def handle_data(s,d):
        if s.skip: return
        d=' '.join(d.split())
        if d:
            if s.out and s.out[-1]=="  [option]": s.out[-1]="  [option] "+d
            else: s.out.append(d)
p=P(); p.feed(open(sys.argv[1],encoding='utf-8',errors='replace').read())
print('\n'.join(p.out))
