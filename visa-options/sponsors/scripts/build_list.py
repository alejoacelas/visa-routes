"""Build sponsors/list.csv: every J-1 sponsor designated for Specialist, Short-term Scholar,
Research Scholar, Professor, Intern or Trainee, merged from all sources we could reach.

Usage (from any directory):  python3 -I build_list.py <raw-dir> <out-dir>
  raw-dir: /tmp/j1-sponsors-raw (downloads; untrusted data, only parsed here)
  out-dir: visa-options/sponsors
Inputs in raw-dir (each optional except state24):
  official-table45.json          full live table, if the retry ever succeeded
  wb/*.html, ajax-*.dec.json     Wayback copies of the sponsor table (first ~100 rows each)
  crosena.csv                    from parse_crosena.py
  top500-2024.tsv                ICE SEVP Top 500 (name<TAB>count)
  compilations/found.csv         third-party compilations
Inputs in the repo: ../../sources/sponsors/state-sponsor-by-country-2024.csv,
  ../../sources/sponsors/state-stem-initiative.md, state-sponsor-search.md (Exa cache),
  manual.csv (types, websites and notes set by hand) next to this script.
"""
import csv, difflib, glob, html, json, os, re, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
RAW, OUT = sys.argv[1], sys.argv[2]
BRIEF = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC = os.path.join(BRIEF, 'sources', 'sponsors')

SCOPE = ['Specialist', 'Short-term Scholar', 'Research Scholar', 'Professor', 'Intern', 'Trainee']
CAT = {re.sub(r'[^a-z]', '', c.lower()): c for c in SCOPE}


def cat(s):
    return CAT.get(re.sub(r'[^a-z]', '', s.lower()))


SUFFIX = r'\b(inc|incorporated|llc|lp|l p|ltd|corp|corporation|co|company|the|pllc|plc|na)\b'


def norm(n):
    n = html.unescape(n).replace('_x005F', '').replace('_x005f', '')
    n = re.sub(r'[\x00-\x1f’]', "'", n).lower().replace('&', ' and ')
    n = re.sub(r"[^a-z0-9 ]", ' ', n.replace("'", ''))
    n = re.sub(SUFFIX, ' ', n)
    return re.sub(r'\s+', ' ', n).strip()


recs = {}


def rec(name):
    k = norm(name)
    k = ALIAS.get(k, k)
    if k not in recs:
        recs[k] = dict(names={}, cats=defaultdict(set), state='', city='', website='', phone='',
                       newEV='', stem='n', sources=set(), notes=[], other_cats=set(), outside=[])
    return recs[k]


def setname(r, name, rank):
    name = re.sub(r'[\x00-\x1f]', "'", html.unescape(name).replace('_x005F', "'"))
    name = re.sub(r'\s+', ' ', name).strip()
    if name not in r['names'] or r['names'][name] > rank:
        r['names'][name] = rank


# Hand-checked aliases: normalised variant -> normalised key it should merge into.
ALIAS = {}
manual = {}
mpath = os.path.join(HERE, 'manual.csv')
if os.path.exists(mpath):
    for m in csv.DictReader(open(mpath, encoding='utf-8')):
        if m.get('alias_of'):
            ALIAS[norm(m['name'])] = norm(m['alias_of'])
        else:
            manual[norm(m['name'])] = m

# --- Source: official list (live full table, Wayback fragments, Exa cache) ---------------
official_rows = []  # (category, name, address, state, phone, website, origin)


def add_official(cells, origin):
    # Live/AJAX rows: [id, category, name, address, state, phone, website]
    # Exa markdown rows: [id, by, at, by, at, category, name, address, state, phone, website]
    if len(cells) >= 11:
        cells = [cells[0]] + cells[5:11]
    if len(cells) < 7:
        return
    official_rows.append(tuple(cells[1:7]) + (origin,))


live = os.path.join(RAW, 'official-table45.json')
OFFICIAL_LIVE = False
if os.path.exists(live):
    try:
        d = json.load(open(live))
        for r in d['data']:
            add_official([html.unescape(re.sub(r'<[^>]+>', '', c or '')).strip() for c in r], 'official-live')
        OFFICIAL_LIVE = len(d['data']) > 1000
    except Exception as e:
        print('live table unreadable:', e)
frag_files = sorted(glob.glob(os.path.join(RAW, 'wb', '*.html')) + glob.glob(os.path.join(RAW, 'ajax-*.dec.json'))
                    + [os.path.join(RAW, 'dslbp-20260813.html')])
# Until early 2025 the page rendered the whole table in HTML (5 columns, website in the name link).
# Use only the newest such full snapshot; older full ones are superseded by it.
full_snaps = []
for f in frag_files:
    if os.path.basename(f).startswith('sbc-') or not os.path.exists(f):
        continue
    t = open(f, encoding='utf-8', errors='replace').read()
    if t.lstrip().startswith('{'):
        try:
            for r in json.loads(t).get('data', []):
                add_official([html.unescape(re.sub(r'<[^>]+>', '', c or '')).strip() for c in r], 'official-wayback')
        except Exception:
            pass
        continue
    i = t.find('wpDataTable')
    body = t[t.find('<tbody', i):]
    body = body[:body.find('</tbody>')]
    trs = re.findall(r'<tr[^>]*>(.*?)</tr>', body, re.S)
    if len(trs) > 4000:
        full_snaps.append((os.path.basename(f).split('-')[-1], trs))
        continue
    for tr in trs:
        raw = re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)
        cells = [html.unescape(re.sub(r'<[^>]+>', '', c)).strip() for c in raw]
        if len(cells) in (7, 11):
            add_official(cells, 'official-wayback')
if full_snaps:
    stamp, trs = max(full_snaps)
    FULL_SNAPSHOT = stamp.replace('.html', '')
    for tr in trs:
        raw = re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)
        if len(raw) != 5:
            continue
        cells = [html.unescape(re.sub(r'<[^>]+>', '', c)).strip() for c in raw]
        web = re.search(r"href=['\"]([^'\"]+)", raw[1])
        official_rows.append((cells[0], cells[1], cells[2], cells[3], cells[4],
                              html.unescape(web.group(1)) if web else '', 'official-2025-01'))
else:
    FULL_SNAPSHOT = ''
exa = os.path.join(SRC, 'state-sponsor-search.md')
for line in open(exa, encoding='utf-8'):
    if re.match(r'^\| \d', line):
        add_official([c.strip() for c in line.strip().strip('|').split('|')], 'official-exa-cache')

seen_official = set()
for c, name, addr, st, phone, web, origin in official_rows:
    key = (c, norm(name))
    r = rec(name)
    setname(r, name, 0)
    tag = {'official-live': 'official', 'official-2025-01': 'official-2025-01'}.get(origin, 'official-partial')
    r['sources'].add(tag)
    k = cat(c)
    if k:
        r['cats'][k].add(tag)
    else:
        r['other_cats'].add(c)
    if not r['state'] and st:
        r['state'] = st
    if not r['city'] and addr:
        parts = [p.strip() for p in addr.split(',')]
        if len(parts) >= 2:
            r['city'] = parts[-2].title()
    if not r['phone'] and phone and not phone.startswith('2,147'):
        r['phone'] = phone
    if not r['website'] and web:
        r['website'] = web
    seen_official.add(key)

# --- Source: State 2024 sponsor-by-country list --------------------------------------------
for row in csv.DictReader(open(os.path.join(SRC, 'state-sponsor-by-country-2024.csv'), encoding='utf-8')):
    k = cat(row['program'])
    name = row['sponsor'].strip()
    if not k:
        continue
    r = rec(name)
    setname(r, name, 2)
    r['sources'].add('state2024')
    r['cats'][k].add('state2024')

# --- Source: Crosena directory (third-party copy of the official list, checked 2026-09-28) ---
cpath = os.path.join(RAW, 'crosena.csv')
if os.path.exists(cpath):
    for row in csv.DictReader(open(cpath, encoding='utf-8')):
        r = rec(row['name'])
        setname(r, row['name'], 1)
        r['sources'].add('crosena')
        for c in row['categories'].split(';'):
            k = cat(c)
            if k:
                r['cats'][k].add('crosena')
        for f in ('city', 'state', 'website'):
            if not r[f] and row[f]:
                r[f] = row[f]

# --- Source: State Early Career STEM Research Initiative page ------------------------------
stem = open(os.path.join(SRC, 'state-stem-initiative.md'), encoding='utf-8').read()
stem = stem[stem.find('- AIESEC United States'):]
stem = stem[:stem.find('STEM Statement of Interest')]
STEM_NAMES = {}
cur = None
for line in stem.splitlines():
    m = re.match(r'^- (.+?)\s*$', line)
    if m and not m.group(1).startswith(('Categories', 'Point of Contact', 'General Email', 'Phone')):
        cur = m.group(1)
        STEM_NAMES[cur] = []
    elif cur and line.startswith('- Categories:'):
        STEM_NAMES[cur] = line.split(':', 1)[1]
for name, cats in STEM_NAMES.items():
    r = rec(name)
    setname(r, name, 3)
    r['sources'].add('stem')
    r['stem'] = 'y'
    for c in re.split(r',|\band\b|/', cats):
        c = c.replace('(STEM)', '').strip()
        k = cat(c) or (cat('Short-term Scholar') if c.lower().startswith('short-term') else None)
        if k:
            r['cats'][k].add('stem')

# --- Source: compilations and sponsors' own pages (subagent search) ------------------------
fpath = os.path.join(RAW, 'compilations', 'found.csv')
if os.path.exists(fpath):
    for row in csv.DictReader(open(fpath, encoding='utf-8')):
        if not row.get('name') or row['name'].startswith('('):
            continue  # placeholder rows such as '(unnamed) Mox partner sponsors'
        r = rec(row['name'])
        setname(r, row['name'], 4)
        r['sources'].add('compilation')
        for c in re.split(r'[;,/]|\band\b', row.get('categories_claimed', '') or ''):
            k = cat(c.strip())
            if k:
                r['cats'][k].add('compilation')
        if not r['website'] and row.get('website'):
            r['website'] = row['website']
        if row.get('accepts_outside_hosts') == 'y':
            r['outside'].append(row.get('source_url', ''))

# --- Manual additions (named sponsors not found elsewhere) ---------------------------------
for k, m in manual.items():
    if m.get('add') == 'y':
        r = rec(m['name'])
        setname(r, m['name'], 5)
        r['sources'].add('manual')
        for c in (m.get('categories') or '').split(';'):
            kk = cat(c)
            if kk:
                r['cats'][kk].add('manual')

# --- Source: ICE SEVP Top 500 sponsors of new EVs, 2024 ------------------------------------
ice_unmatched = []
ice = []
tpath = os.path.join(RAW, 'top500-2024.tsv')
if os.path.exists(tpath):
    for line in open(tpath, encoding='utf-8'):
        n, c = line.rstrip('\n').rsplit('\t', 1)
        ice.append((n.strip(), int(c.replace(',', ''))))
keys = list(recs)
for n, c in ice:
    k = ALIAS.get(norm(n), norm(n))
    if k not in recs:
        close = difflib.get_close_matches(k, keys, n=1, cutoff=0.93)
        k = close[0] if close else None
    if k is None:
        ice_unmatched.append((n, c))
        continue
    r = recs[k]
    r['newEV'] = str(int(r['newEV'] or 0) + c) if r['newEV'] else str(c)
    r['sources'].add('ice2024')
    if not r['names']:
        setname(r, n, 6)

# --- Type classification -------------------------------------------------------------------
UMBRELLA = re.compile(r'exchange|cultur|chamber of commerce|international programs|abroad|aiesec|vistas|ciee|'
                      r'interexchange|intrax|immigration council|human resource|geovisions|greenheart|'
                      r'pan atlantic|cicd|career development|irex|research and exchanges|institute of international education|'
                      r'world learning|council of international programs|cetusa|educational travel|'
                      r'international center for language|alliance abroad|placement|consultants|careers?\b|'
                      r'association of international|foundation for|global|\binterns?\b|internship|trainee|workforce|odyssey|'
                      r'spirit|american australian|american-scandinavian|american scandinavian|business|'
                      r'agricultur|farm|hospitality|council for|bridge|fulbright|amity|rotary', re.I)
UNI = re.compile(r'universit|college|polytechnic|institute of technology|school of|regents|board of trustees|'
                 r'board of governors|seminary|conservatory|graduate|academy|\bsuny\b|\bcuny\b|'
                 r'massachusetts institute|caltech|california institute|community college|'
                 r'research foundation of|research foundation for|\bmit\b|rand corporation|'
                 r'the new school|cooper union|state system|scripps research|cold spring harbor|'
                 r'rockefeller|weill|icahn|baylor|carnegie institution|woods hole|santa fe institute|cal poly|\bcuny\b|extension', re.I)
MED = re.compile(r'hospital|medical|clinic|health|cancer|children|\bmayo\b|kaiser|cedars|'
                 r'sloan|dana-farber|dana farber|st\.? jude|nemours|surgery|ophthalm|eye |'
                 r'ecfmg|intealth|physician|nursing|lahey|ochsner|geisinger|beaumont|mount sinai', re.I)
GOV = re.compile(r'national laborator|national institute|department of|u\.s\.|^us |united states|nasa|noaa|'
                 r'smithsonian|national park|battelle|fermi research|brookhaven|argonne|lawrence|'
                 r'los alamos|sandia|oak ridge|national renewable|jefferson science|savannah river|'
                 r'national science foundation|federal reserve|centers for disease|food and drug|'
                 r'state of |county|city of|commonwealth of|national center for atmospheric|'
                 r'university corporation for atmospheric|government|agency|administration|'
                 r'national gallery|library of congress|national academ|ames|goddard|jet propulsion|'
                 r'national radio astronomy|naval|army|air force|geological survey|forest service', re.I)
OWN = re.compile(r'\bintel\b|hewlett|disney|google|microsoft|ibm|siemens|bosch|toyota|honda|samsung|lg |'
                 r'fraunhofer|gladstone|salk|broad institute|howard hughes|jackson laboratory|trudeau|'
                 r'wistar|van andel|stowers|allen institute|whitehead|la jolla institute|'
                 r'sanford burnham|max planck|getty|museum|zoo|garden|sanctuary|aquarium|orchestra|'
                 r'church|mennonite|ministr|archdiocese|diocese|temple|mission|bank|aramco|'
                 r'laboratories|corporation|company|research institute|institute for|foundation\b', re.I)


def classify(name, cats):
    n = name
    if GOV.search(n) and not UNI.search(n):
        return 'government-lab-or-agency'
    if MED.search(n) and not re.search(r'universit|college', n, re.I):
        return 'hospital-medical'
    if UNI.search(n):
        return 'university-college'
    if UMBRELLA.search(n):
        return 'umbrella-third-party'
    if OWN.search(n):
        return 'own-people-only'
    return 'other-unknown'


LIGHT = {'university-college', 'hospital-medical', 'government-lab-or-agency', 'own-people-only'}


def slugify(s):
    return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')[:60]


out_rows = []
for k, r in recs.items():
    if not r['cats']:
        continue  # not designated for an in-scope category in any source
    name = sorted(r['names'].items(), key=lambda x: (x[1], -len(x[0])))[0][0]
    m = manual.get(k, {})
    typ = m.get('type') or classify(name, r['cats'])
    scan = 'light' if typ in LIGHT else 'full'
    if m.get('scan'):
        scan = m['scan']
    cats = '; '.join('%s (%s)' % (c, '+'.join(sorted(r['cats'][c]))) for c in SCOPE if c in r['cats'])
    notes = list(r['notes'])
    if r['outside']:
        urls = list(dict.fromkeys(r['outside']))
        notes.append('a compilation or its own page says it takes outside hosts: ' + ' '.join(urls[:3])
                     + (' (+%d more)' % (len(urls) - 3) if len(urls) > 3 else ''))
    if m.get('notes'):
        notes.insert(0, m['notes'])
    others = [n for n in r['names'] if n != name]
    if others:
        notes.append('also listed as: ' + ' | '.join(sorted(others)))
    out_rows.append(dict(
        slug=slugify(name), name=name, type=typ, scan=scan, categories=cats,
        state=r['state'] or m.get('state', ''), city=r['city'] or m.get('city', ''),
        website=r['website'] or m.get('website', ''), phone=r['phone'], newEV_2024=r['newEV'],
        on_stem_initiative=r['stem'], sources=';'.join(sorted(r['sources'])), notes='; '.join(notes)))

# de-duplicate slugs
seen = defaultdict(int)
for row in sorted(out_rows, key=lambda x: x['name'].lower()):
    seen[row['slug']] += 1
    if seen[row['slug']] > 1:
        row['slug'] += '-%d' % seen[row['slug']]
out_rows.sort(key=lambda x: (x['scan'] != 'full', x['name'].lower()))
FIELDS = ['slug', 'name', 'type', 'scan', 'categories', 'state', 'city', 'website', 'phone', 'newEV_2024',
          'on_stem_initiative', 'sources', 'notes']
with open(os.path.join(OUT, 'list.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=FIELDS)
    w.writeheader()
    w.writerows(out_rows)

# --- stats for LIST-NOTES.md ----------------------------------------------------------------
st = dict(total=len(out_rows), official_live=OFFICIAL_LIVE, full_snapshot=FULL_SNAPSHOT, official_rows=len(official_rows),
          official_unique_sponsors=len({norm(x[1]) for x in official_rows}),
          by_type=defaultdict(int), by_scan=defaultdict(int), by_cat=defaultdict(int),
          by_source=defaultdict(int), source_only=defaultdict(int), ice_unmatched=ice_unmatched,
          no_website_full=[x['name'] for x in out_rows if x['scan'] == 'full' and not x['website']])
for x in out_rows:
    st['by_type'][x['type']] += 1
    st['by_scan'][x['scan']] += 1
    for c in SCOPE:
        if c + ' (' in x['categories']:
            st['by_cat'][c] += 1
    srcs = x['sources'].split(';')
    for s in srcs:
        st['by_source'][s] += 1
    if len(srcs) == 1:
        st['source_only'][srcs[0]] += 1
json.dump(st, open(os.path.join(RAW, 'build-stats.json'), 'w'), indent=1, default=list)
print(json.dumps({k: v for k, v in st.items() if k not in ('ice_unmatched', 'no_website_full')}, indent=1, default=list))
print('ICE unmatched:', len(ice_unmatched), 'full-scan without website:', len(st['no_website_full']))
