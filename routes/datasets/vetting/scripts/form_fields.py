"""Print a readable text rendering of an HTML form: visible text with field markers.

usage: python3 -I form_fields.py in.html [out.txt]
Labels, legends, headings, paragraph text, options of selects/radios/checkboxes are kept
in page order. Scripts/styles are dropped. Input elements are shown as [input type=... name=...].
"""
import sys, re, html
from html.parser import HTMLParser

SKIP = {"script", "style", "noscript", "svg", "head"}
BLOCK = {"p", "div", "br", "li", "tr", "h1", "h2", "h3", "h4", "h5", "h6", "label",
         "legend", "fieldset", "option", "section", "table", "ul", "ol", "form", "span"}


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in SKIP:
            self.skip += 1
            return
        if self.skip:
            return
        if tag in BLOCK:
            self.out.append("\n")
        if tag in ("input", "textarea", "select"):
            t = a.get("type", tag)
            if t in ("hidden", "submit", "button"):
                return
            desc = f"[{tag} type={t} name={a.get('name','')}"
            if t in ("radio", "checkbox"):
                desc += f" value={a.get('value','')}"
            if "required" in a or a.get("aria-required") == "true":
                desc += " required"
            self.out.append(" " + desc + "] ")
        if tag == "option":
            self.out.append("  (option) ")

    def handle_endtag(self, tag):
        if tag in SKIP:
            self.skip = max(0, self.skip - 1)
            return
        if not self.skip and tag in BLOCK:
            self.out.append("\n")

    def handle_data(self, d):
        if not self.skip:
            self.out.append(d)


def main():
    src = open(sys.argv[1], encoding="utf-8", errors="ignore").read()
    p = P()
    p.feed(src)
    text = "".join(p.out)
    lines = [re.sub(r"[ \t ]+", " ", l).strip() for l in text.split("\n")]
    res, prev = [], None
    for l in lines:
        if l and l != prev:
            res.append(l)
        prev = l
    out = "\n".join(res) + "\n"
    if len(sys.argv) > 2:
        open(sys.argv[2], "w").write(out)
    else:
        sys.stdout.write(out)


main()
