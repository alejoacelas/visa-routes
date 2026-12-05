import sys,glob,os,collections
rows=[]
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.txt'))):
    for line in open(f,encoding='utf-8',errors='replace'):
        p=line.rstrip('\n').split('\t')
        if len(p)>=10 and p[0].strip()=='Update':
            try: rows.append(dict(vt=p[2],cons=p[4],major=p[5],status=p[6],check=p[7],days=int(p[9])))
            except: pass
china={'BeiJing','GuangZhou','ShangHai','ShenYang','WuHan','ChengDu','HongKong'}
def med(xs):
    xs=sorted(xs); return (len(xs), xs[len(xs)//2] if xs else None)
for label,sel in [('nonChina',lambda x:x['cons'] not in china),('China',lambda x:x['cons'] in china)]:
  for yr in ['2025','2026']:
    r=[x for x in rows if x['check'].startswith(yr) and sel(x)]
    c=collections.Counter(x['status'] for x in r)
    print(label,yr,'n',len(r),dict(c),'completed n/median',med([x['days'] for x in r if x['status']!='Pending']), 'visa types',collections.Counter(x['vt'] for x in r).most_common(6))
    print('   consulates',collections.Counter(x['cons'] for x in r).most_common(8))
# J1 rejects majors
print([ (x['check'],x['cons'],x['major'],x['days']) for x in rows if x['vt']=='J1' and x['status']=='Reject'])
# cases checked Jan-Jun 2026 only (less censoring): J1 status
r=[x for x in rows if x['vt']=='J1' and '2026-01'<=x['check'][:7]<='2026-06']
print('J1 Jan-Jun2026',len(r),collections.Counter(x['status'] for x in r),'completed median',med([x['days'] for x in r if x['status']!='Pending']))
r=[x for x in rows if '2026-01'<=x['check'][:7]<='2026-06']
print('ALL Jan-Jun2026',len(r),collections.Counter(x['status'] for x in r),'completed median',med([x['days'] for x in r if x['status']!='Pending']))
