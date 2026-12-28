from pathlib import Path
from base64 import b64encode
import json
base=Path('../placement/gallery.py').read_text()
s=base.split("s='''",1)[1].split("'''",1)[0].replace('Offshore labels','Adaptive Selection').replace('Keeping offshore readings in view','Adaptive Selection on rc.9')
s=s.split('<p>')[0]+'''<p>Compare the published map with the combined candidate. Choose a view, then switch releases. The same station is requested in both replay views.</p><nav aria-label="Comparison controls"><select aria-label="Map view">'''
views=[]
for m,title in [('map','3D'),('flat','2D')]:
 a,b=[json.loads(Path(m+d,n+'390r.json').read_text()) for d,n in [('-base','A'),('','B')]]
 for k,t in [('opening','Opening'),('selected','Replay · Rocksavage & Carrington')]:
  for key in ['viewport','clock','snapshot','time','layers','cam']:
   if a[k][key]!=b[k][key]:print(m,k,key,a[k][key],b[k][key])
  views.append((m,k,title+' · '+t))
for m,k,t in views:s+=f'<option value="{m+k}">{t}</option>'
s+='</select><div id="mode"><button>rc.9</button><button>rc.10</button><button>Both</button></div></nav>'
for m,k,t in views:
 s+=f'<section hidden id="{m+k}">'
 for d,n,v in [('-base','A','rc.9'),('','B','rc.10')]:
  img=b64encode(Path(m+d,n+'390r'+k+'.jpg').read_bytes()).decode()
  s+=f'<figure><figcaption>{v}</figcaption><img alt="{v} {t}" src="data:image/jpeg;base64,{img}"></figure>'
 s+='</section>'
s+='<footer>Phone emulation · 390 × 844 · reduced motion · saved data and synthetic replay · Low 3D on demand or 2D fallback. These images cannot show performance.</footer>\n<script>'+base.split('<script>')[1].split('</html>')[0]+'</html>'
Path('comparison.html').write_text(s)
