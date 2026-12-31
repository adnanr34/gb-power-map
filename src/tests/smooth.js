// A smooth map on a phone. Run each by itself: node smooth.js work | same | glide
//   work    shapes drawn in a frame with clouds in the sky: the average, how uneven frames are, and close up
//   same [styles]     the savings can't be seen: shadows match a full redraw, and nothing in view is left out
//   glide   the picture softens only while the map moves too slowly, is sharp again when it stops, and stays sharp on High
const {chromium}=require('playwright');const fs=require('fs');const MODE=process.argv[2]||'work',DRAW=MODE==='same';
const COUNT=()=>{const g=window.__gl={d:0,t:0},P=WebGL2RenderingContext.prototype;for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=function(...a){g.d++;if(a[0]===4)g.t+=(n.startsWith('drawE')?a[1]:a[2])/3*(n.endsWith('Instanced')?a[a.length-1]:1)}};
const PART=process.argv[3],VIEWS=[['opening',-1,-6,150],['the Midlands',-3,-12,60],['low over the Humber',6,0,16,1.3],['Scotland',-10,-45,30]],STYLES=[['the Midlands at night',-3,-12,60,.95,'night'],['illustrated',-3,-12,60,.95,'day','cel'],['low-poly',-3,-12,60,.95,'day','low']];
let fails=0;const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)},errs=[];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const small=MODE!=='work',p=await(await b.newContext({viewport:small?{width:300,height:600}:{width:448,height:900},deviceScaleFactor:small?1:3,isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.hint','1')});if(!DRAW)await p.addInitScript(COUNT);
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','raw.githubusercontent.com','fonts.googleapis.com','fonts.gstatic.com'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/audit.html',{timeout:90000});for(let i=0;await p.evaluate(()=>!!document.getElementById('loading'));i++){if(errs.length||i>240)throw new Error('the page did not start: '+errs[0]);await p.waitForTimeout(500)}
 await p.evaluate(m=>{const q=document.getElementById('qMode');q.value=m==='glide'?'auto':'high';q.dispatchEvent(new Event('change'));document.getElementById('wlGo').click();__W().setTod('day');
  window.at=(x,z,d,pol=.95)=>{const w=__W(),t=w.controls;t.target.set(x,0,z);w.camera.position.set(x,d*Math.cos(pol),z+d*Math.sin(pol));t.update()};window.z=ms=>new Promise(r=>setTimeout(r,ms))},MODE);await p.waitForTimeout(5000);
 if(MODE==='work'){
  const run=()=>p.evaluate(()=>new Promise(ok=>{const a=[];let n=0,l=__gl.t,d=__gl.d,D=0;requestAnimationFrame(function f(){a.push(__gl.t-l);D+=__gl.d-d;l=__gl.t;d=__gl.d;if(++n<90)requestAnimationFrame(f);else{a.shift();const s=[...a].sort((x,y)=>x-y);ok({mean:a.reduce((x,y)=>x+y)/a.length/1e3,calls:Math.round(D/90),mid:s[45]/1e3,heavy:s[84]/1e3,low:s[8]/1e3})}})}));const k=r=>JSON.stringify(Object.fromEntries(Object.entries(r).map(([a,b])=>[a,Math.round(b)])));
  await p.evaluate(()=>at(-1,-6,150));await p.waitForTimeout(9000);const o=await run();
  ok('opening view, clouds out: under 1,900 thousand triangles a frame, shadows included',o.mean<1900&&o.mean>500,k(o));ok('frames are even: a heavy one is at most 1.25 times a light one',o.heavy<o.low*1.25,(o.heavy/o.low).toFixed(2));
  await p.evaluate(()=>{const s=__W().SITES.find(s=>s.name.includes('Spalding'));at(s.x,s.z,14)});
  // stations build one by one after a zoom: judge the steady view once they've all arrived
  await p.evaluate(async()=>{const S=__W().SMOOTH;let h,same=0;for(let i=0;i<40&&same<5;i++){await z(1000);same=S.hash===h?same+1:0;h=S.hash}});const c=await run();ok('close to a station: under 1,600 thousand',c.mean<1600&&c.mean>300,k(c));ok('close up, frames are even too',c.heavy<c.low*1.25,(c.heavy/c.low).toFixed(2))}
 if(MODE==='same'){
  for(const[n,...v]of(PART==='styles'?STYLES:VIEWS)){
   const r=await p.evaluate(async v=>{at(...v.slice(0,4));if(v[4])__W().setTod(v[4]);if(v[5]){const q=document.getElementById('styleMode');q.value=v[5];q.dispatchEvent(new Event('change'))}await z(5000);const w=__W(),R=w.renderer,g=R.getContext(),S=w.SMOOTH;
    // hold every moving thing still, then draw the same moment with the savings on and off
    R.setAnimationLoop(null);await z(100);const X=S.target,read=(rt,W,H)=>{const a=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,a);return a};
    const shot=on=>{S.on=on;R.shadowMap.needsUpdate=true;S.pick();R.setRenderTarget(X);R.render(w.scene,w.camera);S.whole();R.setRenderTarget(null);const m=w.sun.shadow.map;return[read(m,m.width,m.height),read(X,X.width,X.height)]};
    const T0=performance.now(),clock=performance.now;performance.now=()=>T0;// the low-poly sea ripples by the clock
    const plain=shot(false),save=shot(true),again=shot(true),diff=(a,b,t)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>t||Math.abs(a[i+1]-b[i+1])>t||Math.abs(a[i+2]-b[i+2])>t||Math.abs(a[i+3]-b[i+3])>t)n++;return n};
    const far=(a,b)=>{let n=0;const d=(m,i)=>m[i]/255/16777216+m[i+1]/255/65536+m[i+2]/255/256+m[i+3]/255;const W=w.sun.shadow.map.width,[x0,y0,x1,y1]=S.used(w.sun.shadow,W);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4;if(Math.abs(d(a,i)-d(b,i))>1e-4)n++}return n};let ink=0;for(let i=0;i<plain[0].length;i+=4)if(plain[0][i+3]<250||plain[0][i]<250)ink++;
    const o={shadow:far(plain[0],save[0]),shadow2:far(plain[0],again[0]),picture:diff(plain[1],save[1],2),dots:plain[1].length/4,ink,saved:S.saved()};performance.now=clock;S.on=true;S.resume();return o},v);
   ok(n+': shadows match a full redraw',r.ink>1000&&!r.shadow&&!r.shadow2,JSON.stringify(r));ok(n+': the picture is the same',r.picture<=r.dots*2e-4&&(n==='opening'||r.saved>300),r.picture+' of '+r.dots+' dots differ, '+r.saved+'k triangles skipped')}}
 if(PART==='styles')for(const st of['mini','cel','low']){// the page's own frames, one after another: blades keep turning, so a kept shadow that isn't put back leaves smears
  const r=await p.evaluate(async st=>{const q=document.getElementById('styleMode');q.value=st;q.dispatchEvent(new Event('change'));__W().setTod('day');at(-3,-12,40);await z(4000);const w=__W(),R=w.renderer,S=w.SMOOTH,g=R.getContext();while(g.getError());const n=S.tick;await z(2500);const err=g.getError(),ticks=S.tick-n;
   R.setAnimationLoop(null);await z(100);const read=()=>{const m=w.sun.shadow.map,a=new Uint8Array(m.width*m.height*4);R.readRenderTargetPixels(m,0,0,m.width,m.height,a);return a};
   const T0=performance.now(),clock=performance.now;performance.now=()=>T0;S.frame();R.shadowMap.needsUpdate=true;S.frame();const kept=read(),W=w.sun.shadow.map.width,[x0,y0,x1,y1]=S.used(w.sun.shadow,W);S.on=false;R.shadowMap.needsUpdate=true;S.frame();const full=read();S.on=true;performance.now=clock;S.resume();
   let bad=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4;if(Math.abs(kept[i+3]-full[i+3])>1)bad++}return{err,ticks,bad}},st);
  ok('no smeared shadows while running, '+st,!r.err&&r.ticks>2&&r.bad<20,JSON.stringify(r))}
 if(PART==='styles'){// phones take a page's graphics away when it sits in the background, saved shadows included
  const r=await p.evaluate(async()=>{const w=__W(),R=w.renderer,S=w.SMOOTH,g=R.getContext(),x=g.getExtension('WEBGL_lose_context');at(-3,-12,60);await z(1500);const o=new THREE.Mesh(new THREE.SphereGeometry(5),new THREE.MeshNormalMaterial());o.position.copy(w.controls.target);w.scene.add(o);
   // a frame drawn before the page has been told, with a new shader to build: it must not stop the map for good
   x.loseContext();let threw='';try{S.loop(performance.now())}catch(e){threw=e.message}w.scene.remove(o);await z(500);x.restoreContext();await z(4000);while(g.getError());const back=S.tick;await z(1500);
   return{threw,going:S.tick>back,kept:!!S.base&&g.isFramebuffer(R.properties.get(S.base).__webglFramebuffer||null),error:g.getError()}});ok('shadows come back after the phone took the graphics away',!r.threw&&r.going&&r.kept&&!r.error,JSON.stringify(r))}
 if(MODE==='glide'){// made-up frame times, so that the speed of the computer running this doesn't matter: cost(sharpness) is how long a frame takes
  await p.evaluate(()=>{const w=__W(),S=w.SMOOTH;w.renderer.setAnimationLoop(null);let t=1e6,k=0;window.go=(n,move,cost)=>{const s=[];for(let i=0;i<n;i++){t+=cost(S.scale);if(move){k++;w.controls.target.set(k%50,0,0);w.camera.position.set(k%50,90,90);w.camera.updateMatrixWorld()}S.glide(t);s.push(S.scale)}return{min:Math.min(...s),end:S.scale}}});
  const g=f=>p.evaluate(f),j=JSON.stringify;let r=await g(()=>go(200,1,()=>16.7));ok('a phone that keeps up stays sharp while moving',r.min===1,j(r));await g(()=>go(30,0,()=>16.7));
  r=await g(()=>go(200,1,s=>10+16*s*s));ok('a slower phone softens the picture just enough',r.end<1&&r.end>=.7,j(r));r=await g(()=>go(30,0,()=>16.7));ok('sharp again once the map stops',r.end===1);
  r=await g(()=>go(3,1,s=>10+16*s*s));ok('the next move starts where the last one left off',r.end<1,j(r));await g(()=>go(30,0,()=>16.7));
  r=await g(()=>{let e;for(let i=0;i<6;i++){go(100,1,()=>16.7);go(30,0,()=>16.7)}e=go(100,1,()=>16.7);go(30,0,()=>16.7);return e});ok('and works its way back to sharp when the phone keeps up',r.min===1,j(r));
  r=await g(()=>{__W().Q.auto=false;const e=go(200,1,s=>10+16*s*s);__W().Q.auto=true;return e});ok('High stays sharp throughout',r.min===1,j(r));await g(()=>go(30,0,()=>16.7));
  r=await g(()=>{let i=0;const e=go(300,1,s=>i++<10?22:14+16*s*s);go(30,0,()=>16.7);return e});ok('zooming into a busier place still counts as a gain from softening',r.end===.7,j(r));
  r=await g(()=>{for(let i=0;i<14;i++){go(60,1,()=>16.7);go(30,0,()=>16.7)}let sharp=0;const f=s=>s<1?21:sharp++<34?21.6:28,e=go(300,1,f);go(30,0,()=>16.7);const n=go(300,1,f);go(30,0,()=>16.7);return{first:e.end,next:n.end}});ok('one comparison spoiled by a change in the phone’s own speed doesn’t switch softening off',r.first===.7&&r.next===.7,j(r));
  r=await g(()=>{for(let i=0;i<12;i++){go(150,1,()=>40);go(30,0,()=>16.7)}return go(100,1,()=>40)});ok('where softening gains nothing any more (battery saver, say), it stays sharp',r.min===1,j(r))}
 console.log('errors',JSON.stringify(errs),'failures',fails);await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.log('stopped',e.message.slice(0,400));process.exit(1)});
