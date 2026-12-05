"""Build brief.html from content.html + template.html + every sources/**/*.md.
Fails if any <cite data-src=.. data-q=..> quote is not found verbatim (whitespace/quote-normalised) in its source."""
import json, re, sys, html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent

def norm(s):
    s = html.unescape(s)
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace("—", "-").replace("–", "-").replace(" ", " ")
    return re.sub(r"\s+", " ", s).strip().lower()

sources = {}
for f in sorted((root / "sources").rglob("*.md")):
    t = f.read_text()
    lines = t.split("\n")
    title = lines[0].lstrip("# ").strip()
    url = next((l[5:].strip() for l in lines[:6] if l.startswith("URL:")), "")
    ret = next((l[10:].strip() for l in lines[:6] if l.startswith("Retrieved:")), "")
    body_start = next((i for i, l in enumerate(lines[:8]) if l.strip() == "" and i > 0), 3)
    sources[f.stem] = {"title": title, "url": url, "retrieved": ret, "group": f.parent.name, "text": "\n".join(lines[body_start:]).strip()}

content = (root / "content.html").read_text()
errors = []
for m in re.finditer(r'<cite\b([^>]*)>', content):
    attrs = dict(re.findall(r'data-(\w+)="([^"]*)"', m.group(1)))
    sid, q = attrs.get("src"), attrs.get("q")
    if sid not in sources: errors.append(f"unknown source {sid}"); continue
    if q and norm(q) not in norm(sources[sid]["text"]): errors.append(f"quote not in {sid}: {q[:90]}")
for m in re.finditer(r'data-open="([^"]+)"', content):
    if m.group(1) not in sources: errors.append(f"unknown source {m.group(1)}")
if errors:
    print("\n".join(errors)); sys.exit(1)

tpl = (root / "scripts" / "template.html").read_text()
data = json.dumps(sources, ensure_ascii=False).replace("</", "<\\/")
import csv
keep = {"INTERN","TRAINEE","RESEARCH SCHOLAR","SHORT-TERM SCHOLAR","SPECIALIST","PROFESSOR"}
rows = [[r["program"].title(), r["sponsor"], len([c for c in r["countries_prior_year"].split(",") if c.strip()])]
        for r in csv.DictReader(open(root / "sources/sponsors/state-sponsor-by-country-2024.csv")) if r["program"] in keep]
out = tpl.replace("/*SPONSORLIST*/", json.dumps(rows, ensure_ascii=False).replace("</", "<\\/")).replace("/*SOURCES*/", data).replace("<!--CONTENT-->", content)
(root / "brief.html").write_text(out)
n = len(re.findall(r"<cite\b", content))
print(f"ok: {len(sources)} sources, {n} citations, all quotes verified")
