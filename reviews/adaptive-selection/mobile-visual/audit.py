import json,glob,csv,hashlib,math,pathlib
from pathlib import Path
base=Path('../evidence/reviews/adaptive-selection/mobile-visual')
dims={320:568,390:844,844:390,448:803}
for d in [Path('.'),Path('fallback'),Path('initial'),Path('retry'),Path('slow'),Path('detail')]:
 if not d.exists():continue
 with (d/'attempts.csv').open('w') as out:
  out.write((base/'../../attempts.csv').read_text().strip()+'\n')
  w=csv.writer(out)
  for f in sorted(d.glob('[0-9]*.json')):
   a=json.load(open(f));W=int(f.stem[:3]);H=dims[W];B=f.stem[-1]
   sha=hashlib.sha256(Path('replay/study/'+B+'.html').read_bytes()).hexdigest()
   for k,v in a.items():
    if not isinstance(v,dict):continue
    W=int(f.stem[:3]);H=dims[W]
    if k.startswith(('rotate','tap','card','noon','back')) and k[-1].isdigit():
     W=int(k[-3:]);H=dims[W]
    panels=v['panels'];pins=v['pins'];cam=v['cam']
    if k.startswith(('rotate','card','back')) or k in ['clear','O','L','D30','M','D69','Rcard','touch','G0','chosen5','site','Rstep','Rback','found']:
     area=set()
     for n,(x,y,u,h,*_) in panels.items():
      for i in range(max(0,round(x)),min(W,round(x+u))):
       for j in range(max(0,round(y)),min(H,round(y+h))):area.add(i*H+j)
     print(d,f.stem,k,len(pins),sum(len(g[1])>1 for g in pins),round(100-100*len(area)/W/H,1),v['card'],v['time'],panels.get('nearby',''),panels.get('card',''))
    if B=='B' and (d/(str(W)+'A.json')).exists():
     va=json.load(open(d/(str(W)+'A.json'))).get(k)
     if va and any(va[s]!=v[s] for s in ['snapshot','time','layers','cam']):print('Mismatch',f,k)
    name='';keys=[];inp='setup';e=f.stem+'-'+k+'.jpg'
    if k.startswith('P'):name='Heysham to Penwortham';inp='tap'
    if k.startswith(('tap','card','R')):name='Midlands solar';inp='tap'
    if k.startswith('back'):keys=['ArrowLeft']+(['Escape'] if W==844 else []);inp='keyboard/touch'
    if k.startswith('rotate'):inp='resize'
    if k.endswith(('click','hover')):name=a[k.split('click')[0].split('hover')[0]+'Value'][0];inp='mouse'
    if k in ['next','scroll']:inp='touch'
    if k=='Rstep':keys=['ArrowLeft'];inp='keyboard'
    if k.startswith('K'):
     inp='keyboard';keys={'Tab':['Tab'],'ArrowLeft':['ArrowLeft'],'Enter':list('drax')+['Enter'],'Escape':['Escape'],'Space':['Space']}[k[1:].rstrip('0123456789')]
     if 'Enter' in k or 'Space' in k:name='Drax'
    if k.startswith(('G','chosen')):
     name=max(a['L']['pins'],key=lambda x:len(x[1]))[1][int(k[-1])];inp='tap'
    if k in ('plus','pan','gas','search','touch'):inp='touch'
    if k in ('cancel','space','exit'):inp='keyboard';keys=['Space' if k=='space' else 'Escape']
    if k=='found':name='Drax';keys=['Enter'];inp='keyboard'
    if k=='site':name=a['probe'][2];inp='tap'
    cards=[v['card']] if v['card'] else []
    w.writerow([d.name or 'matrix',a['utc'],f.stem+'-'+k,'T','Codex','mobile','Chromium','emulated',a['browser'],f'{W}x{H}',inp,sha,'AB',k,round(math.dist(*cam),2) if isinstance(cam,list) else cam['s'],f.name+'#'+k,name,json.dumps(cards),json.dumps([c for c in cards if name and name!=c]),'',json.dumps(keys),'diagnostic','','','','','',e])
   if 'error' in a:w.writerow([d.name,a['utc'],f.stem+'-error','T','Codex','mobile','Chromium','emulated',a['browser'],f'{W}x{H}','automation',sha,'AB','error','',f.name+'#error','','[]','[]','','[]','technical stop','','','','','',f.name])
