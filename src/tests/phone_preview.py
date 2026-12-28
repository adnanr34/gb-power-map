#!/usr/bin/env python3
"""A private copy of the site, for trying on a real phone, in src/tests/out/preview/. It adds a small readout: frames a second, the longest pause
and what filled it, and how far the picture was softened while moving (100% = never). Run build_audit.sh first. The published index.html never contains any of this."""
import os, shutil, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
out = 'src/tests/out/preview'
shutil.rmtree(out, ignore_errors=True)
os.makedirs(out + '/lm')
for f in ('terrain_c.webp', 'terrain_c.jpg', 'terrain_n.jpg', 'thumb.jpg', 'lm/london.bin', 'lm/glasgow.bin', 'lm/stations.bin'):
    shutil.copy(f, out + '/' + f)
t = open('index.html').read()
def rep(a, b):
    global t
    assert t.count(a) == 1, (a, t.count(a))
    t = t.replace(a, b)
# a private page can't reach other sites, so it carries a copy of the latest saved figures; without them the 24-hour replay is empty
saved = "https://raw.githubusercontent.com/adnanr34/gb-power-map/data/live.json"
open(out + '/live.json', 'wb').write(urllib.request.urlopen(saved, timeout=30).read())
rep("SAVED_URL='" + saved + "'", "SAVED_URL='live.json'")
rep('SMOOTH.resume=', 'window.__soft=()=>SMOOTH.scale;SMOOTH.resume=')
# counts the time each frame spends making shaders, sending models and pictures, and in the page's own code
i = t.index('<script')
t = t[:i] + '''<script>{const G=window.__sp={shaders:0,uploads:0,code:0},P=WebGL2RenderingContext.prototype;
const w=(k,L)=>L.forEach(n=>{const o=P[n];P[n]=function(...a){const t=performance.now(),r=o.apply(this,a);G[k]+=performance.now()-t;return r}});
w('shaders',['compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getShaderInfoLog','getShaderParameter','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation']);
w('uploads',['bufferData','bufferSubData','texImage2D','texSubImage2D','generateMipmap']);
const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>R(t=>{const a=performance.now(),x=G.shaders+G.uploads;try{f(t)}finally{G.code+=performance.now()-a-(G.shaders+G.uploads-x)}})}</script>
''' + t[i:]
i = t.index('</title>') + 8
t = t[:i] + '<meta name="claude:search" content="A private test copy of a 3D map of Great Britain\'s electricity system, with a small readout of frames a second and the longest pause, for trying on a phone.">' + t[i:]
i = t.rindex('</body>')
t = t[:i] + '''<div id="speedo" role="group" aria-label="Speed readout"><b id="spF">–</b> frames a second<br>Longest pause <b id="spP">–</b><br>Softest picture <b id="spS">100%</b><br><span id="spW"></span><button id="spR">Start again</button></div>
<style>#speedo{position:fixed;left:8px;top:42%;z-index:99999;background:rgba(12,22,30,.86);color:#fff;font:500 13px/1.5 system-ui,sans-serif;padding:8px 10px;border-radius:10px;font-variant-numeric:tabular-nums}
#speedo b{font-size:17px}#speedo button{display:block;width:100%;min-height:40px;margin-top:6px;border:1px solid #8aa;border-radius:8px;background:#24414f;color:#fff;font:inherit}</style>
<script>{const $=i=>document.getElementById(i);let last=0,worst=0,was={},why='',n=0,t0=0,on=false;
let soft=1;const zero=()=>{soft=1;$('spS').textContent='100%';worst=n=0;last=t0=performance.now()};
// counting starts once the map has opened, and time spent away from the page doesn't count
const tick=()=>{const t=performance.now();if(!on){if(!document.getElementById('loading')){on=true;setTimeout(zero,1500)}}else if(document.hidden)last=t;
 else{if(__soft()<soft){soft=__soft();$('spS').textContent=Math.round(soft*100)+'%'}const d=t-last,g=window.__sp,p={shaders:g.shaders-was.shaders,uploads:g.uploads-was.uploads,code:g.code-was.code};if(d>worst){worst=d;p.waiting=Math.max(0,d-p.shaders-p.uploads-p.code);why=Object.entries(p).map(([k,v])=>k+' '+(v/1000).toFixed(2)).join('<br>')}last=t;n++;if(t-t0>1000){$('spF').textContent=Math.round(n*1000/(t-t0));$('spP').textContent=(worst/1000).toFixed(2)+' s';n=0;t0=t;$('spW').innerHTML=why}}was={...window.__sp};requestAnimationFrame(tick)};requestAnimationFrame(tick);
document.addEventListener('visibilitychange',()=>setTimeout(()=>{last=t0=performance.now();n=0},50));
$('spR').onclick=()=>{zero();$('spP').textContent='–';$('spW').textContent=''}}</script>
''' + t[i:]
open(out + '/index.html', 'w').write(t)
print('made', out)
