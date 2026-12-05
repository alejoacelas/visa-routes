import sys,glob,os,statistics as st,collections
rows=[]
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.txt'))):
    for line in open(f,encoding='utf-8',errors='replace'):
        p=line.rstrip('\n').split('\t')
        if len(p)>=10 and p[0].strip()=='Update':
            try:
                rows.append(dict(id=p[1],vt=p[2],entry=p[3],cons=p[4],major=p[5],status=p[6],check=p[7],done=p[8],days=int(p[9]),f=os.path.basename(f)))
            except: pass
print('rows',len(rows))
def q(xs):
    xs=sorted(xs); n=len(xs)
    return (n, xs[n//2] if n else None, xs[int(n*.25)] if n else None, xs[int(n*.75)] if n else None, xs[int(n*.9)] if n else None)
for yr in ['2025','2026']:
  for vt in ['J1','H1','B1','F1','ALL']:
    r=[x for x in rows if x['check'].startswith(yr) and (vt=='ALL' or x['vt']==vt)]
    c=collections.Counter(x['status'] for x in r)
    comp=[x['days'] for x in r if x['status'] in('Clear','Reject')]
    print(yr,vt,'n',len(r),dict(c),'complete days n/median/p25/p75/p90',q(comp))
# J1 cleared within 30/60/90
for yr in ['2025','2026']:
    r=[x for x in rows if x['check'].startswith(yr) and x['vt']=='J1']
    comp=[x['days'] for x in r if x['status']=='Clear']
    pend=[x['days'] for x in r if x['status']=='Pending']
    print(yr,'J1 clear<=30',sum(d<=30 for d in comp),'<=60',sum(d<=60 for d in comp),'<=90',sum(d<=90 for d in comp),'of',len(comp),'pending ages median',q(pend))
    print(' J1 consulates',collections.Counter(x['cons'] for x in r).most_common(12))
