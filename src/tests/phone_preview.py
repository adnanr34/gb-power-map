#!/usr/bin/env python3
"""A private copy of the site, for trying on a real phone, in src/tests/out/preview/. It adds a small readout: frames a second, the longest pause
and what filled it, and how far the picture was softened while moving (100% = never).
"Test speed" drags the map by itself for about 40 seconds, leaving out one thing at a time, and lists the frames a second for each: it shows what a phone spends its time on. Run build_audit.sh first. The published index.html never contains any of this."""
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
rep('SMOOTH.resume=', 'window.__soft=()=>SMOOTH.scale;window.__lab={SMOOTH,GLIDE,Q,state,scene,camera,controls,renderer};SMOOTH.resume=')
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
t = t[:i] + '''<div id="speedo" role="group" aria-label="Speed readout"><b id="spF">–</b> frames a second<br>Longest pause <b id="spP">–</b><br>While moving <b id="spM">–</b><br>Softened <b id="spS">0%</b> of the time<br><span id="spW"></span><button id="spR">Start again</button><button id="spT">Test speed</button><button id="spH">Hide</button></div>
<div id="spO" role="dialog" aria-label="Speed test results" hidden><b>Speed test</b><pre id="spL"></pre><button id="spC">Copy results</button><button id="spX">Close</button></div>
<style>#speedo{position:fixed;left:8px;top:42%;z-index:99999;background:rgba(12,22,30,.86);color:#fff;font:500 13px/1.5 system-ui,sans-serif;padding:8px 10px;border-radius:10px;font-variant-numeric:tabular-nums}
#spO{position:fixed;inset:auto 8px 8px;z-index:99999;background:#0c161e;color:#fff;font:500 14px/1.5 system-ui,sans-serif;padding:12px;border-radius:12px}#spO[hidden]{display:none}#spO pre{font:13px/1.6 ui-monospace,monospace;margin:6px 0;white-space:pre-wrap;user-select:text}
#speedo.shut{padding:0 6px 6px}#speedo.shut>:not(#spH){display:none}#speedo b{font-size:17px}#speedo button,#spO button{display:block;width:100%;min-height:40px;margin-top:6px;border:1px solid #8aa;border-radius:8px;background:#24414f;color:#fff;font:inherit}</style>
<script>{const $=i=>document.getElementById(i);let last=0,worst=0,was={},why='',n=0,t0=0,on=false;
let mv=[0,0,0],cp='';const zero=()=>{mv=[0,0,0];$('spS').textContent='0%';$('spM').textContent='–';worst=n=0;last=t0=performance.now()};
// counting starts once the map has opened, and time spent away from the page doesn't count
const tick=()=>{const t=performance.now();if(!on){if(!document.getElementById('loading')){on=true;setTimeout(zero,1500)}}else if(document.hidden)last=t;
 else{const d=t-last,P=window.__lab?__lab.camera.position.toArray().join():'';if(P!==cp){cp=P;if(d<400){mv[0]++;mv[1]+=d;if(__soft()<1)mv[2]+=d}}const g=window.__sp,p={shaders:g.shaders-was.shaders,uploads:g.uploads-was.uploads,code:g.code-was.code};if(d>worst){worst=d;p.waiting=Math.max(0,d-p.shaders-p.uploads-p.code);why=Object.entries(p).map(([k,v])=>k+' '+(v/1000).toFixed(2)).join('<br>')}last=t;n++;if(t-t0>1000){$('spF').textContent=Math.round(n*1000/(t-t0));$('spP').textContent=(worst/1000).toFixed(2)+' s';n=0;t0=t;if(mv[0]>9){$('spM').textContent=Math.round(mv[0]*1000/mv[1]);$('spS').textContent=Math.round(mv[2]/mv[1]*100)+'%'}$('spW').innerHTML=why}}was={...window.__sp};requestAnimationFrame(tick)};requestAnimationFrame(tick);
document.addEventListener('visibilitychange',()=>setTimeout(()=>{last=t0=performance.now();n=0},50));
$('spH').onclick=()=>{$('spH').textContent=$('speedo').classList.toggle('shut')?'Speed':'Hide'};
$('spX').onclick=()=>{$('spO').hidden=true};$('spC').onclick=()=>navigator.clipboard.writeText($('spL').textContent).then(()=>$('spC').textContent='Copied',()=>$('spC').textContent='Press and hold the text to copy it');
const raf=()=>new Promise(requestAnimationFrame);let busy=false;
$('spT').onclick=async()=>{if(busy)return;const w=window.__lab,W=$('welcome');if(!w)return;if(W&&!W.hidden){$('wlGo').click();await new Promise(r=>setTimeout(r,2500))}
 busy=true;$('speedo').style.display='none';$('spO').hidden=true;const css=document.createElement('style');document.head.append(css);const c=w.camera,t=w.controls,p0=c.position.clone(),t0=t.target.clone(),auto=w.Q.auto,tilt=w.state.tilt,sm=w.renderer.shadowMap,far=c.far,out=[];w.Q.auto=false;w.SMOOTH.scale=1;
 // the same drag each time, about the size of a finger's; one second to settle, then four measured
 const run=async(name,on=()=>{},off=()=>{},each=()=>{})=>{on();const T=performance.now();let last=0,n=0,ms=0,worst=0;for(;;){const now=await raf(),k=(performance.now()-T)/1000;if(k>5||document.hidden)break;const a=k*2.2,x=Math.sin(a)*22,z=Math.sin(a*1.7)*14;t.target.set(t0.x+x,t0.y,t0.z+z);c.position.set(p0.x+x,p0.y,p0.z+z);each();if(k>1){if(last){n++;ms+=now-last;worst=Math.max(worst,now-last)}last=now}}off();out.push(name.padEnd(22)+String(Math.round(n*1000/ms)||0).padStart(4)+' fps  '+Math.round(worst)+' ms');await raf()};
 try{await run('Always sharp');await run('Auto, as visitors get',()=>{w.Q.auto=true},()=>{w.Q.auto=false;w.SMOOTH.scale=1});const soft=v=>[()=>{Object.defineProperty(w.SMOOTH,'scale',{get:()=>v,set(){},configurable:true,enumerable:true})},()=>{Object.defineProperty(w.SMOOTH,'scale',{value:1,writable:true,configurable:true,enumerable:true})}];
  // sharp comes round between the others, because a phone slows down as it warms up
  await run('Always sharp',...soft(1));await run('Half the dots',...soft(.7));await run('Always sharp',...soft(1));await run('A quarter of the dots',...soft(.5));
  await run('Empty map',()=>{w.scene.visible=false},()=>{w.scene.visible=true;sm.needsUpdate=true});await run('Always sharp',...soft(1))}
 finally{css.remove();w.scene.visible=true;w.state.tilt=tilt;w.Q.auto=auto;Object.assign(w.GLIDE,{off:0,doubt:0,proven:0,probe:0,sharp:0});w.SMOOTH.keep=1;c.position.copy(p0);t.target.copy(t0);$('speedo').style.display='';busy=false}
 $('spL').textContent=out.join('\\n')+`\\nscreen ${screen.width}x${screen.height} at ${devicePixelRatio.toFixed(2)}, page ${innerWidth}x${innerHeight}, quality ${w.state.quality||'auto'} ${w.Q.lvl}`;$('spC').textContent='Copy results';$('spO').hidden=false;zero()};
$('spR').onclick=()=>{zero();$('spP').textContent='–';$('spW').textContent=''}}</script>
''' + t[i:]
open(out + '/index.html', 'w').write(t)
print('made', out)
