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
 s=f.snap('../gb4',case)
 print(case,[(k,s[k],s['hist']['ws'][k]) for k in ('solar','off','on')])
