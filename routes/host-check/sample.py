"""Print only host names unless --reveal is requested after the coding freeze."""
import argparse
import hashlib
import io
import json
import re
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree

home = Path(__file__).parent
parser = argparse.ArgumentParser()
parser.add_argument('archive', type=Path)
parser.add_argument('--reveal', action='store_true')
args = parser.parse_args()
patterns = {
    'cenet': r'cultural exchange network|\bcenet\b',
    'culturalVistas': r'cultural vistas',
    'ciee': r'council on international educational exchange',
    'iie': r'institute of international education',
    'irex': r'international research (?:and|&) exchanges board|\birex\b',
    'aic': r'american immigration council',
    'shrm': r'society for human resource management',
    'intrax': r'\bintrax\b',
    'stageGlobal': r'stage.global',
    'panAtlantic': r'pan.atlantic',
    'aifs': r'american institute for foreign study',
    'iaa': r'international arts (?:and|&) artists',
    'gravity': r'gravity international',
}
def norm(s):
    return ' '.join(re.findall(r'[a-z0-9]+',s.lower()))
with ZipFile(args.archive) as archive:
    book = archive.read('additional_J-1_files/Student/FY2022 Student Redacted.xlsx')
records = {}
with ZipFile(io.BytesIO(book)) as workbook:
    strings = [''.join(x.itertext()) for x in ElementTree.fromstring(workbook.read('xl/sharedStrings.xml'))]
    xml = workbook.read('xl/worksheets/sheet1.xml')
    for row in re.finditer(rb'<row\b[^>]*>(.*?)</row>', xml):
        vals = {c.decode():strings[int(v)] for c,v in re.findall(rb'<c r="(F|L|R|AS)\d+"[^>]* t="s"><v>(\d+)</v></c>', row[1])}
        if vals.get('F') not in ('RESEARCH SCHOLAR','SHORT-TERM SCHOLAR','SPECIALIST'): continue
        sponsor, site = vals.get('L',''), vals.get('R','').strip()
        if len(site)<5 or '(b)(' in site or not re.search('[a-zA-Z]',site): continue
        rid = next((rid for rid,p in patterns.items() if re.search(p,sponsor,re.I)), None)
        if not rid or any(re.search(p,site,re.I) for p in patterns.values()): continue
        if norm(site) in norm(sponsor) or norm(sponsor) in norm(site): continue
        records.setdefault(norm(site), {'site':site, 'labels':set()})['labels'].add((rid,vals['F'],vals.get('AS','unknown')))
# Prefer independent nonprofit-like names, then corporations; names are only sampling strata.
groups = [([],4),([],2)]
for k in sorted(records,key=lambda x:hashlib.sha256(('host-check-2022-v1 '+x).encode()).digest()):
    if re.search(r'\b(university|college|hospital|school|department)\b', k): continue
    if re.search(r'\b(foundation|museum|nonprofit|association|society)\b',k): groups[0][0].append(k)
    elif re.search(r'\b(inc|corporation|llc)\b',k): groups[1][0].append(k)
chosen=sorted(k for names,n in groups for k in names[:n])
blind=[{'site':records[k]['site'],'year':2022} for k in chosen]
if args.reveal:
    answers=(home/'coded.json').read_bytes()
    assert hashlib.sha256(answers).hexdigest()==(home/'coding.sha256').read_text().split()[0]
    assert [x['site'] for x in blind]==[x['site'] for x in json.loads(answers)]
    for k,r in zip(chosen,blind): r['labels']=sorted(records[k]['labels'])
print(json.dumps(blind, indent=2))
