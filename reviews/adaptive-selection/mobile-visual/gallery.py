from pathlib import Path
from base64 import b64encode
out=Path('/workspace/shared')
body="""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>What Powers the UK? · Mobile review</title><style>body{background:#faf7ec;color:#122e34;margin:5vw auto;max-width:1100px;padding:0 4vw;font:17px/1.45 system-ui}h1{font:700 clamp(34px,6vw,64px)/1.08 Georgia;letter-spacing:-1px}h2{font-size:1.45em;margin-bottom:.4em}section{border-top:1px solid #94a79e;margin-top:2em}header,p{max-width:70ch}div{display:flex;gap:12px;flex-wrap:wrap;align-items:start}figure{margin:0;flex:1 1 300px}img{max-width:100%;height:auto;border-radius:12px}figcaption,small{font-size:14px;font-weight:700;color:#14645a;padding:.5em 0}a{color:inherit}button{background:#123d39;color:white;border:none;border-radius:20px;padding:.7em 1.2em;cursor:pointer}body.single figure{flex-basis:100%}</style><header><small>WHAT POWERS THE UK? &nbsp; / &nbsp; 41 + 64 &nbsp; / &nbsp; 27 DEC 2026</small><h1>Choosing a place on a phone</h1><p>Clean rc.4 and refined Concept C with compact replay. These are isolated renders using saved data. The production map is on rc.6. No new accuracy score.</p><button onclick="document.body.classList.toggle('single')">Switch between pairs and single column</button></header>"""
def row(title,desc,*pics):
 global body
 body+='<section><h2>'+title+'</h2><p>'+desc+'</p><div>'
 for label,file in pics:
  path=Path(file+'.jpg')
  assert path.exists(),file
  body+='<figure><figcaption>'+label+'</figcaption><img alt="'+title+' — '+label+'" src="data:image/jpeg;base64,'+b64encode(path.read_bytes()).decode()+'"></figure>'
 body+='</div></section>'
def pair(t,d,f):row(t,d,('Clean',f.replace('@','A')),('Concept C',f.replace('@','B')))
pair('First look · 390 × 844','After Start exploring. Compare the skyline and the routes through the centre.','390@-clear')
pair('The network · 390 × 844','At distance 112, follow a line through the Pennines. Notice which marks draw your eye first.','390@-M')
pair('Following a route','Regional view at distance 69. The diamond near Leicester sits over the solar farm.','390@-D69')
pair('The miniature up close','Midlands solar at distance 30. Low graphics setting for both builds from the regional view through the 3D replay checks.','390@-D30')
pair('A line under a city label','Preston at the archived touch point, with the hint dismissed.','390@-P')
pair('Replay at noon','Same synthetic timeline and Midlands solar selection.','390@-Rcard')
pair('Smallest phone · 320 × 568','3D after resizing with replay open.','390@-rotate320')
pair('Landscape · 844 × 390','3D after resizing with replay open.','390@-rotate844')
pair('Fallback · 320 × 568','WebGL disabled, distance 112. Compare the names and the density of badges.','fallback/320@-L')
row('Which places are nearby?','The same Hartlepool pin in landscape. Touch offers eleven choices. Space offers six. Only two names fit above Next.',('Touch','fallback/844B-touch'),('Keyboard','fallback/844B-space'))
row('How easy is it to miss a row?','The first page scrolls inside its fixed header and footer. Next jumps to place six.',('Initial','retry/320B-G3'),('After a swipe','retry/320B-scroll'),('Next from the first page','retry/320B-next'))
row('When the card opens','Closed is clearly stated. On the smaller screen, the compact replay leaves the selected location behind the card.',('Cottam · 390px','retry/390B-chosen5'),('Midlands solar · 320px','detail/390B-card320'))
row('Getting back to replay','2D at 448 × 803. A single step back on the slider and Replay ↑ restore full controls at 11:55.',('Selected','detail/390B-card448'),('Full controls','detail/390B-back448'))
(out/'Mobile-review.html').write_text(body+'</html>')
