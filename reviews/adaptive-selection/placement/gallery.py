from pathlib import Path
from base64 import b64encode
views=[('east02','North Sea · Night'),('east12','North Sea · Day'),('channel02','Channel · Night'),('channel12','Channel · Day'),('card02','Card open · Portrait'),('turn02','Card open · Landscape'),('back02','Card open · Back in portrait'),('closed02','After Close · Portrait'),('idle02','Idle readings · North Sea'),('west02','Irish Sea · Small phone'),('opening02','Opening view')]
s='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>What Powers the UK? · Offshore labels</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:28px 12px 50px;max-width:1020px;background:#f8f6eb;color:#143936;font:16px/1.45 system-ui}
small{font-weight:750;letter-spacing:.08em}h1{font:700 clamp(29px,5vw,46px)/1.1 Georgia;margin:10px 0}
p{max-width:73ch;margin:12px 0}nav{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:8px 0}
select,button{background:transparent;color:inherit;font:650 14px system-ui;min-height:44px;padding:6px 11px;border:1px solid #63847d;border-radius:24px;max-width:100%;cursor:pointer}
button[aria-pressed=true]{background:#173e3d;color:white}button:focus-visible,select:focus-visible{outline:3px solid #bd7737;outline-offset:2px}
div{display:flex;gap:4px;flex-wrap:wrap}section{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}figure{margin:0;max-width:100%}img{display:block;border-radius:13px;max-width:100%;height:auto}figcaption{font-weight:700;margin:10px 0}
[hidden],body[data-view="0"] figure:last-child,body[data-view="1"] figure:first-child{display:none}
footer{margin-top:20px;font-size:14px;color:#47625c;border-top:1px solid #b2c8c0;padding-top:12px}
</style><small>WHAT POWERS THE UK? &nbsp; / &nbsp; 41 + 64</small>
<h1>Keeping offshore readings in view</h1>
<p>Switch between the two designs in the same position. Look beside the zoom buttons for the Netherlands and above the bottom bar for France. The card sequence shows what happens when you rotate the phone.</p>
<nav aria-label="Comparison controls"><select aria-label="Map view">'''
for k,title in views:s+='<option value="'+k+'">'+title+'</option>'
s+='''</select><div id="mode"><button>Accepted</button><button>Proposed</button><button>Both</button></div></nav>'''
for k,title in views:
 for h in [k[-2:]]:
  s+=f'<section hidden id="{k}">'
  for b,label in [('A','Accepted'),('B','Proposed')]:
   img=b64encode(Path(b,k+'.png').read_bytes()).decode()
   s+=f'<figure><figcaption>{label} · {h}:00</figcaption><img alt="{label} {title} at {h}:00" src="data:image/png;base64,{img}"></figure>'
  s+='</section>'
s+='''<footer>Matched mobile Chromium renders · isolated rc.4 prototypes. All views use the same saved 19 December 2026 readings at 15:50 UTC. The idle view uses simulated zero readings. Times above describe the sky lighting.</footer>
<script>
const q=x=>document.querySelector(x),pick=q("select"),btns=id=>[...q(id).children];let mode=innerWidth>=950?2:1;
function show(){
 document.body.dataset.view=mode;
 for(const s of document.querySelectorAll('section'))s.hidden=s.id!==pick.value;
 for(const [id,val] of [['#mode',mode]])btns(id).forEach((b,i)=>b.setAttribute('aria-pressed',i===val))
}

btns('#mode').forEach((b,i)=>b.onclick=()=>{mode=i;show()});pick.onchange=show;show()
</script></html>'''
Path('/workspace/shared/Label-placement.html').write_text(s)
