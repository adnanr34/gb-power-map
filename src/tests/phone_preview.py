#!/usr/bin/env python3
"""A private copy of the site, for trying on a real phone, in src/tests/out/preview/. It adds a small readout: frames a second, the longest pause,
and a switch between the two ways of timing shadows. Run build_audit.sh first. The published index.html never contains any of this."""
import os, shutil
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
rep('if(shadowDue())renderer.shadowMap.needsUpdate=true;', 'if(window.__byFrame?frame%(WX.mesh&&WX.mesh.visible?2:10)===0:shadowDue())renderer.shadowMap.needsUpdate=true;')
i = t.index('</title>') + 8
t = t[:i] + '<meta name="claude:search" content="A private test copy of a 3D map of Great Britain\'s electricity system, with a small readout of frames a second and the longest pause, for trying on a phone.">' + t[i:]
i = t.rindex('</body>')
t = t[:i] + '''<div id="speedo" role="group" aria-label="Speed readout"><b id="spF">–</b> frames a second<br>Longest pause <b id="spP">–</b><br><button id="spR">Start again</button><button id="spS">Shadows: new</button></div>
<style>#speedo{position:fixed;left:8px;top:42%;z-index:99999;background:rgba(12,22,30,.86);color:#fff;font:500 13px/1.5 system-ui,sans-serif;padding:8px 10px;border-radius:10px;font-variant-numeric:tabular-nums}
#speedo b{font-size:17px}#speedo button{display:block;width:100%;min-height:40px;margin-top:6px;border:1px solid #8aa;border-radius:8px;background:#24414f;color:#fff;font:inherit}</style>
<script>{const $=i=>document.getElementById(i);let last=0,worst=0,n=0,t0=0,on=false;
const zero=()=>{worst=n=0;last=t0=performance.now()};
// counting starts once the map has opened, and time spent away from the page doesn't count
const tick=()=>{const t=performance.now();if(!on){if(!document.getElementById('loading')){on=true;setTimeout(zero,1500)}}else if(document.hidden)last=t;
 else{worst=Math.max(worst,t-last);last=t;n++;if(t-t0>1000){$('spF').textContent=Math.round(n*1000/(t-t0));$('spP').textContent=(worst/1000).toFixed(2)+' s';n=0;t0=t}}requestAnimationFrame(tick)};requestAnimationFrame(tick);
document.addEventListener('visibilitychange',()=>setTimeout(()=>{last=t0=performance.now();n=0},50));
$('spR').onclick=()=>{zero();$('spP').textContent='–'};$('spS').onclick=()=>{window.__byFrame=!window.__byFrame;$('spS').textContent='Shadows: '+(window.__byFrame?'old':'new');zero()}}</script>
''' + t[i:]
open(out + '/index.html', 'w').write(t)
print('made', out)
