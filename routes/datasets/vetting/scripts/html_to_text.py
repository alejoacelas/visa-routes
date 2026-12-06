"""Usage: python3 -I html_to_text.py <in.html|in.frames.json> <out.txt>
For .frames.json (from dump_form_frames.cjs) writes each frame's text plus a field list.
For .html strips scripts/styles/tags and also lists form controls with their labels/options."""
import html
import json
import re
import sys

src, out = sys.argv[1], sys.argv[2]
lines = []
if src.endswith('.frames.json'):
    for f in json.load(open(src)):
        if not f.get('text') and not f.get('fields'):
            continue
        lines.append(f"=== FRAME {f['url']}")
        lines.append(f.get('text', ''))
        if f.get('fields'):
            lines.append('--- FIELDS (tag | type | name | label | required | value | options)')
            for x in f['fields']:
                if x.get('type') == 'hidden':
                    continue
                lines.append(' | '.join(str(x.get(k, '')) for k in ('tag', 'type', 'name', 'label', 'required', 'value', 'options')))
else:
    s = open(src, encoding='utf-8', errors='replace').read()
    s2 = re.sub(r'<(script|style|noscript)\b.*?</\1>', ' ', s, flags=re.S | re.I)
    s2 = re.sub(r'<br\s*/?>|</(p|div|li|h\d|tr|label|option|legend|section)>', '\n', s2, flags=re.I)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', s2))
    t = '\n'.join(re.sub(r'[ \t]+', ' ', l).strip() for l in t.splitlines())
    t = re.sub(r'\n{2,}', '\n', t)
    lines.append(t)
    lines.append('--- FORM CONTROLS')
    for m in re.finditer(r'<(input|select|textarea)\b[^>]*>', s, flags=re.I):
        tag = m.group(0)
        if re.search(r'type="hidden"', tag, re.I):
            continue
        attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
        lines.append(f"{m.group(1)} | {attrs.get('type','')} | {attrs.get('name','')} | {attrs.get('id','')} | {html.unescape(attrs.get('placeholder',''))} | {html.unescape(attrs.get('value',''))[:80]}")
open(out, 'w').write('\n'.join(lines) + '\n')
