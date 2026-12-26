// layout: panels open beneath their buttons (at the right-hand side from 1000 px wide), clear of the bar, the top card folds after the first visit, the bar's three groups don't overlap, the hint sits above the bar.
// 3D drawing is skipped (it's very slow without a graphics card); clicks and layout are real. Usage: node layout.js [width height]...
const {chromium}=require('playwright');const fs=require('fs');const N=__dirname+'/node_modules/three/';
const sizes=process.argv.length>3?[[+process.argv[2],+process.argv[3]]]:[[1920,1080],[1280,800],[1100,700],[800,700],[844,390],[390,844],[320,640]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
const run=async([W,H])=>{const p=await (await b.newContext({viewport:{width:W,height:H},reducedMotion:'reduce'})).newPage();const fail=[];p.on('pageerror',e=>fail.push(e.message));
 await p.addInitScript(()=>{if(location.protocol==='about:')return;localStorage.setItem('gbmap.liteAsked','1');for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[k]=()=>{}});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(N+'build/three.min.js'),contentType:'text/javascript'}));
 await p.route('**/OrbitControls.js',r=>r.fulfill({body:fs.readFileSync(N+'examples/js/controls/OrbitControls.js'),contentType:'text/javascript'}));
 const go=async(h='')=>{await p.goto('about:blank');await p.goto('http://127.0.0.1:8765/audit.html'+h,{timeout:120000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:150000})};
 const ok=(c,m)=>{if(!c)fail.push(m)},ev=(f,a)=>p.evaluate(f,a),wait=t=>p.waitForTimeout(t);
 await go();const big=W>700&&H>500;ok(await ev(()=>__W().state.ui.hud)===big,'first visit: card open only on big screens');
 ok(await ev(()=>{const f=document.querySelector('.wlfine').getBoundingClientRect(),m=document.getElementById('wlMenu').getBoundingClientRect();return m.bottom<=f.top+1||m.right<=f.left}),'menu overlaps the small print');
 await ev(()=>document.getElementById('wlGo').click());await wait(300);
 // six figures (the carbon one is added here as a sample when the carbon service has no data)
 ok(await ev(()=>{const s=document.getElementById('stats');if(s.children.length<6)s.insertAdjacentHTML('beforeend','<div><b>123 g</b>CO₂ per kWh</div>');const r=i=>document.getElementById(i).getBoundingClientRect(),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,S=r('stats'),M=r('mixTap'),A=r('actions'),k=[...s.children].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
  return!hit(S,M)&&!hit(M,A)&&!hit(S,A)&&!k.some((a,i)=>k.some((b,j)=>i<j&&hit(a,b)))&&k.every(c=>c.right<=A.left+1||c.bottom<=A.top||c.top>=A.bottom)&&r('bar').right<=innerWidth}),'bar groups overlap');
 for(const [btn,id] of [['skyBtn','sky'],['hmWind','wpanel'],['layersBtn','layers'],['hmSet','settings'],['hmHelp','help'],['hmAbout','about']]){await ev(b=>{if(b.startsWith('hm'))document.getElementById('menuBtn').click();document.getElementById(b).click()},btn);await wait(120);
  const r=await ev(([b,id])=>{const q=document.getElementById(id).getBoundingClientRect(),h=document.getElementById('hud').getBoundingClientRect(),B=document.getElementById(b.startsWith('hm')?'menuBtn':b).getBoundingClientRect(),bar=document.getElementById('bar').getBoundingClientRect();return{gap:q.top-h.bottom,under:innerWidth>=1000?Math.abs(innerWidth-q.right-20)<=2:q.left<B.right&&q.right>B.left,fits:q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight+1,clear:q.bottom<=bar.top||getComputedStyle(document.getElementById('bar')).visibility==='hidden',tip:!document.getElementById('hint').offsetHeight}},[btn,id]);
  ok(r.fits&&r.tip&&(W<=700||(r.gap>=4&&r.gap<=12&&r.under&&r.clear)),id+' '+JSON.stringify(r));await ev(id=>document.querySelector(`[data-close=${id}]`).click(),id)}
 if(big){await go();ok(await ev(()=>!__W().state.ui.hud),'later visit: folded');await ev(()=>{document.getElementById('wlGo').click();document.getElementById('hudMin').click()});await go();ok(await ev(()=>__W().state.ui.hud),'choice remembered')}
 await ev(()=>localStorage.removeItem('gbmap.hint'));await go('#v=2.3,7.5,83.8,0,40&sc=calm&w=7&d=44');await wait(400);
 ok(await ev(()=>{const h=document.getElementById('hint').getBoundingClientRect(),b=document.getElementById('bar').getBoundingClientRect();return h.height>0&&h.left<=12&&h.bottom<b.top}),'hint above the bar on the left');
 ok(await ev(()=>{const w=document.getElementById('hudWhat');return __W().state.ui.hud?!document.getElementById('whatif').hidden:!w.hidden&&/Still winter evening/.test(w.textContent)}),'scenario always named');
 console.log(W+'x'+H,fail.length?'FAIL '+fail.join(' | '):'ok');bad+=fail.length;await p.context().close()};
for(let i=0;i<sizes.length;i+=4)await Promise.all(sizes.slice(i,i+4).map(run));await b.close();process.exit(bad?1:0)})();
