from pathlib import Path
import ast,base64,zipfile
root=Path('../review')
out=Path('../shared')
def img(name):
 return '<img alt="'+name+'" src="data:image/jpeg;base64,'+base64.b64encode((root/(name+'.jpg')).read_bytes()).decode()+'">'
html="""<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Adaptive Selection · Review</title>
<style>body{background:#0a202a;color:#edf6fa;margin:auto;padding:4vw;max-width:1300px;font:17px/1.55 system-ui}h1,h2{line-height:1.2}h2{margin-top:2em;color:#82ded1}p{max-width:780px}section{display:flex;gap:14px;flex-wrap:wrap}figure{margin:0;flex:1 1 310px}img{width:100%;border-radius:14px}figcaption{padding:10px 0;color:#ffca52;font-weight:bold}button{padding:12px;color:#09212b;background:#ffca52;border:none;border-radius:14px;font-weight:bold}button:focus{outline:3px solid white}table{border-collapse:collapse}td,th{padding:8px;text-align:left;border-bottom:1px solid #45616a}div{overflow:auto}.mobile{max-width:795px}</style>
<small>WHAT POWERS THE UK? &nbsp; / &nbsp; v0.20.0 · #41 + #64</small>
<h1>Adaptive Selection</h1><p>Keep this prototype isolated. Zooming in gives the miniature buildings room and makes individual choices easier. At national scale, the chooser opens too often. The intended object frequently appears near the top, but no one has verified that people reliably find it.</p>
<h2>Canvas selection trials</h2><div><table><tr><th>View<th>Trials<th>Original correct<th>Immediate correct<th>Chooser opened<th>Correct within first four¹<th>Markers</tr>"""
for line in Path('/tmp/renderlog').read_text().splitlines():
 if not line.startswith('../review/'):continue
 key,values=line.split(' ',1)
 data,n=ast.literal_eval(values)
 totals=list(map(sum,zip(*data.values())))
 count=totals[0]
 label=('Mobile' if '390' in key else 'Desktop')+(' overview' if key.endswith('105') else ' close')
 html+='<tr><td>'+label+'<td>'+str(count)+''.join(f'<td>{v} ({100*v/count:.1f}%)' for v in totals[1:])+f'<td>{n}</tr>'
html+='''</table></div><p>¹ Includes correct direct opens. This is candidate availability, not verified task success. Marker counts include groups behind controls. A group can contain 19 objects, and labels can obscure pins.</p>
<p>Chromium emulation with reduced motion and saved data. Each object received up to five projected probes. Only exposed canvas points counted. Existing city-label actions were excluded. The original rc.4 picker and prototype used the same probes. These numbers cannot be compared directly with the historical 75.6% and 86.5%.</p>
<p>Each pair shows the same scene with Selection pins off and on. The button enlarges each image to the available width.</p><button onclick="document.body.classList.toggle('large')">Toggle stacked comparison</button><style>.large section{display:block}</style>'''
for width,title in [(390,'Mobile'),(1366,'Desktop')]:
 for zoom,label in [(105,'overview'),(32,'close view')]:
  html+=f'<h2>{title} · {label}</h2><section class="{title.lower()}">'
  for f,cap in [('off','Pins off'),('audit','Adaptive pins')]:
   html+='<figure><figcaption>'+cap+'</figcaption>'+img(f'{f}-{width}-{zoom}')+'</figure>'
  html+='</section>'
 html+=f'<h2>{title} · 2D fallback</h2><section class="{title.lower()}">'+''.join('<figure><figcaption>'+cap+'</figcaption>'+img(f'{f}-{width}')+'</figure>' for f,cap in [('lite','Map'),('choose','Chooser')])+'</section>'
(out/'Selection-review.html').write_text(html)
with zipfile.ZipFile(out/'Adaptive-selection.zip','w',zipfile.ZIP_DEFLATED) as z:
 page=Path('index.html').read_text()
 for f in ['build/three.min.js','examples/js/controls/OrbitControls.js','LICENSE']:
  src=Path('src/tests/node_modules/three')/f
  z.write(src,'prototype/'+src.name)
  if f!='LICENSE':
   import re
   page=re.sub('https://[^"]+/'+src.name,src.name,page)
 z.writestr('prototype/index.html',page)
 for p in [*Path('lm').glob('*.bin'),*Path('.').glob('terrain*')]:z.write(p,'prototype/'+str(p))
 for f in ['check.py','input3d.py','lite.py','smoke.py','measure.js','next.md','README.md','adaptive.patch','results.txt']:
  z.write(root/f,'review/'+f)
with zipfile.ZipFile(out/'Adaptive-selection.zip') as z:assert z.testzip() is None
print(len(html),html.count('<img'))
