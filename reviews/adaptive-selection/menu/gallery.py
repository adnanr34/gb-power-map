from pathlib import Path
import base64
html="""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>One list per pin</title><style>body{background:#fcf8ed;color:#143b38;margin:5vw auto;max-width:1000px;padding:0 4vw;font:17px/1.5 system-ui}h1{font:700 clamp(32px,6vw,60px)/1.05 Georgia}section{border-top:1px solid #bac4bc;margin:2em 0}div{display:flex;gap:18px;flex-wrap:wrap}figure{margin:0;flex:1 1 316px}figcaption,small{font-weight:700;font-size:14px;padding:8px 0}img{display:block;border-radius:12px;max-width:100%;height:auto}p{max-width:70ch}</style><small>WHAT POWERS THE UK? &nbsp; / &nbsp; ADAPTIVE SELECTION</small><h1>One list per pin</h1><p>Isolated mobile prototype, 27 December 2026. Both versions use the same saved data and camera. These are rendered browser checks.</p>"""
for title,desc,files in [
('Hartlepool · landscape','A six-place pin used to open eleven choices by touch. The list now matches the six keyboard choices.',['touch/A844touch','touch/B844touch']),
('Reaching the last place','One swipe reveals Lynemouth. The second image shows its information card.',['touch/B844swipe','touch/B844choice5']),
('Staythorpe · 320 × 568','All six names fit in portrait. The last two choices are now in view immediately.',['touch/A320touch','touch/B320touch']),
('Drax · 3D at 390 × 844','The final place now appears alongside the first five.',['map/A390touch','map/B390touch']),
('West Burton · 448 × 803','A single list replaces the second page.',['touch/A448touch','touch/B448touch'])]:
 html+=f'<section><h2>{title}</h2><p>{desc}</p><div>'
 for label,f in zip(['Before','Refined'] if '/A' in files[0] else ['After a swipe','Selected'],files):
  html+=f'<figure><figcaption>{label}</figcaption><img alt="{title} — {label}" src="data:image/jpeg;base64,'+base64.b64encode(Path(f+'.jpg').read_bytes()).decode()+'"></figure>'
 html+='</div></section>'
Path('/workspace/shared/Menu-comparison.html').write_text(html+'</html>')
