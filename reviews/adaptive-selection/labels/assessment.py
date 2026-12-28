from pathlib import Path
import math,re,json
def lum(rgb):
 def comp(x):
  x=float(x)/255
  return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
 return sum(c*comp(x) for c,x in zip((.2126,.7152,.0722),re.findall(r'[0-9]+',rgb)))
def contrast(f,b):
 x,y=sorted([lum(f),lum(b)])
 return round((y+.05)/(x+.05),2)
def load(B,k):return json.loads((Path(B)/(k+'.json')).read_text())
keys=['name','value','text','title','rect','visible','glyph','idle']
seen=set();ratios=set()
for name in ('opening','east','west','channel','idle'):
 for hour in ('02','12'):
  k=name+hour
  if not all((Path(B)/(k+'.json')).exists() for B in 'AB'):continue
  a,b=[load(B,k) for B in 'AB']
  assert a['night']==b['night']==(hour=='02')
  print(k,'camera',math.dist(a['cam'],b['cam']),'other labels identical',a['other']==b['other'])
  for attr in ['el','snapshot','clock','viewport','layers']:assert a[attr]==b[attr],attr
  assert len(a['labels'])==len(b['labels'])
  for x,y in zip(a['labels'],b['labels']):
   diff=[key for key in keys if x[key]!=y[key]]
   if diff:print('DIFFERENCE',x['name'],diff)
   if hour=='12':
    assert y['value']==next(l['value'] for l in load('B',name+'02')['labels'] if l['name']==y['name'])
   if not y['visible']:continue
   v=y['value'];state='idle' if abs(v)<20 else 'sending' if v>0 else 'receiving'
   assert state in y['text']
   seen.add(state)
   ratios.add((hour,'idle' if y['idle'] else 'active',contrast(y['fg'],y['bg']),contrast(y['icon'],y['bg'])))
   print(' ',y['text'],y['rect'])
print('flows',sorted(seen))
for r in sorted(ratios):print('time, state, text, symbol',r)
