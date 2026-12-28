from pathlib import Path
import math,sys,json,itertools
A,B=sys.argv[1:3]
def read(d,k):return json.loads(Path(d,k+'.json').read_text())
def overlap(a,b):
 x,y,w,h=a;u,v,i,j=b
 return x<u+i and u<x+w and y<v+j and v<y+h
def labels(s):return {l['name']:l['rect'] for l in s['labels'] if l['visible']}
def hits(s):
 z=labels(s)
 return [(name,id) for name,r in z.items() for id,x,y,w,h,v in s['blocks'] if w*h and v=='visible' and overlap(r,[x,y,w,h])]+[(n,m) for n,m in itertools.combinations(z,2) if overlap(z[n],z[m])]
keys=['opening02','east02','east12','west02','channel02','channel12','card02','turn02','back02','closed02','idle02']
stats=[0,0];peak=0
for k in keys:
 if not all(Path(d,k+'.json').exists() for d in (A,B)):continue
 a,b=read(A,k),read(B,k)
 assert all(a[n]==b[n] for n in ['snapshot','el','clock','night','viewport','layers','title','blocks'])
 assert math.dist(a['cam'],b['cam'])<.001
 assert len(a['labels'])==len(b['labels'])
 for i,j in zip(a['labels'],b['labels']):
  assert all(i[n]==j[n] for n in ['value','name','title','text','glyph','icon','fg','bg','idle'])
 before,after=labels(a),labels(b)
 print(k,'controls or country collisions',hits(a),'to',hits(b),'other labels changed',a['other']!=b['other'])
 for n in sorted(before.keys() | after.keys()):
  if n not in before:print(' appeared',n);continue
  if n not in after:print(' hidden',n);continue
  dist=math.dist(before[n][:2],after[n][:2]);peak=max(peak,dist)
  if dist:print(' ',n,before[n][:2],'to',after[n][:2],round(dist,1))
 stats[0]+=len(hits(a));stats[1]+=len(hits(b))
print('total intersections',stats,'max move',round(peak,1))
if Path(B,'closed02.json').exists():
 for x,y in [('east02','closed02'),('card02','back02')]:
  print(x,y,'same positions',labels(read(B,x))==labels(read(B,y)))
