const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';
const [VW,VH,TAG]=[+process.argv[2],+process.argv[3],process.argv[4]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await (await b.newContext({viewport:{width:VW,height:VH}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});const {execFileSync}=require('child_process');await p.route(/(carbonintensity\.org\.uk|data\.elexon\.co\.uk)/,async r=>{try{const body=execFileSync('curl',['-s','--max-time','20',r.request().url()]);await r.fulfill({body,contentType:'application/json'})}catch(e){await r.abort()}});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js'),contentType:'text/javascript'}));
 await p.route('**/OrbitControls.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js'),contentType:'text/javascript'}));
 await p.goto('http://127.0.0.1:8765/audit.html',{timeout:180000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:100000});await p.waitForTimeout(6000);
 await p.click('#wlTour');await p.waitForTimeout(1500);console.log('play',await p.evaluate(()=>document.getElementById('tourPlay').getAttribute('aria-pressed')));const out=[];
 for(let i=0;i<16;i++){await p.waitForTimeout(+process.env.WAIT||17000);
  const t=await p.evaluate(()=>({n:document.getElementById('tourN').textContent,h:document.getElementById('tourH').textContent,b:document.getElementById('tourBody').innerText,play:document.getElementById('tourPlay').textContent}));
  t.perf=await p.evaluate(()=>{const i=__W().renderer.info.render;return[i.triangles,i.calls]});t.btn=await p.evaluate(()=>{const r=document.getElementById('tourNext').getBoundingClientRect();return r.bottom<=innerHeight&&r.height>0});t.hud=await p.evaluate(()=>getComputedStyle(document.querySelector('#hud .sbox')).display);out.push(t);await p.screenshot({path:S+`j_${TAG}_${String(i).padStart(2,'0')}.png`});
  if(i<15)await p.click('#tourNext')}
 fs.writeFileSync(S+`j_${TAG}.json`,JSON.stringify(out,null,1));console.log('done',errs);await b.close()})();
