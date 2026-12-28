// The selection pins (ui.js): quick enough on a phone, and every place can be reached.
//   node pins.js speed   the cost of the pins while the map moves, with the drawing left out (run it alone: it times the page)
//   node pins.js works   every nearby place is listed, double-tap, labels, replay, keys and the first-visit tip (live.json as the second word)
const {chromium}=require('playwright');const fs=require('fs');const MODE=process.argv[2]||'works',LIVE=process.argv[3];
let fails=0;const errs=[],ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)};
const NOGPU=()=>{for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=()=>{}};
async function open(b,w,h,o={}){const p=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:o.big?1:3,isMobile:!o.big,hasTouch:!o.big})).newPage();p.on('pageerror',e=>errs.push(e.message));p.cdp=await p.context().newCDPSession(p);
 await p.addInitScript(o=>{localStorage.setItem('gbmap.liteAsked','1');if(!o.tip)localStorage.setItem('gbmap.hint','1');if(o.off)localStorage.setItem('gbmap.pins','0')},o);await p.addInitScript(NOGPU);
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','fonts.googleapis.com','fonts.gstatic.com'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>LIVE?r.fulfill({body:fs.readFileSync(LIVE),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/audit.html',{timeout:90000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000,polling:50});
 await p.evaluate(o=>{const q=document.getElementById('qMode');q.value='high';q.dispatchEvent(new Event('change'));document.getElementById('wlGo').click();if(o.lite)__W().liteSet(true);
  window.at=(x,z,d,pol=.95)=>{const w=__W(),t=w.controls;t.target.set(x,0,z);w.camera.position.set(x,d*Math.cos(pol),z+d*Math.sin(pol));t.update()};
  window.site=n=>__W().SITES.find(s=>s.name.includes(n));window.z=t=>new Promise(r=>setTimeout(r,t))},o);
 await p.waitForTimeout(2500);p.shut=()=>p.context().close();return p}
// drag the map round for a while: milliseconds of page code, styles and layout for each frame
const drag=(p,ms)=>p.evaluate(ms=>new Promise(res=>{at(-1,-6,150);const w=__W(),t=w.controls,x0=t.target.x,z0=t.target.z,p0=w.camera.position.clone(),T=performance.now();let n=0;
 const f=()=>{const k=(performance.now()-T)/ms;if(k>=1)return res(n);n++;const dx=Math.sin(k*12.566)*27,dz=Math.sin(k*6.283)*27;t.target.set(x0+dx,0,z0+dz);w.camera.position.set(p0.x+dx,p0.y,p0.z+dz);requestAnimationFrame(f)};requestAnimationFrame(f)}),ms);
const cost=async p=>{const m=async()=>Object.fromEntries((await p.cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value])),a=await m(),n=await drag(p,2500),b=await m();return['ScriptDuration','RecalcStyleDuration','LayoutDuration'].reduce((s,k)=>s+b[k]-a[k],0)*1e3/n};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 if(MODE==='speed'){const on=[],off=[];let p,kept;
  for(let i=0;i<3;i++)for(const o of i%2?[0,1]:[1,0]){p=await open(b,448,900,{off:!o});await p.cdp.send('Performance.enable');await drag(p,500);(o?on:off).push(await cost(p));if(o&&i===2)kept=p;else await p.shut()}p=kept;
  const med=a=>[...a].sort((x,y)=>x-y)[1],r=med(on)/med(off),f=a=>a.map(x=>x.toFixed(1)).join('/');
  ok(`moving the map with pins on takes ${r.toFixed(2)} times the page's work with them off (limit 1.8)`,r<=1.8,`on ${f(on)} ms, off ${f(off)} ms a frame`);
  // counts, which don't depend on the computer
  await p.evaluate(()=>{window.__m={n:0,f:0};new MutationObserver(l=>{__m.n+=l.filter(x=>x.type==='childList').length}).observe(document.getElementById('pinLayer'),{subtree:true,childList:true})});
  await drag(p,2500);await p.evaluate(()=>{__m.n=0});const n=await drag(p,2500),c=await p.evaluate(()=>__m.n);// the second time over the same ground
  ok(`pins are kept, not rebuilt: ${(c/n).toFixed(1)} rebuilt a frame (limit 0.5)`,c/n<=.5);
  const ev=[];p.cdp.on('Tracing.dataCollected',e=>ev.push(...e.value));await p.cdp.send('Tracing.start',{categories:'devtools.timeline'});await drag(p,1500);const done=new Promise(r=>p.cdp.once('Tracing.tracingComplete',r));await p.cdp.send('Tracing.end');await done;
  const q=ev.filter(e=>e.name==='UpdateLayoutTree'&&e.args.elementCount!==undefined).map(e=>e.args.elementCount).sort((a,b)=>a-b),m=q[q.length>>1];ok(`elements restyled at a time while moving: ${m} (limit 100)`,q.length>5&&m<=100,q.length+' times')}
 if(MODE==='works'){
  for(const[w,h]of[[448,900],[900,412]]){const p=await open(b,w,h);
   for(const[n,x,z,d]of[['opening',-1,-6,150],['the Midlands',2,8,60],['London',6,30,35]]){const r=await p.evaluate(async([x,z,d])=>{at(x,z,d);await window.z(700);const w=__W(),near=w.pinChoices;near(-99,-99,true);const{groups:G,points:P}=w.PINS(),inG=new Set(G.flatMap(g=>g.items));
     const beside=p=>G.some(g=>Math.hypot(g.x-p.x,g.y-p.y)<41);return{places:P.length,left:P.filter(p=>!inG.has(p)&&beside(p)).map(p=>p.name),untap:P.filter(p=>!near(p.x,p.y,true).includes(p)).map(p=>p.name),most:Math.max(...G.map(g=>g.items.length))}},[x,z,d]);
    ok(`${w}x${h} ${n}: every place beside a pin is in its list`,r.places>10&&!r.left.length,`${r.places} in view, biggest list ${r.most}, left out ${r.left.length} ${r.left.slice(0,4)}`);ok(`${w}x${h} ${n}: a tap on a place offers it`,!r.untap.length,r.untap.slice(0,5).join(', '))}
   // each pin stands on its place, also just after the map has moved
   const off=await p.evaluate(async()=>{at(2,8,60);await z(60);const w=__W();at(3,8,55);w.camera.updateMatrixWorld();await z(900);let worst=0;for(const g of w.PINS().groups){const e=[...document.querySelectorAll('#pinLayer .ap')].find(b=>b._pin===g),r=e.getBoundingClientRect();worst=Math.max(worst,Math.hypot(r.left+r.width/2-g.x,r.top+r.height/2-g.y))}
    const shown=[...document.querySelectorAll('#pinLayer .ap')].filter(b=>getComputedStyle(b).visibility!=='hidden').length;return{worst,shown,groups:w.PINS().groups.length}});ok(`${w}x${h} pins stand on their places`,off.worst<1.5&&off.shown===off.groups,JSON.stringify(off));
   // the menu lists them all and can be scrolled to the end
   if(w<h){const m=await p.evaluate(async()=>{at(-1,-6,150);await z(700);const g=__W().PINS().groups.slice().sort((a,b)=>b.items.length-a.items.length)[0],e=[...document.querySelectorAll('#pinLayer .ap')].find(b=>b._pin===g);e.click();await z(200);const L=document.querySelector('#nearby .places');L.scrollTop=1e5;await z(100);const last=L.lastChild.getBoundingClientRect(),box=L.getBoundingClientRect();const r={rows:L.children.length,want:g.items.length,head:document.querySelector('#nearby strong span').textContent,end:last.bottom<=box.bottom+1,fits:document.getElementById('nearby').getBoundingClientRect().bottom<=innerHeight};document.getElementById('nearby').close();return r});ok('the menu shows the whole list',m.rows===m.want&&+m.head===m.want&&m.end&&m.fits,JSON.stringify(m))}
   await p.shut()}
  // 2D: double-tap zooms, and a name never covers its own dot
  {const p=await open(b,448,900,{lite:1});const g=await p.evaluate(()=>{const g=__W().PINS().groups.filter(g=>g.items.length>1&&g.y>250&&g.y<600)[0];return[g.x,g.y,__W().LITE.V.s]});
   await p.touchscreen.tap(g[0],g[1]);await p.waitForTimeout(90);await p.touchscreen.tap(g[0],g[1]);await p.waitForTimeout(700);
   const r=await p.evaluate(()=>({s:__W().LITE.V.s,menu:!!document.querySelector('#nearby[open]'),card:!document.getElementById('card').hidden}));ok('2D: a double-tap on a group zooms in',r.s>g[2]*1.3&&!r.menu&&!r.card,JSON.stringify(r));
   await p.evaluate(()=>{document.querySelector('#nearby[open]')?.close();__W().select(null);__W().LITE.V.s=10});await p.waitForTimeout(700);
   const o=await p.evaluate(()=>{const g=__W().PINS().groups.filter(g=>g.items.length>1&&g.y>250&&g.y<600)[0];return g&&[g.x,g.y]});await p.touchscreen.tap(...o);await p.waitForTimeout(900);ok('2D: a single tap still opens the menu',await p.evaluate(()=>!!document.querySelector('#nearby[open]')));
   const l=await p.evaluate(async()=>{document.querySelector('#nearby[open]')?.close();const w=__W();w.select(null);const x=w.LITE.cx,T=x.fillText.bind(x),bad=new Set();let n=0,left=0;x.fillText=(t,a,b)=>{const W=x.measureText(t).width,s=w.SITES.find(s=>s.name===t);if(s){n++;const c=w.liteS(s.x,s.z)[0];if(a<c)left++;if(a<c&&a+W>c-3)bad.add(t)}T(t,a,b)};
    for(const s of w.SITES.filter(s=>s.mw>800)){w.LITE.V.s=26;w.LITE.V.x=s.x-6;w.LITE.V.z=s.z;w.LITE.dirty=true;await z(70)}return{n,left,bad:[...bad]}});ok('2D: names stay off their own dots',l.left>10&&!l.bad.length,`${l.left} of ${l.n} names on the left; over the dot: ${l.bad.length}`);await p.shut()}
  // the replay: Play is there when it's started from a place, and the card isn't read out at every step
  {const p=await open(b,448,900);await p.evaluate(()=>__W().select({site:site('Drax')}));await p.waitForTimeout(600);
   const r=await p.evaluate(async()=>{const v=e=>e&&e.getClientRects().length>0;[...document.querySelectorAll('#card button')].find(b=>/GB mix/.test(b.textContent)&&v(b)).click();await z(300);document.getElementById('energyReplay').click();await z(600);return{play:v(document.getElementById('rpPlay')),focus:document.activeElement.id}});ok('replay from a place shows Play',r.play&&r.focus==='rpClose',JSON.stringify(r));
   const a=await p.evaluate(async()=>{const c=document.getElementById('card'),w=__W();w.select({site:site('Drax')});const first=c.getAttribute('aria-live');await z(300);w.rpSet(40);await z(100);const during=c.getAttribute('aria-live');await w.rpOpen(false);w.select({site:site('Pembroke')});return{first,during,after:c.getAttribute('aria-live')}});ok('the card is quiet while the time changes',a.first==='polite'&&a.during==='off'&&a.after==='polite',JSON.stringify(a));await p.shut()}
  // keys: + zooms after a card is closed, / opens the main search, letters still find places in view
  {const p=await open(b,1280,800,{big:1});const d=()=>p.evaluate(()=>__W().camera.position.distanceTo(__W().controls.target)),find=()=>p.evaluate(()=>!!document.querySelector('#pinFind[open]'));
   await p.evaluate(()=>{const b=[...document.querySelectorAll('#pinLayer .ap')].find(b=>b._pin.items.length===1&&b._pin.data.site);b.focus()});await p.keyboard.press('Enter');await p.waitForTimeout(400);const card=await p.evaluate(()=>!document.getElementById('card').hidden);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
   const a=await d();await p.keyboard.down('+');await p.waitForTimeout(700);await p.keyboard.up('+');ok('+ zooms after closing a card',card&&!(await find())&&a-await d()>3,`${a.toFixed(1)} to ${(await d()).toFixed(1)}`);
   await p.evaluate(()=>{document.querySelector('#pinFind[open]')?.close();document.getElementById('c').focus()});await p.keyboard.press('/');await p.waitForTimeout(200);ok('/ on the map opens the main search',await p.evaluate(()=>document.activeElement.id==='q')&&!(await find()));
   await p.evaluate(()=>{document.querySelector('#pinFind[open]')?.close();document.activeElement.blur();at(-1,-6,150)});await p.waitForTimeout(700);await p.evaluate(()=>[...document.querySelectorAll('#pinLayer .ap')].find(b=>b.tabIndex===0).focus());await p.keyboard.press('l');await p.waitForTimeout(200);ok('a letter on a pin still finds places in view',await find());await p.shut()}
  // the first-visit tip names a gesture that works
  {const p=await open(b,448,900,{tip:1});const t=await p.evaluate(()=>document.getElementById('hintTx').textContent);ok('the tip names a gesture that works',/two fingers/i.test(t)&&!/twist/i.test(t),t);await p.shut()}}
 console.log('errors',JSON.stringify(errs),'failures',fails);await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
