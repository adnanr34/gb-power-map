import datetime as dt,io,contextlib,runpy,json,sys,os,re,hashlib
from unittest.mock import patch
from urllib.parse import urlparse,parse_qs
T=dt.datetime(2026,12,31,12,tzinfo=dt.timezone.utc)
def z(t):return t.isoformat().replace('+00:00','Z')
class Fixed(dt.datetime):
 @classmethod
 def now(cls,tz=None):return T
def data(url,case,age=0):
 p=urlparse(url);a=parse_qs(p.query);ids=a.get('bmUnit',[])
 if 'FUELINST' in url:
  fuel={'CCGT':0 if 'zero' in case else 3000,'NUCLEAR':4000,'WIND':9500,'BIOMASS':100,'NPSHYD':100,'INTFR':500}
  rows=[dict(startTime=z(T-dt.timedelta(minutes=i)),fuelType=k,generation=v) for i in (range(0,1441,5) if 'stream' in url else [age]) for k,v in fuel.items()]
  return rows if 'stream' in url else {'data':rows}
 if 'wind-and-solar' in url:
  if 'absent' in case:raise IOError()
  return {'data':[dict(startTime=z(T-dt.timedelta(minutes=m)),psrType='Solar',quantity=v) for m,v in ([(45,1400),(15,None)] if 'null' in case else [(15,1700)] if 'single' in case else [(45,1400),(15,1700)])]}
 if ids:
  fail='PN' if 'pn' in case else 'BOALF'
  if '/'+fail+'/' in url and ('all' in case or ('one' in case and 'T_COSO-1' in ids)):raise IOError()
  if '/BOALF/' in url:return []
  return [dict(timeFrom='2026-12-29T00:00:00Z',timeTo='2027-01-02T00:00:00Z',bmUnit=u,levelFrom=0,levelTo=0) for u in ids if 'omit' not in case or u not in ('T_COSO-1','T_SHBA-3')]
 raise IOError()
def snap(root,case):
 def get(url,**kw):return io.BytesIO(json.dumps(data(url,case)).encode())
 buf=io.StringIO()
 with patch('urllib.request.urlopen',get),patch('time.sleep',lambda _:None),patch('datetime.datetime',Fixed),contextlib.redirect_stdout(buf):runpy.run_path(root+'/tools/snapshot.py')
 return json.loads(buf.getvalue())
if __name__=='__main__':
 for root in ['../oldgb','../gbcheck2']:
  full=set(snap(root,'ok')['units']);print(root,len(full))
  for case in ['ok','omit','one','onepn','allzero','allpnzero']:
   s=snap(root,case);u=s['hist']['u'] or {};U=set(s['units'] or {});V=set(u.get('ids',[]));off=set(s.get('unitsOff') or []);hoff=set(u.get('off',[]))
   print(case,len(U),len(off),len(V),len(hoff),'exact complements',off==full-U,hoff==full-V,'rows',len(u.get('v',[])), 'all rows intact',all(len(r)==len(V) and all(x==0 for x in r) for r in u.get('v',[])))
   if root.endswith('2'):open(case+'.json','w').write(json.dumps(s))
