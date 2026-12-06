"""usage: python3 -I wb_years.py PAGES.tsv BASEDIR
PAGES.tsv columns: sponsor, page, slug, url  (one URL per row; several rows may share sponsor/page when a page moved)
For each URL: CDX one capture per year 2019-2026 (status 200), fetch id_ HTML/PDF into raw/wayback/<sponsor>/,
extract text into text/wayback/<sponsor>/<ts>-<slug>.txt, append to wayback-snapshots.csv."""
import sys, os, csv, re, html, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb
from html.parser import HTMLParser

class T(HTMLParser):
    BLOCK = {"p","div","br","li","tr","h1","h2","h3","h4","h5","h6","section","article","table","ul","ol","header","footer","td","th","dd","dt"}
    def __init__(s):
        super().__init__(convert_charrefs=True); s.o=[]; s.skip=0
    def handle_starttag(s,t,a):
        if t in ("script","style","noscript","svg","template"): s.skip+=1
        elif t in s.BLOCK: s.o.append("\n")
    def handle_endtag(s,t):
        if t in ("script","style","noscript","svg","template"): s.skip=max(0,s.skip-1)
        elif t in s.BLOCK: s.o.append("\n")
    def handle_data(s,d):
        if not s.skip: s.o.append(d)

def to_text(raw, path):
    if raw[:2] == b"\x1f\x8b":
        import gzip
        try: raw = gzip.decompress(raw)
        except Exception: pass
    if raw[:5] == b"%PDF-":
        # two-column fact sheets (IIE) read correctly only without -layout
        args = ["pdftotext", path, "-"] if "/iie/" in path else ["pdftotext", "-layout", path, "-"]
        r = subprocess.run(args, capture_output=True)
        return r.stdout.decode("utf-8","replace")
    t = T(); t.feed(raw.decode("utf-8","replace"))
    lines = [" ".join(l.split()) for l in "".join(t.o).split("\n")]
    out=[]; 
    for l in lines:
        if l or (out and out[-1]): out.append(l)
    return "\n".join(out).strip()+"\n"

def main():
    pages, base = sys.argv[1], sys.argv[2]
    snapcsv = os.path.join(base, "wayback-snapshots.csv")
    done = set()
    if os.path.exists(snapcsv):
        for r in csv.DictReader(open(snapcsv)): done.add((r["url"], r["timestamp"]))
    new = not os.path.exists(snapcsv)
    w = csv.writer(open(snapcsv,"a",newline=""))
    if new: w.writerow(["sponsor","page","url","timestamp","wayback_url","text_file"])
    for row in csv.reader(open(pages), delimiter="\t"):
        if not row or row[0].startswith("#"): continue
        sp, page, slug, url = row[:4]
        caps = wb.cdx(url, fl="timestamp,original,statuscode,digest", filter="statuscode:200", collapse="timestamp:4", **{"from":(row[4] if len(row)>4 else "2019"),"to":"2026"})
        print(sp, page, url, [c["timestamp"] for c in caps], flush=True)
        prevdig=None
        for c in caps:
            ts=c["timestamp"]
            if (url, ts) in done: continue
            rawdir=os.path.join(base,"raw","wayback",sp); os.makedirs(rawdir,exist_ok=True)
            txtdir=os.path.join(base,"text","wayback",sp); os.makedirs(txtdir,exist_ok=True)
            rp=os.path.join(rawdir,f"{ts}-{slug}.bin")
            if not os.path.exists(rp):
                b=wb.fetch(ts,c["original"])
                if not b: print("  fetch failed",ts,flush=True); continue
                open(rp,"wb").write(b)
            b=open(rp,"rb").read()
            tp=os.path.join(txtdir,f"{ts}-{slug}.txt")
            open(tp,"w").write(to_text(b,rp))
            w.writerow([sp,page,url,ts,f"https://web.archive.org/web/{ts}/{c['original']}",os.path.relpath(tp,base)])
if __name__ == "__main__":
    main()
