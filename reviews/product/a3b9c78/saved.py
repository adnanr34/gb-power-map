import fixture as f
orig=f.data
rows=[r for r in f.json.load(open('sol072'))['data'] if r['startTime']=='2026-03-17T11:30:00Z']
def get(url,case):
 if 'wind-and-solar' in url:
  if case=='null':return orig(url,case)
  return {'data':[dict(r,startTime=r['startTime'].replace('03-17','12-31'),publishTime=r['publishTime'].replace('03-17','12-31'),settlementDate='2026-12-31') for r in (rows if case=='forward' else rows[::-1])]}
 return orig(url,case)
f.data=get
f.T=f.T.replace(hour=13)
for case in ['forward','reverse','null']:
 s=f.snap('../gb5',case)
 print(case,[(k,s[k],s['hist']['ws'][k]) for k in ('solar','off','on')])
basis=rows[:3]
for rev in [False,True]:
 for tail in ['none','',None,'   ']:
  rows=[dict(r,quantity=v+i,publishTime='2026-03-17T12:'+m+':00Z') for v,m in [(500,'05'),(1700,'55')] for i,r in enumerate(basis)]
  if rev:rows.reverse()
  if tail!='none':rows.extend([dict(r,quantity=tail,publishTime='2026-03-17T12:59:00Z') for r in rows[:3]])
  s=f.snap('../gb5','forward')
  print(rev,repr(tail),[(k,s[k],s['hist']['ws'][k]) for k in ('solar','off','on')])
