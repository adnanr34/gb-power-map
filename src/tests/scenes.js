// A contact sheet of every moment of the journey, for judging looks: node scenes.js width height tag [live.json or -] [lite, cb (colour-blind palette) or -] [first-last scene, from 0]
// Prints each caption with its word count, then saves out/sc_<tag>.png (all moments side by side).
const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/',[W,H,T,F,L,R]=[+process.argv[2],+process.argv[3],...process.argv.slice(4)];
const[A,Z]=(R||'0-9').split('-').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:W,height:H},reducedMotion:'reduce'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text()))errs.push(m.text().slice(0,300))});
 await p.addInitScript(L=>{localStorage.setItem('gbmap.liteAsked','1');if(L==='lite')localStorage.setItem('gbmap.lite','1');if(L==='cb')localStorage.setItem('gbmap.cb','1')},L);
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>F&&F!=='-'?r.fulfill({body:fs.readFileSync(F),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await p.goto('http://127.0.0.1:8765/audit.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 await p.evaluate(A=>{document.getElementById('wlGo').click();__W().tourStart(A)},A);const shots=[];let words=0;
 for(let n=0;n<20;n++){await p.waitForTimeout(n?3200:7000);const r=await p.evaluate(Z=>{const w=__W(),q=document.querySelector('#tourBody>p').cloneNode(true);q.querySelectorAll('.vh,.tmore').forEach(e=>e.remove());return{at:w.TOUR.i+'.'+w.TOUR.k,t:q.textContent.trim(),last:w.TOUR.i>=Z&&w.TOUR.k===w.STEPS[w.TOUR.i].B.length-1}},Z);
  const c=r.t.split(/\s+/).length;words+=c;console.log(r.at,c+' words',r.t);shots.push((await p.screenshot({type:'jpeg',quality:80})).toString('base64'));if(r.last)break;await p.evaluate(()=>document.getElementById('tourNext').click())}
 console.log(T,'words in all',words,'errors',JSON.stringify(errs));
 const cw=W>H?560:300,cols=W>H?3:5,q=await(await b.newContext({viewport:{width:cw*cols,height:100}})).newPage();await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${cw}px)">${shots.map(s=>`<img style="width:100%" src="data:image/jpeg;base64,${s}">`).join('')}`);await q.screenshot({path:S+'sc_'+T+'.png',fullPage:true});await b.close()})();
