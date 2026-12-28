from pathlib import Path
from base64 import b64encode
def img(path,alt):
 return '<img alt="'+alt+'" src="data:image/jpeg;base64,'+b64encode(Path(path+'.jpg').read_bytes()).decode()+'">'
s='''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What Powers the UK? · Focus and Share</title>
<style>
*{box-sizing:border-box}body{background:#faf8ed;color:#153d3b;font:17px/1.45 system-ui;max-width:1020px;margin:36px auto;padding:0 16px 60px}
h1{font:700 clamp(31px,5vw,53px)/1.04 Georgia;margin:16px 0}small{font-weight:700;letter-spacing:.07em}p{max-width:68ch}
nav{position:sticky;top:0;z-index:1;background:#faf8ed;display:flex;gap:6px;padding:10px 0;flex-wrap:wrap}
button{font:600 15px system-ui;border:1px solid #184541;background:none;color:#184541;padding:10px 14px;border-radius:30px;cursor:pointer}
button[aria-pressed=true]{background:#184541;color:white}
section{border-top:1px solid #a7b8a9;padding:18px 0 32px}h2{font-size:21px;margin:0}
div{display:flex;align-items:start;gap:14px;flex-wrap:wrap}
figure{margin:0;flex:1 1 490px}img{max-width:100%;height:auto;display:block;border-radius:10px}
figcaption{font-weight:650;font-size:15px;margin:8px 0}
body[data-view="0"] .demo,body[data-view="0"] .pair figure:last-child,body[data-view="1"] .pair figure:first-child{display:none}
</style><small>WHAT POWERS THE UK? &nbsp; / &nbsp; 41 + 64</small><h1>Focus and Share across the map</h1>
<p>Compare the earlier station-only proposal with the same actions on every map selection. On a phone, use the first two buttons to compare the same view in place.</p>
<nav aria-label="Compare versions"><button aria-pressed="false">Earlier</button><button aria-pressed="false">Proposed</button><button aria-pressed="true">Both</button></nav>'''
for folder,name,caption in [('map','cityselected','Manchester · city · 3D'),('map','ohselected','Norton to Hartlepool · overhead · 3D'),('map','ugselected','Iver to Elstree · underground · 3D'),('map','dcselected','Shetland · subsea · 3D'),('flat','nodeselected','Hartlepool · substation · 2D'),('flat','placeselected','Dublin · place · 2D'),('flat','regionselected','West Midlands · carbon region · 2D'),('flat','siteselected','Hartlepool · station · 2D'),('flat','ugselected','Iver to Elstree · underground · 2D')]:
 s+='<section><h2>'+caption+'</h2><div class="pair">'
 for b,label in [('A','Earlier'),('B','Proposed')]:
  s+='<figure><figcaption>'+label+'</figcaption>'+img(('final-' if b=='B' else '')+folder+'/'+b+name,label+' '+caption)+'</figure>'
 s+='</div></section>'
 if name=='cityselected' and folder=='map':
  s+='<section class="demo"><h2>After tapping Focus · Proposed only</h2><p>The card stays open while the camera moves in for a closer look at Manchester.</p>'+img('final-map/Bcityfocused','Manchester after tapping Focus')+'</section>'
s+='''<p>28 December 2026 · Isolated rc.4 prototypes, saved data with synthetic replay for underground and subsea cables. Snapshot at 15:50 UTC on 19 December. Rendered Chromium views with reduced motion. No physical accuracy or speed measurement.</p>
<script>let buttons=[...document.querySelectorAll("button")];buttons.forEach((b,i)=>b.onclick=()=>{document.body.dataset.view=i;buttons.forEach(c=>c.setAttribute('aria-pressed',c===b))});if(innerWidth<690)buttons[1].click()</script></html>'''
Path('/workspace/shared/Map-card-controls.html').write_text(s)
