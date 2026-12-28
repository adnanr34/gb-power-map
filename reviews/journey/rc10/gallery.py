import json,base64,html
from pathlib import Path
notes=json.load(open('notes.json'))
def esc(s):return html.escape(s)
keys=sorted(p.stem for p in Path('tall').glob('*.jpg'))
assert len(keys)==len(list(Path('wide').glob('*.jpg')))
s="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your Power’s Journey · Creative review</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1190px;color:#143a38;background:#faf8ef;font:16px/1.48 system-ui;padding:20px 14px}
h1,h2{font:700 clamp(30px,5vw,52px)/1.07 Georgia;margin:9px 0}h2{font-size:26px}
small,figcaption{font-weight:bold;letter-spacing:.07em;text-transform:uppercase;font-size:12px}p{max-width:75ch;margin:10px 0}
nav{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:12px 0;border-block:1px solid #acc5ba;margin:16px 0}
button,select{font:600 15px system-ui;color:inherit;background:transparent;border:1px solid #61857e;min-height:44px;border-radius:24px;padding:7px 14px;max-width:100%}
select{flex:auto;background:white}button:not(:disabled),select{cursor:pointer}button:disabled{opacity:.5}
button[aria-pressed=true]{background:#143a38;color:white}button:focus-visible,select:focus-visible{outline:3px solid #d38122}
figure{margin:0;min-width:0}img{display:block;border-radius:14px;max-width:100%;height:auto;margin:7px auto 18px}article{display:grid;grid-template-columns:390fr 844fr;gap:15px}
aside{padding:12px 16px;background:#e5eee6;border-left:4px solid #147268;margin:16px 0;border-radius:4px}
footer,details{font-size:14px;margin:18px 0}summary{cursor:pointer}body[data-mode="0"] figure:last-child,body[data-mode="1"] figure:first-child,[hidden]{display:none}
body:not([data-mode="2"]) article{display:block}figcaption{text-align:center}
@media(max-width:760px){article{display:block}nav select{flex-basis:100%}button{font-size:14px;padding:6px 11px}}
</style>
<small>What Powers the UK? &nbsp; / &nbsp; rc.10 &nbsp; / &nbsp; Creative review</small>
<h1>Your Power’s Journey</h1>
<p>Follow one kettle from the kitchen to the grid and back. Each pair shows the same story step on a phone held two ways.</p>
<details><summary><b>Creative recommendation and review findings</b></summary>
<p><b>Start with the switch.</b> The first screen shows a kettle and asks for a town. Let the visitor switch it on immediately. As its light comes on, pull back to reveal other kitchens using the same grid. Keep a still version for reduced motion. Offer town choice just before heading home.</p>
<p><b>Keep the cause and effect.</b> In chapter 7 the gauge drops and recovers when help arrives. Apply this pattern to the mix. Let the changing colours explain how several sources contribute before showing a percentage.</p>
<p><b>Preserve trust.</b> The feed was blocked. The saved snapshot is dated 19 December 2026 at 15:50 UK. “Right now” still appears. The test clock was fixed at noon that day, so time comparisons here are illustrative. Separate saved, live, estimated and simulated figures.</p>
<p><b>Next creative test, subject to approval.</b> Compare switch-first and guess-first openings against these frames. Keep the final kettle, optional detail and a direct way back to the map. Review one uninterrupted run with motion on a physical phone after the performance review.</p>
</details><nav aria-label="Story step"><select aria-label="Choose a step">"""
for i,k in enumerate(keys):
 n=int(k[:2]);s+=f'<option value="{i}">{n}. {esc(notes[n-1][0])} · {int(k[-1])+1}</option>'
s+='''</select><button id="prev">← Back</button><button id="next">Next →</button><span id="count"></span></nav>
<div id="mode"><button>Portrait</button> <button>Landscape</button> <button>Both</button></div>'''
for i,k in enumerate(keys):
 n=int(k[:2]);title,point=notes[n-1]
 s+=f'<section hidden><aside><small>Chapter {n} / 10</small><h2>{esc(title)}</h2>{esc(point)}</aside><article>'
 for d,label in [('tall','Portrait · 390 × 844'),('wide','Landscape · 844 × 390')]:
  data=json.loads(Path(d,k+'.json').read_text())
  src=base64.b64encode(Path(d,k+'.jpg').read_bytes()).decode()
  s+=f'<figure><figcaption>{label}</figcaption><img alt="{esc(title)} · step {k[-1]} · {label}" src="data:image/jpeg;base64,{src}"><details><summary>Read screen text</summary>{esc(data["text"]).replace(chr(10),"<br>")}</details></figure>'
 s+='</article></section>'
s+='''<footer>Scripted mobile Chromium walkthrough · Low 3D · reduced motion · saved snapshot · example street · wind guess. Still frames show layout and wording. They cannot establish real-phone speed, movement quality or user preference.</footer>
<script>
const pick=document.querySelector('select'),all=[...document.querySelectorAll('section')],btn=[...document.querySelectorAll('#mode button')];
function show(i){i=Math.max(0,Math.min(i,all.length-1));pick.selectedIndex=i;all.forEach((s,j)=>s.hidden=j!==i);prev.disabled=i===0;next.disabled=i===all.length-1;count.textContent=(i+1)+' / '+all.length}
btn.forEach((b,j)=>b.onclick=()=>{document.body.dataset.mode=j;btn.forEach((c,k)=>c.setAttribute('aria-pressed',j===k))});btn[2].click();
pick.onchange=()=>show(pick.selectedIndex);prev.onclick=()=>show(pick.selectedIndex-1);next.onclick=()=>show(pick.selectedIndex+1);show(0)
</script></html>'''
Path('journey-review.html').write_text(s)
