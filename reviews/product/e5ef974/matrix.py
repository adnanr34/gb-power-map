import fixture as f
orig=f.data
cases={}
def row(i,k,v,p=0):
 return dict(startTime=f.z(f.T-f.dt.timedelta(minutes=i*5)),fuelType=k,generation=v,publishTime=f.z(f.T-f.dt.timedelta(minutes=p)))
def get(url,case):
 if 'FUELINST' in url:return rows if 'stream' in url else {'data':rows}
 return orig(url,'ok')
f.data=get
for case in ['null','empty','space','missing','absentField','zero','duplicate','reverse','correct','correctRev','tie','tieRev','lead','never','unlisted','20','25','omitted25','minor25','minorGone','gap','11steps','12steps']:
 rows=[]
 for i in range(25):
  rows.extend([row(i,'NUCLEAR',4000),row(i,'WIND',7000)])
  if case.startswith('minor') and (i>=5 or case=='minor25'):rows.append(row(i,'BIOMASS',500 if i>=5 else None))
  if (case=='missing' and i==0) or case=='unlisted' or (case=='omitted25' and i<5):continue
  if case in ['duplicate','reverse','correct','correctRev','tie','tieRev'] and i==0:
   pair=[row(i,'CCGT',6000,2),row(i,'CCGT',None if case in ['duplicate','reverse'] else 3000,2 if 'tie' in case else 1)]
   rows.extend(pair[::-1] if case=='reverse' or 'Rev' in case else pair);continue
  v=4200
  if case in ['20','25'] and i<int(case)//5 or case=='gap' and 0<i<=8 or case=='lead' and i>=22 or case=='never' or case.endswith('steps') and i>=int(case[:2]):v=None
  if not i:v={'null':None,'empty':'','space':'  ','zero':0,'absentField':None}.get(case,v)
  r=row(i,'CCGT',v)
  if case=='absentField' and not i:del r['generation']
  rows.append(r)
 try:s=f.snap('../gb6',case)
 except (SystemExit,KeyError) as e:s=None;print(case,str(e))
 if s:
  h=s['hist'];h['u']=None;s['units']=None;s['ci']=None
  print(case,s['at'],s['fuel'].get('CCGT'),s.get('fuelAt'),h.get('b',{}).get('CCGT',[])[:4])
 cases[case]=[rows,s]
f.json.dump(cases,open('cases.json','w'))
