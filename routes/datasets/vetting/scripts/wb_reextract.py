"""usage: python3 -I wb_reextract.py BASEDIR  -- re-extract text for every row of wayback-snapshots.csv from raw/wayback."""
import sys, os, csv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wb_years import to_text
base = sys.argv[1]
for r in csv.DictReader(open(os.path.join(base, "wayback-snapshots.csv"))):
    tp = os.path.join(base, r["text_file"])
    rp = os.path.join(base, "raw", "wayback", r["sponsor"], os.path.basename(tp)[:-4] + ".bin")
    if os.path.exists(rp):
        open(tp, "w").write(to_text(open(rp, "rb").read(), rp))
