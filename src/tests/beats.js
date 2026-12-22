// How the journey behaves (skips 3D drawing, so it's quick): node beats.js width height tag
// Next/Back order, the network view, the 50 Hz pulse and kettle test, Play, Read more, the glossary pop-out, labels following the camera, and the 2D map.
const {chromium}=require('playwright');const fs=require('fs');const[W,H,T]=[+process.argv[2],+process.argv[3],process.argv[4]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let fails=0;const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)};
 const open=async rm=>{const p=await(await b.newContext({viewport:{width:W,height:H},reducedMotion:rm?'reduce':'no-preference'})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('gbmap.liteAsked','1'));
  for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
  for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','raw.githubusercontent.com'])await p.route('**/'+h+'/**',r=>r.abort());
  await p.goto('http://127.0.0.1:8765/audit.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});await p.evaluate(()=>{__W().renderer.render=()=>{};document.getElementById('wlGo').click()});return p};
 const at=p=>p.evaluate(()=>{const w=__W();return w.TOUR.i+'.'+w.TOUR.k}),nx=p=>p.evaluate(()=>document.getElementById('tourNext').click()),bk=p=>p.evaluate(()=>document.getElementById('tourBack').click()),dist=p=>p.evaluate(()=>{const w=__W();return w.camera.position.distanceTo(w.controls.target)}),go=(p,i,k)=>p.evaluate(([i,k])=>__W().tourGo(i,k),[i,k]);
 const p=await open(true);await p.evaluate(()=>__W().tourStart(0));
 // forwards then backwards visits the same beats in reverse
 const f=[],r=[];for(let n=0;n<60;n++){f.push(await at(p));if(await p.evaluate(()=>document.getElementById('tourNext').textContent==='Finish'))break;await nx(p)}
 for(let n=0;n<60;n++){r.push(await at(p));if(await p.evaluate(()=>document.getElementById('tourBack').disabled))break;await bk(p)}ok('Back retraces every beat',f.join()===r.reverse().join(),f.length+' beats');
 await go(p,9);await p.waitForTimeout(500);const d0=await dist(p);await nx(p);await p.waitForTimeout(500);const a1=await at(p),d1=await dist(p);await nx(p);const a2=await at(p);await bk(p);const a3=await at(p);await bk(p);await p.waitForTimeout(500);const d2=await dist(p);
 ok('Station to grid: Next zooms out, Next moves on, Back reverses',a1==='9.1'&&a2==='10.0'&&a3==='9.1'&&d1>d0*5&&Math.abs(d2-d0)<1,[d0,d1,d2].map(Math.round).join());
 await go(p,10,2);await p.waitForTimeout(300);ok('kettle test: no pins before their line',await p.evaluate(()=>!document.getElementById('tpops').classList.contains('on')));
 await nx(p);await p.waitForTimeout(400);const l0=await p.evaluate(()=>__W().TOUR.lateDone);await p.waitForTimeout(2600);ok('kettle test: pins after the line',!l0&&await p.evaluate(()=>__W().TOUR.lateDone));
 await p.waitForTimeout(6000);ok('kettle test waits for the visitor',await at(p)==='10.3');
 const s=[];for(let i=0;i<8;i++){s.push(await p.evaluate(()=>__W().GLOW.p.value));await p.waitForTimeout(150)}ok('reduced motion: the lines stay steady',new Set(s).size===1);
 // Read more and the glossary
 await go(p,12);await p.click('#tourMore');ok('Read more opens and says so',await p.evaluate(()=>document.getElementById('tourMore').getAttribute('aria-expanded')==='true'&&document.activeElement.id==='tourMore'&&!!document.querySelector('.tmoreb')));await p.click('#tourMore');
 await p.click('#tourGl');ok('Glossary lists this step’s words first',await p.evaluate(()=>document.querySelector('#gpopB dt').textContent==='Primary substation'));
 const gr=await p.evaluate(()=>{const r=document.getElementById('gpop').getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight});ok('Glossary fits the screen',gr);
 await p.keyboard.press('Escape');ok('Esc closes only the glossary, focus returns',await p.evaluate(()=>document.getElementById('gpop').hidden&&!document.getElementById('tour').hidden&&document.activeElement.id==='tourGl'));
 // labels follow the camera
 await go(p,12);await p.waitForTimeout(900);const lab=()=>p.evaluate(()=>{const L=__W().POP.L[0];return[L.x,L.y,L.r[0]-L.x,L.r[1]-L.y,L.ok]});const g0=await lab();await p.evaluate(()=>{const w=__W();w.controls.target.x-=.08;w.camera.position.x-=.08});await p.waitForTimeout(700);const g1=await lab();ok('labels follow the camera',g1[4]&&Math.abs(g1[0]-g0[0])>8,g0.concat(g1).map(x=>Math.round(x)).join());
 ok('labels are read out',await p.evaluate(()=>/Primary substation/.test(document.querySelector('#tourBody ul.vh').textContent)));
 await p.keyboard.press('Shift+ArrowRight');ok('keyboard moves one beat',await at(p)==='12.1');await p.evaluate(()=>document.getElementById('tourNext').focus());await p.keyboard.press('Escape');ok('Esc closes the journey',await p.evaluate(()=>document.getElementById('tour').hidden));
 // words in station cards
 for(const[q,words]of[['drax',['Capacity']],['dinorwig',['Pumped storage hydro','Capacity']]]){await p.evaluate(q=>{const i=document.getElementById('q');i.value=q;i.dispatchEvent(new Event('input'));document.querySelector('#results [role=option]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},q);await p.waitForTimeout(400);
  const t=await p.evaluate(()=>[...document.querySelectorAll('#card .gw')].map(b=>b.textContent));ok('card words: '+q,words.every(w=>t.includes(w)),t.join())}
 await p.click('#card [data-g=capacity]');ok('a card word explains itself',await p.evaluate(()=>/full power/.test(document.getElementById('gpopB').textContent)));await p.keyboard.press('Escape');ok('focus returns to the word',await p.evaluate(()=>document.activeElement.dataset.g==='capacity'));
 ok('every word used has a definition',await p.evaluate(()=>__W().STEPS.every(s=>(s.g||[]).every(k=>document.querySelector(`#about dt[data-g="${k}"]`)))));
 // 2D map: the labels become text
 await p.evaluate(()=>{const c=document.getElementById('liteT');c.checked=true;c.dispatchEvent(new Event('change'));__W().tourStart(12)});await p.waitForTimeout(600);ok('2D map shows the labels as text',await p.evaluate(()=>/33,000 volts down to 11,000/.test(document.getElementById('tourBody').innerText)&&!document.getElementById('tpops').classList.contains('on')));
 ok('errors',!p.errs.length,p.errs.join('|'));await p.close();
 // with motion: the pulse, and Play
 const m=await open(false);await m.evaluate(()=>{__W().tourStart(10)});
 const rate=async k=>{await go(m,10,k);await m.waitForTimeout(k===2?4200:300);return m.evaluate(()=>new Promise(res=>{const v=[],t0=performance.now();let turns=0,last=0,mn=9,mx=-9,pv=null;const f=()=>{const x=__W().TOUR.ph;if(pv!=null&&x<pv-.5)turns++;pv=x;const b=__W().GLOW.p.value;mn=Math.min(mn,b);mx=Math.max(mx,b);const t=(performance.now()-t0)/1e3;if(t<9)requestAnimationFrame(f);else res([turns/t,mn,mx])};f()}))};
 const n=await rate(0),dip=await rate(2);ok('one soft pulse about every two seconds (well under 3 a second)',n[0]>.2&&n[0]<.7&&n[1]<.2&&n[2]>.8,n.map(x=>x.toFixed(2)).join());ok('slower during the dip',dip[0]<n[0],dip[0].toFixed(2));
 await go(m,9);await m.evaluate(()=>document.getElementById('tourPlay').click());const seen=[];for(let i=0;i<4;i++){await m.evaluate(()=>{__W().TOUR.dur=.5});const a=await at(m);seen.push(a);await m.waitForFunction(a=>__W().TOUR.i+'.'+__W().TOUR.k!==a,a,{timeout:15000}).catch(()=>{})}ok('Play goes beat by beat',seen.join()==='9.0,9.1,10.0,10.1',seen.join());
 ok('errors (motion)',!m.errs.length,m.errs.join('|'));console.log(T,'failures',fails);await b.close()})();
