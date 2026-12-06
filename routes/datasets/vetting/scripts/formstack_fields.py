"""Render a Formstack hosted form's field list (from the FSForm.render formResponse JSON) as text.

usage: python3 -I formstack_fields.py in.html out.txt
Prints each field in order: section, type, label, required flag, options, and the
conditional-logic summary (which field/value shows it). Rich-text blocks are rendered as text.
"""
import sys, re, json, html


def find_json(t):
    i = t.find("formResponse:")
    i = t.find("{", i)
    dec = json.JSONDecoder()
    obj, _ = dec.raw_decode(t[i:])
    return obj


def strip(h):
    h = re.sub(r"<li[^>]*>", "\n- ", h or "")
    h = re.sub(r"<(br|/p|/div|/h\d)[^>]*>", "\n", h)
    h = html.unescape(re.sub(r"<[^>]+>", "", h))
    return "\n".join(l.strip() for l in h.split("\n") if l.strip())


def walk(o, out):
    if isinstance(o, dict):
        if "general" in o and isinstance(o["general"], dict) and "type" in o["general"]:
            out.append(o)
        for v in o.values():
            walk(v, out)
    elif isinstance(o, list):
        for v in o:
            walk(v, out)


def main():
    t = open(sys.argv[1], encoding="utf-8", errors="ignore").read()
    obj = find_json(t)
    fields = []
    walk(obj, fields)
    labels = {f["general"]["id"]: f["general"].get("label") for f in fields}
    lines = []
    for f in fields:
        g = f["general"]
        typ = g["type"]
        lab = strip(g.get("label") or "")
        if typ == "richtext":
            fa = f.get("fieldTypeAttributes") or {}
            txt = strip(fa.get("content") or fa.get("text") or "")
            lines.append(f"[richtext id={g['id']} section={g.get('section')}]\n{txt}")
            continue
        s = f"[{typ} id={g['id']} section={g.get('section')}{' required' if g.get('required') else ''}{' hidden' if g.get('hidden') else ''}] {lab}"
        opts = g.get("options") or []
        if opts:
            s += "\n   options: " + " | ".join(strip(x.get("label") or x.get("value") or "") for x in opts)
        sup = g.get("supportingText")
        if sup:
            s += "\n   help: " + strip(sup)
        lg = f.get("logic")
        if lg:
            conds = []
            for c in (lg.get("fields") or []):
                conds.append(f"'{labels.get(str(c.get('fieldId')), c.get('fieldId'))}' {c.get('comparisonOperator')} '{c.get('value')}'")
            s += f"\n   {lg.get('action')} if ({lg.get('operator')}): " + "; ".join(conds)
        lines.append(s)
    open(sys.argv[2], "w").write("\n".join(lines) + "\n")


main()
