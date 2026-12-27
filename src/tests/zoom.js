// Phones first: zooming in for the first time must not stop the map, and the phone speed budget in ROADMAP.md must hold.
//   node zoom.js pause [4]   the longest pause while zooming in to stations and London for the first time (4 = processor slowed four times)
//   node zoom.js budget      triangles, draw calls, model memory and download at phone size
//   node zoom.js swap        no station flashes, vanishes or stands empty while its detailed model takes over
// The drawing itself is left out: here it's done by software and would drown everything else. Building models, sending them to the graphics chip and
// making shaders all still happen. Run it by itself: anything else running at the same time lengthens the pauses. Each place's best of three runs counts.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),zlib=require('zlib');const MODE=process.argv[2]||'pause',SLOW=+process.argv[3]||1,LIMIT=SLOW>1?250:100;
// ROADMAP.md: [thousand triangles, with shadows, draw calls, with shadows], MB of models, KB to download
const BUDGET={opening:[1800,3500,420,720],station:[2200,4500,420,720],models:115,download:1500};
const COUNT=()=>{const g=window.__gl={d:0,t:0},P=WebGL2RenderingContext.prototype;for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=function(...a){g.d++;if(a[0]===4)g.t+=(n.startsWith('drawE')?a[1]:a[2])/3*(n.endsWith('Instanced')?a[a.length-1]:1)}};
let fails=0;const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)},errs=[];
async function open(b){const p=await(await b.newContext({viewport:{width:448,height:900},deviceScaleFactor:3,isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.hint','1')});await p.addInitScript(COUNT);
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','raw.githubusercontent.com','fonts.googleapis.com','fonts.gstatic.com'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.goto('http://127.0.0.1:8765/audit.html',{timeout:90000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000,polling:50});
 // High quality throughout: here "Auto" would lower it, because of the software drawing
 await p.evaluate(()=>{const q=document.getElementById('qMode');q.value='high';q.dispatchEvent(new Event('change'));document.getElementById('wlGo').click();
  // a smooth 2.5-second zoom from wherever the map is, watched for `more` seconds after it arrives; `each` looks at every frame
  window.zoomTo=(name,more,each)=>new Promise(res=>{const w=__W(),s=w.SITES.find(s=>s.name===name)||w.PLAZAS.find(q=>q.name===name)||w.CITIES.find(c=>c.name===name||c[0]===name),c=w.camera,t=w.controls,at=s.group?s.group.position:{x:s.x,y:s.y||0,z:s.z};
   const f0=c.position.clone(),t0=t.target.clone(),t1=t0.clone().set(at.x,at.y,at.z),f1=t1.clone().add({x:1.6,y:2.6,z:3.6}),T0=performance.now(),r0=f0.distanceTo(t0),r1=f1.distanceTo(t1);let last=T0,worst=0;t.minDistance=.5;
   const f=()=>{const n=performance.now();worst=Math.max(worst,n-last);last=n;const k=Math.min(1,(n-T0)/2500),e=k*k*(3-2*k),q=(r0*Math.pow(r1/r0,e)-r0)/(r1-r0);t.target.copy(t0).lerp(t1,q);c.position.copy(f0).lerp(f1,q);t.update();if(each)each(s);
    n-T0<2500+more*1e3?requestAnimationFrame(f):res(Math.round(worst))};requestAnimationFrame(f)});
  window.wide=()=>{const w=__W(),t=w.controls;t.target.set(-1,0,-6);w.camera.position.set(-1,130,90);t.update()}});
 await p.waitForTimeout(2500);return p}
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 if(MODE==='pause'){const best={},all={};
  for(let n=0;n<3;n++){const p=await open(b);if(SLOW>1)await(await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:SLOW});
   for(const at of['Staythorpe','Drax','London']){const v=await p.evaluate(([at,m])=>zoomTo(at,m),[at,SLOW>1?4:1.5]);(all[at]=all[at]||[]).push(v);best[at]=Math.min(best[at]??1e9,v);await p.evaluate(()=>wide());await p.waitForTimeout(500)}
   await p.context().close();if(Object.values(best).every(v=>v<=LIMIT))break}
  for(const at in best)ok(`first zoom to ${at}: longest pause ${best[at]} ms (limit ${LIMIT})`,best[at]<=LIMIT,'runs '+all[at].join(', '))}
 if(MODE==='swap'){const p=await open(b);await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{const w=__W(),bad=new Set(),seen={};
   // (a station's first group is the station itself; the others are closer detail)
   // on every frame each station must show its plain model whole, its detailed model whole, or the second fading in over the first
   const each=()=>{for(const s of w.SITES)if(s.hero){const R=w.HERORANGES.filter(r=>r[3]===s),plain=R.some(([m,a,n])=>{const q=m.geometry.attributes.position.array;for(let i=a*3;i<(a+n)*3;i++)if(q[i])return true;return false});
     const p=w.sitePlaces.find(p=>p.s===s),mine=w.TG[s.t].children.filter(o=>p?o===p.groups[0]&&o.visible:o.userData.of===s.name&&o.visible);let solid=mine.length>0;for(const o of mine)o.traverse(m=>{if(m.isMesh&&m.material.blending===1&&m.material.uuid&&m.material.opacity<.99&&m.material.id>=1e6)solid=false});
     if(!plain&&!solid)bad.add(s.name+' stood empty');if(plain&&s.hero.state==='detailed')bad.add(s.name+' shows both models');if(solid)seen[s.name]=1}};
   for(const at of['Staythorpe','Drax','Hinkley Point C']){await zoomTo(at,2.5,each);wide();each()}return{bad:[...bad],seen:Object.keys(seen)}});
  ok('stations never flash or vanish while they change',!r.bad.length,r.bad.join('; '));ok('the three visited are detailed',['Staythorpe','Drax','Hinkley Point C'].every(n=>r.seen.includes(n)),r.seen.join())}
 if(MODE==='swap'){const p=await open(b);await p.route('**/lm/*.bin',()=>{});// downloads that never arrive
  const r=await p.evaluate(async()=>{await zoomTo('London',.5);wide();await zoomTo('Staythorpe',4);return __W().SITES.find(s=>s.name==='Staythorpe').hero.state});ok('a stalled download holds up nothing else',r==='detailed',String(r))}
 // how often shadows are redrawn at a given frame rate: never more often than every tenth frame, nor than about six times a second
 if(MODE==='swap'){const p=await open(b);const r=await p.evaluate(()=>{const w=__W(),now=performance.now,out={};w.state.wx='off';if(w.wxMesh())w.wxMesh().visible=false;let t=now.call(performance)+1e6;performance.now=()=>t;for(const fps of[20,30,60,120]){let n=0;for(let i=0;i<fps*10;i++){t+=1000/fps;if(w.shadowDue())n++}out[fps]=n/10}performance.now=now;return out});
  ok('shadows are redrawn by the clock, and never more than on every tenth frame',r[20]<=2.1&&r[30]<=3.1&&r[60]>=5.5&&r[60]<=6.1&&r[120]>=5.5&&r[120]<=6.3,JSON.stringify(r))}
 if(MODE==='budget'){const p=await open(b);
  const cost=()=>p.evaluate(()=>new Promise(res=>{const F=[];const f=()=>{F.push([__gl.t,__gl.d]);if(F.length<63)return requestAnimationFrame(f);const D=F.slice(1).map((x,i)=>[Math.round((x[0]-F[i][0])/1e3),x[1]-F[i][1]]).sort((a,b)=>a[0]-b[0]);res([D[20][0],D[61][0],D[20][1],D[61][1]])};requestAnimationFrame(f)}));
  const models=()=>p.evaluate(()=>{const seen=new Set();let g=0;__W().scene.traverse(o=>{const G=o.geometry;if(!G||seen.has(G))return;seen.add(G);for(const k in G.attributes)g+=G.attributes[k].array.byteLength;if(G.index)g+=G.index.array.byteLength});return Math.round(g/1e6)});
  const say=(n,v,B)=>ok(`${n}: ${v[0]}k triangles, ${v[1]}k with shadows; ${v[2]} draw calls, ${v[3]} with shadows`,v.every((x,i)=>x<=B[i]),'budget '+B.join(' / '));
  say('opening view',await cost(),BUDGET.opening);let mb=0;
  for(const at of['Staythorpe','Drax','London']){await p.evaluate(at=>zoomTo(at,3),at);say('close to '+at,await cost(),BUDGET.station);mb=Math.max(mb,await models());await p.evaluate(()=>wide())}
  // then with every detailed station loaded, as after the journey
  await p.evaluate(()=>{__W().heroLoad()});await p.waitForFunction(()=>__W().HEROS.state==='detailed',null,{timeout:60000});mb=Math.max(mb,await models());ok(`models: ${mb} MB`,mb<=BUDGET.models,'budget '+BUDGET.models);
  const R=path.join(__dirname,'../..'),z=f=>zlib.gzipSync(fs.readFileSync(f)).length,kb=Math.round((z(R+'/index.html')+z(__dirname+'/node_modules/three/build/three.min.js')+z(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js')+fs.statSync(R+'/terrain_c.webp').size+fs.statSync(R+'/terrain_n.jpg').size)/1e3);
  ok(`to download before the map shows: ${kb} KB`,kb<=BUDGET.download,'budget '+BUDGET.download)}
 console.log('errors',JSON.stringify(errs),'failures',fails);await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
