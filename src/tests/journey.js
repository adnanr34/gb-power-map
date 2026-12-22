// Every beat of the journey, forwards: node journey.js width height tag [first-last step, from 0] [live.json]
// Checks the card's height, that nothing needs scrolling, that Next stays visible, and that every pop-out label is on screen and clear of the card, top card, bar and other labels.
const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';
const [W,H,T]=[+process.argv[2],+process.argv[3],process.argv[4]],[A,Z]=(process.argv[5]||'0-15').split('-').map(Number),F=process.argv[6];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:W,height:H},reducedMotion:'reduce'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text()))errs.push(m.text().slice(0,300))});
 await p.addInitScript(()=>localStorage.setItem('gbmap.liteAsked','1'));
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>F?r.fulfill({body:fs.readFileSync(F),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await p.goto('http://127.0.0.1:8765/audit.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 await p.evaluate(A=>{document.getElementById('wlGo').click();__W().tourStart(A)},A);let bad=0,max=0,n=0;
 for(;;){const at=await p.evaluate(()=>[__W().TOUR.i,__W().TOUR.k]);if(at[0]>Z||at[0]<0)break;
  await p.evaluate(()=>{const w=__W();window.__t=performance.now();window.__n=0;const f=()=>{window.__n++;window.__s=!w.tw()&&(!w.STEPS[w.TOUR.i]||!w.STEPS[w.TOUR.i].B[w.TOUR.k].late||w.TOUR.lateDone);requestAnimationFrame(f)};if(!window.__on){window.__on=1;f()}});
  await p.waitForFunction(()=>window.__n>3&&window.__s,null,{timeout:20000,polling:100}).catch(()=>errs.push('slow '+at));await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const w=__W(),q=s=>document.querySelector(s),R=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],out=[],c=R(q('#tour')),bd=q('#tourBody'),nx=R(q('#tourNext'));
   if(bd.scrollHeight>bd.clientHeight+1)out.push(`scrolls ${bd.scrollHeight}>${bd.clientHeight}`);if(nx[3]>innerHeight)out.push('Next off screen');for(const e of document.querySelectorAll('#tourBody li b,#tourBody span,#tourBody svg'))if(!e.closest('.vh')&&e.getClientRects().length&&R(e)[2]>c[2]-6){out.push('text cut off by the card edge');break}if(innerWidth<=700&&c[3]-c[1]>innerHeight*(innerHeight>=800?.35:.55))out.push('card too tall');
   const L=[...document.querySelectorAll('.tpop')].map(e=>({t:e.textContent.slice(0,18),v:q('#tpops').classList.contains('on')&&e.style.visibility==='visible',r:R(e)})),bl=['#tour','#hud','#bar'].map(q).filter(e=>getComputedStyle(e).visibility!=='hidden').map(R);
   L.forEach((l,i)=>{if(!l.v){out.push('label hidden: '+l.t);return}if(l.r[0]<0||l.r[1]<0||l.r[2]>innerWidth||l.r[3]>innerHeight)out.push('label off screen: '+l.t);if(bl.some(b=>hit(l.r,b)))out.push('label covers a panel: '+l.t);if(L.some((m,j)=>j>i&&m.v&&hit(l.r,m.r)))out.push('labels overlap: '+l.t)});
   const lb=w.labels.filter(l=>l.vis&&l.el.offsetParent).map(l=>R(l.el)).filter(r=>r[0]<0||r[2]>innerWidth).length;if(lb&&w.TOUR.i<15)out.push(lb+' map labels cut off');const lc=w.labels.filter(l=>l.vis&&l.el.offsetParent&&hit(R(l.el),c)).map(l=>l.text);if(lc.length&&w.TOUR.i<15)out.push('map label under the card: '+lc);
   return{h:q('#tourH').textContent,pc:Math.round((c[3]-c[1])/innerHeight*100),L:L.length,out}});
  n++;max=Math.max(max,r.pc);bad+=r.out.length;console.log(`${at.join('.')} ${r.h} | card ${r.pc}% | labels ${r.L} |`,r.out.length?'FAIL '+r.out.join('; '):'ok');
  await p.screenshot({path:S+`j_${T}_${String(at[0]).padStart(2,'0')}_${at[1]}.png`});
  await p.evaluate(()=>{const w=__W();if(w.TOUR.i===15&&w.TOUR.k===w.STEPS[15].B.length-1)w.TOUR.i=-1;else document.getElementById('tourNext').click()})}
 console.log(`${T}: ${n} beats, tallest card ${max}%, problems ${bad}, errors`,JSON.stringify(errs));await b.close()})();
