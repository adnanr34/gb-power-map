import fixture as f,glob,hashlib
orig=f.data
def get(url,case):
 if 'FUELINST' in url:return rows if 'stream' in url else dict(data=rows)
 if 'wind-and-solar' in url:return {'data':[dict(startTime=f.z(f.T-f.dt.timedelta(minutes=105)),publishTime=f.z(f.T-f.dt.timedelta(minutes=5)),psrType=k,quantity=q) for k,q in [('Wind Offshore',500),('Wind Onshore',7500)]]}
 raise IOError()
f.data=get
rows=orig('FUELINST','ok')['data']
s=f.snap('../gb6','ok');s['hist']=None;f.json.dump(s,open('wind-single.json','w'))
for path in sorted(glob.glob('f2026*')):
 raw=open(path,'rb').read();assert hashlib.sha256(raw).hexdigest() in open('inputs.log').read()
 rows=[r for r in f.json.loads(raw) if r['startTime'].startswith(path[1:])]
 f.T=f.dt.datetime.fromisoformat(path[1:]+'T23:55:00Z')
 s=f.snap('../gb6','ok');h=s['hist'];bad=0
 for r in rows:
  idx=round((f.dt.datetime.fromisoformat(r['startTime']).timestamp()*1000-h['t0'])/300000)
  bad+=h['f'][r['fuelType']][idx]!=r['generation']
 assert s['fuel']=={r['fuelType']:r['generation'] for r in rows if r['startTime']==s['at']}
 print(path,len(rows),s['at'],bad)
