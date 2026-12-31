// What one frame draws in every state a visitor can put the map in, against the phone budget in ROADMAP.md: node frames.js [side] [looks|use|all]
// `zoom.js budget` samples frames by the clock, so on a slow computer its "ordinary" frame can include the moving shadows. Here each part is counted by itself:
// the picture, the shadows of moving things (clouds, blades), and all the shadows. `most` is the dearest frame possible: the picture with every shadow redrawn.
// `looks`: styles, night, weather. `use`: selecting, close up, replay, turning the phone, and the dearest frame while a model changes over. Nothing is timed.
const {chromium}=require('playwright');const fs=require('fs');const A=process.argv.slice(2),SIDE=A.includes('side'),want=k=>!A.some(a=>['looks','use','all'].includes(a))||A.includes(k),OPEN=[1800,3500,420,720],NEAR=[2200,4500,420,720];
const P=[448,900],L=[900,448],SZ=SIDE?L:P;
const COUNT=()=>{const g=window.__gl={d:0,t:0},Q=WebGL2RenderingContext.prototype;for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])Q[n]=function(...a){g.d++;if(a[0]===4)g.t+=(n.startsWith('drawE')?a[1]:a[2])/3*(n.endsWith('Instanced')?a[a.length-1]:1)};Q.blitFramebuffer=()=>{}};
let bad=0,overs=0;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errs=[];
 const p=await(await b.newContext({viewport:{width:SZ[0],height:SZ[1]},deviceScaleFactor:1,isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.hint','1')});await p.addInitScript(COUNT);
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','fonts.googleapis.com','fonts.gstatic.com'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>r.fulfill({body:fs.readFileSync(__dirname+'/fixtures/six-sources.json'),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}));
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/audit.html',{timeout:90000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 await p.evaluate(()=>{const q=document.getElementById('qMode');q.value='high';q.dispatchEvent(new Event('change'));document.getElementById('wlGo').click();
  const w=__W(),S=w.renderer.shadowMap,f=S.render,g=__gl;g.st=g.sd=0;S.render=(...a)=>{const t=g.t,d=g.d;f(...a);g.st+=g.t-t;g.sd+=g.d-d};
  const raf=()=>new Promise(requestAnimationFrame);
  // one frame at a time: what it drew, and how much of that was shadows
  const one=async()=>{const s=[g.t,g.d,g.st,g.sd];await raf();const t=g.st-s[2],d=g.sd-s[3];return[g.t-s[0]-t,g.d-s[1]-d,t,d].map((v,i)=>i%2?v:Math.round(v/1e3))};
  window.frames=async()=>{const F=[];for(let i=0;i<24;i++)F.push(await one());const mov=F.filter(x=>x[3]).sort((a,b)=>b[2]-a[2])[0]||[0,0,0,0];w.SMOOTH.sun='';S.needsUpdate=true;let full=[0,0,0,0];for(let i=0;i<4;i++){const x=await one();if(x[2]>full[2])full=x}w.SMOOTH.sun='';S.needsUpdate=true;await raf();
   const pic=F.reduce((m,x)=>[Math.max(m[0],x[0]),Math.max(m[1],x[1])],[0,0]);return{pic,mov:[mov[2],mov[3]],full:[full[2],full[3]]}};
  const near=(n,o)=>{const s=w.SITES.find(s=>s.name===n)||w.SITES.find(s=>s.name.includes(n))||w.PLAZAS.find(q=>q.name===n);return{x:s.group?s.group.position.x:s.x,y:s.group?s.group.position.y:s.y||0,z:s.group?s.group.position.z:s.z,s}};
  // a zoom in or out over about 90 frames, keeping the dearest frame seen on the way
  window.fly=async(n,k=1)=>{const c=w.camera,t=w.controls;t.minDistance=.5;const a=near(n),f0=c.position.clone(),t0=t.target.clone(),t1=t0.clone().set(a.x,a.y,a.z),f1=t1.clone().add({x:1.6*k,y:2.6*k,z:3.6*k});let m=[0,0,0,0],top=[0,0];const keep=x=>{m=m.map((v,j)=>Math.max(v,x[j]));top=[Math.max(top[0],x[0]+x[2]),Math.max(top[1],x[1]+x[3])]};for(let i=1;i<=90;i++){const e=i/90,q=1-Math.pow(1-e,3);t.target.copy(t0).lerp(t1,q);c.position.copy(f0).lerp(f1,q);t.update();keep(await one())}for(let i=0;i<40;i++)keep(await one());return{top,pic:[m[0],m[1]],mov:[m[2],m[3]],full:[m[2],m[3]]}};
  window.home=()=>{w.camera.position.copy(H0);w.controls.target.copy(H1);w.controls.update()};
  window.radio=(box,k)=>document.querySelector(`#${box} [data-k="${k}"]`).click();window.near=near;
  window.memory=()=>{const seen=new Set();let g=0;w.scene.traverse(o=>{const G=o.geometry;if(!G||seen.has(G))return;seen.add(G);for(const a of new Set(Object.values(G.attributes).map(a=>a.array||a.data.array)))g+=a.byteLength;if(G.index)g+=G.index.array.byteLength});return Math.round(g/1e6)}});
 await p.waitForTimeout(3000);await p.evaluate(()=>{window.H0=__W().camera.position.clone();window.H1=__W().controls.target.clone()});
 // over the budget since before this test existed, and not yet solved: the opening view once most stations have been built, and the start of a flight in from there sideways. Always printed as OVER.
 // HEAVY is what v1.0.0 draws (rounded up), and anything heavier than that fails
 const HEAVY={side:[1970,3710,415,755],up:[1860,3580,400,715]},HEAVY_IN={side:[2240,4260,415,755],up:NEAR};let side=SIDE;
 const say=(n,r,B,known)=>{const most=r.top||[r.pic[0]+r.full[0],r.pic[1]+r.full[1]],ok=r.pic[0]<=B[0]&&most[0]<=B[1]&&r.pic[1]<=B[2]&&most[1]<=B[3]&&r.pic[0]>100;const over=!ok&&known&&[r.pic[0],most[0],r.pic[1],most[1]].every((v,i)=>v<=(known===true?HEAVY:known)[side?'side':'up'][i]);if(over)overs++;else if(!ok)bad++;console.log(ok?'ok  ':over?'OVER':'FAIL',n.padEnd(34),`picture ${r.pic[0]}k in ${r.pic[1]}, moving shadows ${r.mov[0]}k, most ${most[0]}k in ${most[1]}`,'limit '+B.join('/'))};
 const see=async(n,B,ms=2300,known)=>{await p.waitForTimeout(ms);say(n,await p.evaluate(()=>frames()),B,known)};
 console.log(SZ.join('x'));await see('opening',OPEN);
 if(want('looks')){for(const k of['night','dusk']){await p.evaluate(k=>radio('todSeg',k),k);await see('opening, '+k,OPEN)}await p.evaluate(()=>radio('todSeg','day'));
  for(const k of['off','cloudy','overcast','windy','rain','storm','snow','fog']){await p.evaluate(k=>radio('wxGrid',k),k);await see('opening, '+k,OPEN)}
  for(const s of['cel','low','mini']){const on=await p.evaluate(s=>{const e=document.getElementById('styleMode');e.value=s;e.dispatchEvent(new Event('change'));return __W().state.style},s);if(on!==s){bad++;console.log('FAIL the style did not change to',s)}for(const k of['storm','live']){await p.evaluate(k=>radio('wxGrid',k),k);await see(`opening, ${s}, ${k}`,OPEN,3000)}}}
 if(want('use')){const sel=n=>p.evaluate(n=>{const w=__W();w.select(n?n==='line'?{line:w.lnTop()}:{site:near(n).s}:null)},n);
  for(const n of['Drax','Hornsea','line']){await sel(n);await p.evaluate(()=>home());await see(`opening, ${n} selected`,OPEN,2600)}await sel(null);
  for(const n of['Staythorpe','Drax','Hornsea','London']){const r=await p.evaluate(n=>fly(n),n);say(`the way in to ${n}, dearest frame`,r,NEAR,HEAVY_IN);await see('close to '+n,NEAR);if(n!=='London'){await sel(n);await p.evaluate(n=>fly(n),n);await see(`close to ${n}, selected`,NEAR);await sel(null)}await p.evaluate(()=>home())}
  await see('opening again, after those visits',OPEN,2300,true);
  const o=SIDE?P:L;await p.setViewportSize({width:o[0],height:o[1]});side=!SIDE;await see('turned round, same place',OPEN,2300,true);await p.setViewportSize({width:SZ[0],height:SZ[1]});side=SIDE;await see('and turned back',OPEN,2300,true);
  await p.evaluate(()=>{const w=__W();w.rpOpen(true)});await p.waitForFunction(()=>__W().HIST.H,null,{timeout:20000}).catch(()=>{});const play=await p.evaluate(()=>{const b=document.getElementById('rpPlay');if(b)b.click();return!!b});await see('the replay playing',OPEN,1500,true);if(!play){bad++;console.log('FAIL the replay did not start')}}
 if(want('all')){await p.evaluate(async()=>{const w=__W(),wait=ms=>new Promise(r=>setTimeout(r,ms));for(const n in w.LMC)w.lmCity(n);w.heroLoad();for(let i=0;i<400&&(w.HEROS.state!=='detailed'||Object.values(w.LMC).some(c=>c.state==='loading'));i++)await wait(150);home()});for(const k of['day','night']){await p.evaluate(k=>radio('todSeg',k),k);await see('opening, every model loaded, '+k,OPEN,4000,true)}/* lights at night once added 48 steps */}
 const mb=await p.evaluate(()=>memory());console.log(mb<=115?'ok  ':'FAIL','models so far '+mb+' MB');if(mb>115)bad++;
 console.log('errors',JSON.stringify(errs),'over budget',overs,'failures',bad);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
