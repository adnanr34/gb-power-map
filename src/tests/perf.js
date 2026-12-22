// Triangles and draw calls: node perf.js [scenes, from 0, e.g. 0,1,2] [1280 or 390: one size only]
const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [W,H,url] of [[1280,760,'http://127.0.0.1:8765/audit.html'],[390,800,'http://127.0.0.1:8765/audit.html']]){if(process.argv[3]&&+process.argv[3]!==W)continue;const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js'),contentType:'text/javascript'}));
 await p.route('**/OrbitControls.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js'),contentType:'text/javascript'}));
 await p.goto(url,{timeout:180000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:150000});await p.waitForTimeout(3000);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#welcome button')].find(b=>b.offsetParent&&/Start exploring/.test(b.textContent));b&&b.click()});await p.waitForTimeout(8000);
 await p.evaluate(()=>{const r=__W().renderer,o=r.render.bind(r);window.__pf={t:0,c:0};r.render=(a,b)=>{o(a,b);__pf.t+=r.info.render.triangles;__pf.c+=r.info.render.calls}});
 const meas=async()=>p.evaluate(()=>new Promise(res=>{let n=0;__pf.t=__pf.c=0;const f=()=>{if(++n<=6)requestAnimationFrame(f);else res([Math.round(__pf.t/6/1e3)+'k tris',Math.round(__pf.c/6)+' calls'])};requestAnimationFrame(f)}));
 const r={normal:await meas()};await p.evaluate(()=>{document.getElementById('tourBtn')?0:0;__W().tourStart(0)});
 for(const i of (process.argv[2]||'0,1,2,3,4,5,6,7').split(',').map(Number)){await p.evaluate(i=>__W().tourGo(i),i);await p.waitForTimeout(i===3?9000:5000);r['scene'+(i+1)]=await meas();if(i===6){await p.evaluate(()=>document.getElementById('tourNext').click());await p.waitForTimeout(5000);r.street=await meas()}}
 await p.evaluate(()=>document.getElementById('tourX').click());await p.waitForTimeout(4000);r.after=await meas();
 console.log(W,JSON.stringify(r));await p.close()}
await b.close()})();
