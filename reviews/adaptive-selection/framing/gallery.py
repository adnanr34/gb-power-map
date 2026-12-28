from pathlib import Path
from base64 import b64encode
def img(path,alt):
 return '<img alt="'+alt+'" src="data:image/jpeg;base64,'+b64encode(Path(path+'.jpg').read_bytes()).decode()+'">'
s='''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What Powers the UK? · Replay framing</title>
<style>
*{box-sizing:border-box}body{background:#faf8ed;color:#153d3b;font:17px/1.45 system-ui;max-width:1020px;margin:36px auto;padding:0 16px 60px}
h1{font:700 clamp(31px,5vw,53px)/1.04 Georgia;margin:16px 0}small{font-weight:700;letter-spacing:.07em}p{max-width:68ch}
nav{position:sticky;top:0;z-index:1;background:#faf8ed;display:flex;gap:6px;padding:10px 0;flex-wrap:wrap}
button{font:600 15px system-ui;border:1px solid #184541;background:none;color:#184541;padding:10px 14px;border-radius:30px;cursor:pointer}
button[aria-pressed=true]{background:#184541;color:white}
section{border-top:1px solid #a7b8a9;padding:18px 0 32px}h2{font-size:21px;margin:0}
div{display:flex;align-items:start;gap:14px;flex-wrap:wrap}
figure{margin:0;flex:1 1 310px}img{max-width:100%;height:auto;display:block;border-radius:10px}
figcaption{font-weight:650;font-size:15px;margin:8px 0}
body[data-view="0"] .pair figure:last-child,body[data-view="1"] .pair figure:first-child{display:none}
</style><small>WHAT POWERS THE UK? &nbsp; / &nbsp; 41 + 64</small><h1>Keeping the site in view</h1>
<p>Switch between the accepted pins and the proposed replay framing. Look for the gold ring or dot beneath Midlands solar. On a phone, use the first two buttons to compare the same view in place.</p>
<nav aria-label="Compare versions"><button aria-pressed="false">Accepted</button><button aria-pressed="false">Proposed</button><button aria-pressed="true">Both</button></nav>'''
for folder,name,caption in [('map','320selected','Small phone · 320 × 568 · 3D'),('flat','320selected','Small phone · 320 × 568 · 2D'),('map','844selected','Landscape · 844 × 390 · 3D'),('flat','844selected','Landscape · 844 × 390 · 2D'),('map','390selected','Room to spare · 390 × 844 · 3D'),('map','448turn320','With the card open · narrow to 320 × 568'),('map','448turn844','Then rotate to 844 × 390'),('map','448turn448','Return to 448 × 803 with the card open'),('map','320restored','Small phone · after Close at 11:55')]:
 s+='<section><h2>'+caption+'</h2><div class="pair">'
 for b,label in [('A','Accepted'),('B','Proposed')]:
  s+='<figure><figcaption>'+label+'</figcaption>'+img(folder+'/'+b+name,label+' '+caption)+'</figure>'
 s+='</div></section>'
s+='''<p>28 December 2026 · Isolated rc.4 prototypes, synthetic replay using saved data at 15:50 UTC on 19 December. Rendered Chromium views with reduced motion. No physical accuracy or speed measurement.</p>
<script>let buttons=[...document.querySelectorAll("button")];buttons.forEach((b,i)=>b.onclick=()=>{document.body.dataset.view=i;buttons.forEach(c=>c.setAttribute('aria-pressed',c===b))});if(innerWidth<690)buttons[1].click()</script></html>'''
Path('/workspace/shared/Replay-framing.html').write_text(s)
