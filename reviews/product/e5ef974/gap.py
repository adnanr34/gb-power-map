from fixture import *
original=data
def scenario(url,case,age=0):
 if 'FUELINST' in url:
  rows=[dict(startTime=z(T-dt.timedelta(minutes=i)),fuelType=k,generation=v) for i in (range(0,1441,5) if 'stream' in url else [0]) for k,v in [('WIND',15000 if i<45 else 2500),('CCGT',None if 0<i<65 else 11000),('NUCLEAR',4000)]]
  return rows if 'stream' in url else {'data':rows}
 return original(url,case)
source=open('browser.py').read().split('for item in sys.argv')[0].replace('from fixture import *','data=scenario')
source=source[:source.index("  card('Coryton')")]+'''  hit('#quickReplay');wait(1700);L('#rpRange').press('ArrowLeft');wait(450)
  print('Replay',L('#rp').inner_text(),L('#glance').inner_text())
  hit('#rpClose');hit('#menuBtn');hit('#hmTour');hit('#townEx');hit('#thot');hit('[data-guess=wind]');wait(500)
  hit('#jGuide');hit('#tourNav button:nth-child(6)');wait(1800)
  for i in [1,8,9,13]:
   L('#dayR').press('End')
   for j in range(i):L('#dayR').press('ArrowLeft')
   wait(700);print('minutes back',i*5,L('#dayR').get_attribute('aria-valuetext'),L('#dayM').inner_text())
''' +source[source.index(" except Exception as e:"):]
exec(source)
test('../gb6','gap',0)
b.close()
