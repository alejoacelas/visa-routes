"""Parse saved crosena.com /j1-visa-sponsors category pages into one CSV.
Usage: python3 -I parse_crosena.py <dir-with-html> <out.csv>"""
import csv, glob, html, os, re, sys

src, out = sys.argv[1], sys.argv[2]
item_re = re.compile(r'<li class="dir-item">(.*?)</li>(?=<li class="dir-item">|</ul></div>|</ul><)', re.S)
rows = {}
for f in sorted(glob.glob(os.path.join(src, '*-*.html'))):
    t = open(f, encoding='utf-8').read()
    lst = t[t.find('<ul class="dir-list">'):]
    for chunk in lst.split('<li class="dir-item">')[1:]:
        name = re.search(r'<h3>(.*?)</h3>', chunk)
        if not name:
            continue
        name = html.unescape(name.group(1)).strip()
        where = re.search(r'<span class="dir-where">(.*?)</span>', chunk)
        where = html.unescape(where.group(1)).strip() if where else ''
        tags = [html.unescape(x) for x in re.findall(r'<li>(.*?)</li>', chunk.split('</ul>')[0])]
        site = re.search(r'class="dir-site" href="([^"]+)"', chunk)
        site = html.unescape(site.group(1)) if site else ''
        city, st = (where.rsplit(', ', 1) + [''])[:2] if where else ('', '')
        rows[name] = dict(name=name, city=city, state=st, website=site, categories=';'.join(tags))
with open(out, 'w', newline='') as fh:
    w = csv.DictWriter(fh, fieldnames=['name', 'city', 'state', 'website', 'categories'])
    w.writeheader()
    for r in sorted(rows.values(), key=lambda r: r['name'].lower()):
        w.writerow(r)
print(len(rows), 'sponsors')
