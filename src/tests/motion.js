// Moves between scenes: node motion.js width height tag [pics [first-last move, from 0]]   (skips 3D drawing, so it's quick)
// Presses Next through every scene, then Back, then quick presses, a jump, Play and ×, and looks at every single frame on a clock that ticks 50 ms per frame:
// nothing lit up may change while it can be seen, or be seen while the camera flies; labels close before a move; stations never pop in or out; the camera moves smoothly.
// "pics" draws the frames of each forward move instead and saves them as a contact sheet, out/mo_<tag>.png, for judging by eye.
const {chromium}=require('playwright');const fs=require('fs');const[W,H,T,PIC]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]==='pics'];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let fails=0;const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)};
 const p=await(await b.newContext({viewport:{width:W,height:H},reducedMotion:'no-preference'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text()))errs.push(m.text().slice(0,300))});
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1');
  // the test's own clock: from __go on, every frame lasts 50 ms however slow the computer is
  const real=performance.now.bind(performance),raf=requestAnimationFrame.bind(window);let vt=null,last=null;performance.now=()=>vt==null?real():vt;window.requestAnimationFrame=f=>raf(ts=>{if(window.__go){if(vt==null)vt=real();if(ts!==last){last=ts;vt+=50}}f(vt==null?ts:vt)})});
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f)+(g==='three.min.js'&&!PIC?require('./page').NODRAW:''),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','raw.githubusercontent.com'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.goto('http://127.0.0.1:8765/audit.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 await p.evaluate(()=>{const w=__W(),r=w.renderer;window.__r=r.render.bind(r);r.render=(a,b)=>{if(window.__draw)__r(a,b)};document.getElementById('wlGo').click();window.__go=1;w.tourStart(0);
  window.idle=()=>{const w=__W();return!w.FX.q&&!w.tw()&&Object.keys(w.FX.a).every(k=>Math.abs(w.FX.a[k]-w.FX.to[k])<.01)&&w.POP.done&&Math.hypot(w.TVO.vx,w.TVO.vy)<2};
  // watch every frame until all is still (or n frames have passed); returns what went wrong
  window.watch=async(act,n=400,stop)=>{const w=__W(),bad=new Set,K=Object.keys(w.FX.cur).filter(k=>k!=='cam'),vis=()=>w.SITES.filter(s=>s.t!=='coal'&&w.state.f[s.t]).length;let cur={...w.FX.cur},a={...w.FX.a},n0=vis(),pt=w.tw(),pd=null,pj=null,mx=0,fr=0;act();
   for(;fr<n;fr++){await new Promise(r=>requestAnimationFrame(r));const F=w.FX,t=w.tw(),mv=t&&t.t>.02&&t.t<.9;
    // (a fade's last step is up to .15 in one 50 ms frame, and the swap comes straight after it)
    for(const k of K){if(F.cur[k]!==cur[k]&&a[k]>.16&&w.TOUR.i>=0)bad.add(k+' changed while visible ('+a[k].toFixed(2)+')');if(mv&&F.q&&F.q.ph==='move'&&F.q.ch.includes(k)&&F.a[k]>0)bad.add(k+' still showing in the move')}
    if(mv&&[...document.querySelectorAll('.tpop.show')].length)bad.add('label open during the move');if(vis()!==n0)bad.add('stations appeared or vanished');
    // the camera's path: no frame may jump. Zoom is compared as a ratio, sideways as a share of the view
    const tg=w.controls.target.clone(),d=w.camera.position.distanceTo(tg);if(pd){const j=Math.max(Math.abs(Math.log(d/pd.d)),tg.distanceTo(pd.tg)/Math.max(d,pd.d));mx=Math.max(mx,j);if(pj!=null&&j>.45)bad.add('camera jump '+j.toFixed(2))}pj=1;pd={d,tg};
    cur={...F.cur};a={...F.a};if(fr>3&&(stop?stop():idle()))break}
   return{bad:[...bad],fr,mx:+mx.toFixed(2)}}});
 const at=()=>p.evaluate(()=>__W().TOUR.i+'.'+__W().TOUR.k),nx="document.getElementById('tourNext').click()",bk="document.getElementById('tourBack').click()",run=(js,n,stop)=>p.evaluate(([js,n,stop])=>watch(()=>eval(js),n,stop&&(()=>eval(stop))),[js,n,stop]);
 await run('0',200);const last=()=>p.evaluate(()=>document.getElementById('tourNext').style.visibility==='hidden');
 if(PIC){const shots=[],[A,Z]=(process.argv[6]||'0-20').split('-').map(Number);for(let m=0;m<=Z&&!(await last());m++){if(m<A){await run(nx,200);continue}const from=await at();await p.evaluate(nx);for(let f=0;f<7;f++){await p.evaluate(async()=>{for(let i=0;i<8;i++)await new Promise(r=>requestAnimationFrame(r));window.__draw=1;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));window.__draw=0});shots.push([from+' +'+((f+1)*.5).toFixed(1)+'s',(await p.screenshot({type:'jpeg',quality:70})).toString('base64')])}await run('0',200)}
  const cw=W>H?230:150,q=await(await b.newContext({viewport:{width:cw*7,height:100}})).newPage();await q.setContent(`<body style="margin:0;font:11px sans-serif;display:grid;grid-template-columns:repeat(7,${cw}px)">${shots.map(([t,s])=>`<div>${t}<br><img style="width:100%" src="data:image/jpeg;base64,${s}"></div>`).join('')}`);await q.screenshot({path:__dirname+'/out/mo_'+T+'.png',fullPage:true});console.log(T,'frames',shots.length,'errors',JSON.stringify(errs));await b.close();return}
 let worst=0,slow=0,slowN='';const go=async(n,js,k,stop)=>{const r=await run(js,k,stop);worst=Math.max(worst,r.mx);if(r.fr>slow){slow=r.fr;slowN=n}return[n,r.bad]},rep=(n,L)=>{const x=L.filter(l=>l[1].length);ok(n+` (${L.length})`,!x.length,x.map(l=>l[0]+': '+l[1].join(', ')).join('; '))};
 let L=[];while(!(await last()))L.push(await go('Next from '+await at(),nx));rep('Next: fades, then moves, then fades',L);
 L=[];while(!(await p.evaluate(()=>document.getElementById('tourBack').disabled)))L.push(await go('Back from '+await at(),bk));rep('Back: the same in reverse',L);
 L=[];for(let i=0;i<11;i++)L.push(await go('quick Next '+i,nx,7,'false'));L.push(await go('settling',';0'));rep('quick presses',L);const q=await p.evaluate(()=>{const w=__W();return[w.TOUR.i,w.TOUR.k,w.FX.a.pins,w.FX.a.glow,w.FX.cur.pins,w.FX.cur.glow]});ok('quick presses end on the right picture',q[0]+'.'+q[1]===(await p.evaluate(()=>__W().STEPS.flatMap((s,i)=>s.B.map((B,k)=>i+'.'+k))))[11],q.join());
 L=[];for(const i of[7,0,9,3,8,5])L.push(await go('jump to scene '+(i+1),`document.getElementById('tourNav').children[${i}].click()`));rep('jumping between scenes',L);
 ok('the day waits to be asked',await p.evaluate(()=>!__W().DAY.run));await run("document.getElementById('dayBtn').click()",60,'false');const d=await p.evaluate(()=>[__W().DAY.i,__W().DAY.run]);ok('the day plays from its button',d[1]&&d[0]>3,d.join());
 L=[await go('leaving the day part-way',nx)];rep('leaving the day',L);ok('live figures come back after the day',await p.evaluate(()=>!__W().DAY.on));
 L=[await go('×',"document.getElementById('tourX').click()",60,'false')];rep('closing',L);ok('nothing is left lit after closing',await p.evaluate(()=>Object.values(__W().FX.a).every(v=>v===0)&&!document.querySelector('.tpop.show')));
 ok('no single frame moves the picture far',worst<.3,'largest '+worst);console.log('longest move and labels',(slow*.05).toFixed(1)+' s',slowN);
 ok('errors',!errs.length,errs.join('|'));console.log(T,'failures',fails);await b.close()})();
