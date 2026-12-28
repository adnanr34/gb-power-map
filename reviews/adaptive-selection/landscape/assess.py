import json,math,csv
from pathlib import Path
def load(p): return json.loads(p.read_text())
def distance(u,v):return round(math.dist(u['cam'],v['cam']),5)
def inside(r,w,h):return r[0]>=0 and r[1]>=0 and r[0]+r[2]<=w+.01 and r[1]+r[3]<=h+.01
for mode in ('flat','map','narrow-flat','narrow-map'):
 d=Path(mode);final=mode.startswith('narrow-')
 for path in sorted(d.glob('*.json')):
  obj=load(path); base=obj['before']
  b=path.stem.startswith('B')
  if b:
   a=load(Path(mode.removeprefix('narrow-'))/('A'+path.name[1:]))['before']
   assert distance(a,base)<.001 and all(a[k]==base[k] for k in ['clock','snapshot','layers','viewport'])
  for name,s in obj.items():
   if name in ['utc','before','options','error']: continue
   if name=='restored':
    print(path.stem,name,s['focus'],distance(s,base),s['time'])
    assert distance(s,base)<.001 and s['focus']=='rpRange' and s['time']==obj['step']['time'] and not s['title']
    continue
   w,h=s['viewport'];c=s['card'];t=s['controls'];x,y=s['site'][:2];hud=s['hud'];side=b and w>h
   gap=(t[1] if side else c[1])-hud[1]-hud[3]
   print(mode,path.stem,name,'clear',round(gap,1),'site',round(x),round(y),'card',list(map(round,c)),'slider',round(s['slider'][2]),'time',s['time'])
   assert s['title']=='Midlands solar'
   if b:
    assert abs(base['zoom']-s['zoom'])<.01 and math.dist(base['angle'] or [],s['angle'] or [])<.001
    if name=='adjust': assert ('12:00' if final else '12:05') in s['time']
    if name=='step': assert ('11:55' if w==844 or final else '12:00') in s['time']
    assert all(inside(s[k],w,h) for k in ['slider','controls','hud','card','expand'])
    assert c[4]<2 and t[4]<2 and s['slider'][2]>=40
    if side: assert t[0]+t[2]<=c[0] and x<c[0]-20 and y<t[1]-20
    if name!='details':assert c[5]<2 and x>15 and y>hud[1]+hud[3]+15
