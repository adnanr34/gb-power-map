from pathlib import Path
import json,math
for folder in ('flat','map','extra-flat','extra-map'):
 print(folder)
 for f in sorted(Path(folder).glob('*.json')):
  a=json.load(open(f));v=a['before'];s=a['selected'];r=a['restored']
  delta=lambda p,q:round(math.dist(p['cam'],q['cam']),6)
  ref=a.get('moved',v)
  if f.name.startswith('B') and not folder.startswith('extra'):
   before=json.load(open(f.with_name('A'+f.name[1:])))['before']
   assert delta(before,v)<.001 and all(before[k]==v[k] for k in ['clock','snapshot','layers','viewport'])
  for k in ['selected','turn320','turn844','turn448','step']:
   if k not in a:continue
   u=a[k];x,y=u['site'][:2];top=u['card'][1];bar=u['controls'][1];gap=bar-top-u['card'][3]
   print(f.stem,k,'site y',round(y,1),'above card',round(top-y,1),'below hud',round(y-sum(u['hud'][1::2][:2]),1),'gap',round(gap,1),'zoom change',round(u['zoom']-v['zoom'],4),'angles',round(math.dist(u['angle'] or [],v['angle'] or []),5),'pan',delta(u,v))
   assert u['title']=='Midlands solar'
   if f.stem.startswith('B') and 'ordinary' not in f.stem:
    assert top-y>24 and gap>=0 and abs(u['zoom']-v['zoom'])<.01 and math.dist(u['angle'] or [],v['angle'] or [])<.001
    assert u['slider'][2]>0 and u['expand'][2]>0 and u['controls'][4]<2
  print(f.stem,'closed',r['focus'],r['time'],'camera error',delta(r,ref))
  if f.stem.startswith('B') and 'ordinary' not in f.stem:
   assert r['focus']=='rpRange' and r['title']==None
   if 'extra' not in folder:assert '11:55' in r['time']
   if 'pan' not in f.stem:assert delta(r,v)<.001
