"""usage: python3 -I wb_kw.py BASEDIR SPONSOR [REGEX]
Per URL, per snapshot: print keyword-matching lines that are new vs the previous snapshot (and lines dropped)."""
import sys, csv, os, re, collections
base, sp = sys.argv[1], sys.argv[2]
rx = re.compile(sys.argv[3] if len(sys.argv) > 3 else r"(?i)employee|full-time staff|staff|home office|home-based|residen|self-fund|fund|financial support|\$|site visit|fee|research|host organization must|host compan(y|ies) must|eligib|accredit|categor|nonprofit|non-profit|in-person|remote|physical")
rows = [r for r in csv.DictReader(open(os.path.join(base, "wayback-snapshots.csv"))) if r["sponsor"] == sp]
by = collections.OrderedDict()
for r in rows: by.setdefault(r["url"], []).append(r)
for url, rs in by.items():
    rs.sort(key=lambda r: r["timestamp"])
    print("=" * 90); print(url)
    prev = None
    for r in rs:
        ls = []
        for l in open(os.path.join(base, r["text_file"]), errors="replace"):
            l = " ".join(l.split())
            if l and len(l) < 1500 and rx.search(l) and l not in ls: ls.append(l)
        if prev is None:
            print(f"## {r['timestamp']} FIRST"); [print("   ", l[:500]) for l in ls]
        else:
            add = [l for l in ls if l not in prev]; rem = [l for l in prev if l not in ls]
            print(f"## {r['timestamp']} +{len(add)} -{len(rem)}")
            for l in rem: print("   -", l[:500])
            for l in add: print("   +", l[:500])
        prev = ls
