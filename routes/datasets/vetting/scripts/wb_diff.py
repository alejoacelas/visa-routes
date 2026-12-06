"""usage: python3 -I wb_diff.py BASEDIR SPONSOR [MAXLINES]
For each URL of SPONSOR in wayback-snapshots.csv, print changed lines between successive snapshots (texts as saved)."""
import sys, csv, os, difflib, collections
base, sp = sys.argv[1], sys.argv[2]
mx = int(sys.argv[3]) if len(sys.argv) > 3 else 120
rows = [r for r in csv.DictReader(open(os.path.join(base, "wayback-snapshots.csv"))) if r["sponsor"] == sp]
by = collections.OrderedDict()
for r in rows: by.setdefault(r["url"], []).append(r)
for url, rs in by.items():
    rs.sort(key=lambda r: r["timestamp"])
    print("=" * 100); print(url, [r["timestamp"] for r in rs])
    prev = None
    for r in rs:
        lines = [l.strip() for l in open(os.path.join(base, r["text_file"]), errors="replace") if l.strip()]
        if prev is None:
            print(f"--- FIRST {r['timestamp']} ({len(lines)} lines)")
        else:
            a, b = prev[1], lines
            d = [l for l in difflib.unified_diff(a, b, lineterm="", n=0) if l[:1] in "+-" and not l.startswith(("+++", "---"))]
            print(f"--- {prev[0]} -> {r['timestamp']}: {len(d)} changed lines")
            for l in d[:mx]: print("   ", l[:400])
        prev = (r["timestamp"], lines)
