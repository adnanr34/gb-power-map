import fixture as f
orig=f.data
uid='T_COSO-1'
def get(url,case):
 b=orig(url,case)
 if 'FUELINST' in url:
  rows=b if isinstance(b,list) else b['data']
  row=next(r for r in rows if r['fuelType']=='CCGT')
  row['generation']=blank
  rows.append(dict(row,startTime='2026-12-31T11:55:00Z',generation=4200))
  if case=='double':rows.insert(0,dict(row,generation=6000))
 if '/PN/' in url:
  for r in b:
   if r['bmUnit']==uid:r['levelFrom']=blank
 return b
f.data=get
for case in ['ok','double']:
 for blank in [None,'','  ',0]:
  s=f.snap('../gb5',case);h=s['hist']
  print(case,repr(blank),s['fuel'].get('CCGT'),h['f']['CCGT'][-1],s['units'].get(uid),uid in s['unitsOff'],uid in h['u']['off'],uid in h['u']['ids'])
