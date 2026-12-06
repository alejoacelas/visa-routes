"""Render a HubSpot form definition JSON (forms.hsforms.com/embed/v3/form/<portal>/<form>/json) as text.

usage: python3 -I hubspot_fields.py in.json out.txt
"""
import sys, json, re, html


def strip(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h or ""))).strip()


d = json.load(open(sys.argv[1]))
fm = d.get("form", d)
out = []
for g in fm.get("formFieldGroups", []):
    rt = (g.get("richText") or {}).get("content")
    if rt:
        out.append("[richtext] " + strip(rt))
    for x in g.get("fields", []):
        flags = []
        if x.get("required"):
            flags.append("required")
        if x.get("hidden"):
            flags.append("hidden")
        s = f"[{x.get('fieldType')}{' ' + ' '.join(flags) if flags else ''}] {x.get('label')}"
        opts = [o.get("label") for o in x.get("options", []) if o.get("label")]
        if opts:
            s += "\n   options: " + " | ".join(opts)
        if x.get("description"):
            s += "\n   help: " + strip(x["description"])
        out.append(s)
        for dep in x.get("dependentFieldFilters") or []:
            y = dep.get("dependentFormField", {})
            out.append(f"   [dependent {y.get('fieldType')}] {y.get('label')} (shown when {dep.get('filters')})")
open(sys.argv[2], "w").write("\n".join(out) + "\n")
