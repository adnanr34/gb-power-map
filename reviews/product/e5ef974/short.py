from fixture import *
original=data
def scenario(url,case,age=0):
 if 'FUELINST' in url:
  t=0 if case=='short' else 5
  rows=[dict(startTime=z(T-dt.timedelta(minutes=i)),fuelType=k,generation=v) for i in (range(0,1441,5) if 'stream' in url else [t]) for k,v in [('WIND',7000),('CCGT',None if i==0 else 11000),('NUCLEAR',4000)]]
  return rows if 'stream' in url else {'data':rows}
 if 'wind-and-solar' in url:return original(url,'ok')
 raise IOError()
source=open('browser.py').read().split('for item in sys.argv')[0].replace('from fixture import *','data=scenario')
source=source[:source.index("  card('Coryton')")]+'''  story()
  case='short'
  hit('#openEnergy');hit('#goLive');wait(1800);esc()
  print('AFTER',L('#glance').inner_text())
  story()
  hit('#quickReplay');wait(1500);L('#rpRange').press('ArrowLeft');wait(350);print(L('#rp').inner_text());story()
''' +source[source.index(" except Exception as e:"):]
exec(source)
test('../gb6','initial',0)
b.close()
