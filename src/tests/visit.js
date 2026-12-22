// Visitor walk-through with real saved figures and the carbon service down: node visit.js width height tag [live.json]
const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';const[W,H,T,F]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:W,height:H},reducedMotion:'reduce',hasTouch:W<700,isMobile:W<700})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>F?r.fulfill({body:fs.readFileSync(F),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await p.goto('http://127.0.0.1:8765/audit.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 const txt=s=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():null},s),ck=id=>p.evaluate(id=>document.getElementById(id).click(),id);
 await ck('wlGo');await p.waitForTimeout(1500);console.log('headline:',await txt('#headline'));console.log('bar:',await txt('#stats'));
 await p.screenshot({path:S+T+'_map.png'});
 await p.evaluate(()=>{const e=document.querySelector('#mixMore');if(e.hidden)(document.querySelector('[aria-controls=mixMore]')||document.getElementById('mixBtn')).click()});await p.waitForTimeout(700);
 console.log('mix:',await txt('#mixMore'));await p.screenshot({path:S+T+'_mix.png'});
 for(const q of['drax','hinkley','sizewell']){await p.evaluate(q=>{const i=document.getElementById('q');i.value=q;i.dispatchEvent(new Event('input'));document.querySelector('#results [role=option]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},q);await p.waitForTimeout(900);console.log(q+':',(await txt('#card')||'').slice(0,330))}
 await p.evaluate(()=>{document.getElementById('ciT').click()});await p.waitForTimeout(500);console.log('carbon layer note:',await p.evaluate(()=>document.getElementById('ciAge').textContent));
 await ck('tvBtn');await p.waitForTimeout(700);console.log('text view:',await p.evaluate(()=>document.querySelector('.tvkv').innerText.replace(/\s+/g,' ')));await ck('tvClose');
 for(const i of[0,2,3,4,7,8]){await p.evaluate(i=>{const w=__W();w.TOUR.i<0?w.tourStart(i):w.tourGo(i)},i);await p.waitForTimeout(W<700?9000:12000);console.log('journey',i,(await txt('#tsay')||'').slice(0,260));await p.screenshot({path:S+T+'_j'+i+'.png'})}
 console.log('errors',JSON.stringify(errs));await b.close()})();
