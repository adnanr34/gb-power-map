import zipfile
from pathlib import Path
import base64,ast
root=Path('../review')
out=Path('../shared')
def img(folder,name):
 return '<img alt="'+name+'" src="data:image/jpeg;base64,'+base64.b64encode((folder/(name+'.jpg')).read_bytes()).decode()+'">'
def load(path):
 records={}
 for line in path.read_text().splitlines():
  if line.startswith('../review/audit-'):
   key,raw=line.split(' ',1)
   key=key.split('audit-')[1]
  elif line.startswith('TRIAL'):
   _,w,z,raw=line.split(' ',3)
   key=w+'-'+z
  else: continue
  values,n=ast.literal_eval(raw)
  records[key]=list(map(sum,zip(*values.values())))+[n]
 return records
old=load(root/'pass1.txt')
new=load(root/'results.txt')
assert old.keys()==new.keys() and len(old)==4
html=Path('../pass1/package.py').read_text().split('html="""')[1].split('<small>WHAT')[0]+"""
<small>WHAT POWERS THE UK? &nbsp; / &nbsp; v0.20.0 • #41 + #64</small>
<h1>Adaptive Selection · Second pass</h1>
<p>Grouped pins leave space for 3D labels. The chooser starts with four nearby objects and a button to reveal the rest. Compare the two passes below, especially around Manchester and the Humber.</p>
<h2>Automated card checks</h2><p>Mobile reached 9 of 10 named cards. The Heysham to Penwortham test point was covered. Desktop reached all 10, including that line via the chooser. The script knew the coordinates and names. Physical device and user verification remain open.</p><p>There were no marker collisions with 3D label rectangles in the four settled views. 2D labels can overlap pins. The largest mobile overview group fell from 19 to 13.</p>
<h2>What happened on the first tap?</h2>
<div><table><tr><th>View<th>Pass<th>Trials<th>Direct correct<th>Chooser<th>Wrong or missed<th>Available in first four<th>Pins</tr>"""
for key in old:
 w,z=key.split('-')
 for title,data in [('1',old[key]),('2',new[key])]:
  n,rc,d,c,f,g=data
  label=('Mobile' if w=='390' else 'Desktop')+(' overview' if z=='105' else ' close')
  html+=f'<tr><td>{label}<td>{title}<td>{n}'+''.join(f'<td>{k} ({k/n:.1%})' for k in [d,c,n-d-c,f])+f'<td>{g}</tr>'
html+='''</table></div><p>Each trial probes an exposed canvas location. A chooser is unresolved until a person selects a card. Availability counts direct hits plus answers in the first four rows. Pin counts include groups behind controls. The original city-label actions are excluded. The historic baseline used a different or undocumented method.</p>
<p>Chromium emulation with the saved snapshot and reduced motion. Both passes use the same camera settings and centre plus four offsets. These tests informed the design, so a fresh test with people is still needed.</p>
<button onclick="document.body.classList.toggle('large')">Toggle stacked comparison</button><style>.large section{display:block}</style>'''
for width,title in [(390,'Mobile'),(1366,'Desktop')]:
 for name,label in [('audit-'+str(width)+'-105','overview'),('audit-'+str(width)+'-32','closer view'),('choose-'+str(width),'2D chooser')]:
  html+=f'<h2>{title} · {label}</h2><section class="{title.lower()}">'
  for folder,cap in [(Path('../pass1'),'First pass'),(root,'Second pass')]:
   html+='<figure><figcaption>'+cap+'</figcaption>'+img(folder,name)+'</figure>'
  html+='</section>'
for w in ['390','1366']:
 for data in [old,new]:
  totals=list(map(sum,zip(*(v for k,v in data.items() if k.startswith(w)))))
  print(w,totals,[round(x*100/totals[0],1) for x in totals])
(out/'Selection-pass-2.html').write_text(html)
with zipfile.ZipFile(out/'Adaptive-pass-2.zip','w',zipfile.ZIP_DEFLATED) as z:
 page=Path('index.html').read_text()
 for f in ['build/three.min.js','examples/js/controls/OrbitControls.js','LICENSE']:
  src=Path('src/tests/node_modules/three')/f
  z.write(src,'prototype/'+src.name)
  if f!='LICENSE':
   import re
   page=re.sub('https://[^"]+/'+src.name,src.name,page)
 z.writestr('prototype/index.html',page)
 for p in [*Path('lm').glob('*.bin'),*Path('.').glob('terrain*')]:z.write(p,'prototype/'+str(p))
 for f in ['pass1.txt','replay.py','tasks.py','check.py','input3d.py','lite.py','smoke.py','measure.js','next.md','README.md','adaptive.patch','results.txt']:
  z.write(root/f,'review/'+f)
with zipfile.ZipFile(out/'Adaptive-pass-2.zip') as z:assert z.testzip() is None
print(len(html),html.count('<img'))
