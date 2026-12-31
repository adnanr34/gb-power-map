from fixture import *
import fixture
original=data
def scenario(url,case,age=0):
 if 'wind-and-solar' in url:
  rows=[dict(r,startTime=r['startTime'].replace('03-17','12-31'),publishTime=r['publishTime'].replace('03-17','12-31'),settlementDate='2026-12-31') for r in json.load(open('sol072'))['data'] if r['startTime']=='2026-03-17T11:30:00Z'];return {'data':(rows if case=='revisions' else rows[::-1])+[dict(r,quantity='',publishTime='2026-12-31T12:59:00Z') for r in rows[:3]]}
 if 'FUELINST' in url:
  def row(i,k,v):return dict(startTime=z(T-dt.timedelta(minutes=i)),fuelType=k,generation=v)
  rows=[row(i,k,v) for i in (range(0,1441,5) if 'stream' in url else [0]) for k,v in [('WIND',9000),('CCGT',5000),('NUCLEAR',4000)]]
  return rows if 'stream' in url else {'data':rows}
 if 'bmUnit' in url:return original(url,'ok')
 raise IOError()
T=dt.datetime(2026,12,31,13,tzinfo=dt.timezone.utc)
source=open('browser.py').read().split('for item in sys.argv')[0].replace('from fixture import *','data=scenario').replace('1280','890').replace('800,','720,').replace("card('Coryton');card('South Humber');","").replace("if case in ('single','null','absent'):story()","story()")
exec(source)
test('../gb5','revisions',0)
test('../gb5','reverse',0)
b.close()
