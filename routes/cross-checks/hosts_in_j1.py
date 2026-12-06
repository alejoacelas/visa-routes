"""Do hosts found independently of visa data appear among J-1 host sites?
Usage: python hosts_in_j1.py <routes dir>"""
import csv, gzip, re, sys, json
from collections import defaultdict
from pathlib import Path
root = Path(sys.argv[1])
DROP = {"the","inc","incorporated","llc","corp","corporation","co","company","ltd","of","and","for","at","united","states","usa","us","foundation"}
def norm(s):
    return " ".join(w for w in re.findall(r"[a-z0-9]+", s.casefold().replace("&"," and ")) if w not in DROP or w=="foundation")
def key(s):
    return " ".join(w for w in norm(s).split() if w not in DROP)
sites = defaultdict(list)
with gzip.open(root/"sevis/hosts/sites.csv.gz", "rt", newline="") as f:
    for r in csv.DictReader(f):
        names = [r["name"]] + [v.strip() for v in re.split(r"\s*[;|]\s*", r.get("name_variants") or "") if v.strip() and not v.strip().isdigit()]
        for n in names:
            k = key(n)
            if len(k) >= 6: sites[k].append(r)
def lookup(name):
    return sites.get(key(name), [])
def summarise(rows):
    sp = defaultdict(int); cats = defaultdict(int); years=[9999,0]
    for r in rows:
        for c in ("n_intern","n_research_scholar","n_specialist"): cats[c] += int(r[c] or 0)
        for m in re.finditer(r"([^;]+?) \((\d+)\)", r["sponsors"]): sp[m.group(1).strip()] += int(m.group(2))
        years=[min(years[0],int(r["first_year"])),max(years[1],int(r["last_year"]))]
    self_h = all(r["self_hosted"]=="1" for r in rows)
    return dict(cats), sorted(sp.items(), key=lambda x:-x[1])[:4], years, self_h
out = {}
# 1. OpenAlex hosts, by tier
hosts = list(csv.DictReader(open(root/"datasets/affiliations/hosts.csv")))
tiers = {"address_checked": [h for h in hosts if int(h["candidates_address_checked"] or 0) > 0],
         "filtered_only": [h for h in hosts if int(h["candidates_filtered"] or 0) > 0 and int(h["candidates_address_checked"] or 0) == 0]}
for t, hs in tiers.items():
    hit = [h for h in hs if lookup(h["name"])]
    by_type = defaultdict(lambda:[0,0])
    for h in hs:
        by_type[h["type"]][1]+=1; by_type[h["type"]][0]+= bool(lookup(h["name"]))
    scholar = sum(1 for h in hit if sum(int(r["n_research_scholar"] or 0)+int(r["n_specialist"] or 0) for r in lookup(h["name"]))>0)
    out[t] = {"hosts": len(hs), "name found among J-1 sites": len(hit), "of which with scholar or specialist placements": scholar, "by type (found, total)": dict(by_type)}
# 2. organisers
rows=[]
for o in csv.DictReader(open(root/"datasets/affiliations/organisers.csv")):
    m = lookup(o["name"]) or lookup(re.sub(r"\s*\(.*?\)|\s*/.*$", "", o["name"]))
    cats, sp, years, self_h = summarise(m) if m else ({}, [], None, None)
    rows.append({"name": o["name"], "tier": o["tier"], "visa_types_mentioned": o["visa_types_mentioned"], "in_j1_file": bool(m), "placements": cats, "top_sponsors": sp, "years": years, "all_self_hosted": self_h})
out["organisers"] = {"total": len(rows), "found": sum(r["in_j1_file"] for r in rows)}
json.dump(out, sys.stdout, indent=1); print()
w = csv.DictWriter(open(root/"cross-checks/organisers-in-j1.csv","w",newline=""), fieldnames=list(rows[0]))
w.writeheader(); w.writerows(rows)
for r in rows:
    if r["in_j1_file"]: print(r["tier"], "|", r["name"], "|", r["visa_types_mentioned"], "|", r["placements"], r["years"], r["top_sponsors"][:3])
