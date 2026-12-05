"""Turn downloaded eCFR XML and Cornell USC HTML into per-section markdown files in sources/law/."""
import re, sys, html, pathlib, xml.etree.ElementTree as ET
from html.parser import HTMLParser

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

def text_of(el):
    s = "".join(el.itertext())
    return re.sub(r"\s+", " ", s).strip()

def ecfr(fname, title, keep=None, sub=None):
    root = ET.parse(src / fname).getroot()
    for d in root.iter("DIV8"):
        n = d.get("N")
        if keep and n not in keep: continue
        head = text_of(d.find("HEAD"))
        paras = []
        for c in d:
            if c.tag in ("P", "FP"): paras.append(text_of(c))
            elif c.tag in ("CITA",): paras.append("_" + text_of(c) + "_")
            elif c.tag == "HD1" or c.tag == "HD2": paras.append("**" + text_of(c) + "**")
        if sub:  # keep only one lettered subsection, e.g. "(j)"
            start = next(i for i, p in enumerate(paras) if p.startswith(sub))
            nxt = chr(ord(sub[1]) + 1)
            end = next((i for i in range(start + 1, len(paras)) if paras[i].startswith(f"({nxt})")), len(paras))
            paras = paras[start:end]
            head += f" — paragraph {sub} only"
        url = f"https://www.ecfr.gov/current/title-{title}/section-{n}"
        body = "\n\n".join(paras)
        (out / f"{title}cfr-{n}.md").write_text(f"# {head}\nURL: {url}\nRetrieved: 2026-12-05 (eCFR, current as of 2026-12-01)\n\n{body}\n")

class Cornell(HTMLParser):
    def __init__(s): super().__init__(); s.parts=[]; s.skip=0
    def handle_starttag(s, t, a):
        if t in ("p", "div"): s.parts.append("\n\n")
    def handle_data(s, d): s.parts.append(d)

def usc(fname, anchor_pat, end_pat, name, url):
    h = (src / fname).read_text()
    i = re.search(anchor_pat, h).start(); j = re.search(end_pat, h[i+10:]).start() + i + 10
    p = Cornell(); p.feed(h[i:j])
    t = re.sub(r"[ \t]+", " ", "".join(p.parts)); t = re.sub(r"\n\s*\n+", "\n\n", t).strip()
    (out / name).write_text(f"# {name[:-3]}\nURL: {url}\nRetrieved: 2026-12-05 (Cornell LII)\n\n{html.unescape(t)}\n")

ecfr("p62.xml", 22)
ecfr("p41.xml", 22)
ecfr("p214.xml", 8, keep={"214.2"}, sub="(j)")
ecfr("p2127.xml", 8)
ecfr("p274.xml", 8, keep={"274a.12"})
usc("usc1182.html", r'<a name="e"></a>', r'<a name="f"></a>', "8usc-1182e.md", "https://www.law.cornell.edu/uscode/text/8/1182#e")
usc("usc1101.html", r'<a name="a_15_J"></a>', r'<a name="a_15_K"></a>', "8usc-1101a15J.md", "https://www.law.cornell.edu/uscode/text/8/1101#a_15_J")
usc("usc1258.html", r'<div class="tab-pane active" id="tab_default_1"', r'<div class="tab-pane" id="tab_default_2"', "8usc-1258.md", "https://www.law.cornell.edu/uscode/text/8/1258")
