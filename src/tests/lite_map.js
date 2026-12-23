const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await (await b.newContext({viewport:{width:1280,height:760}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js'),contentType:'text/javascript'}));
 await p.route('**/OrbitControls.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js'),contentType:'text/javascript'}));
 await p.goto('http://127.0.0.1:8765/audit.html',{timeout:180000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:150000});await p.waitForTimeout(3000);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#welcome button')].find(b=>b.offsetParent&&/Start exploring/.test(b.textContent));b&&b.click()});await p.waitForTimeout(2000);
 const dump=async tag=>{await p.evaluate(()=>__W().tourStart(0));const out=[];for(const i of (process.env.ST?JSON.parse(process.env.ST):[0,1,2,3,4,5,6,7,8,9])){await p.evaluate(i=>__W().tourGo(i),i);await p.waitForTimeout(1200);out.push((i+1)+': '+(await p.evaluate(()=>document.getElementById('tourBody').textContent)).replace(/\s+/g,' ').slice(0,900))}
  await p.evaluate(()=>document.getElementById('tourX').click());await p.waitForTimeout(1500);console.log('=== '+tag+'\n'+out.join('\n'))};
 await p.evaluate(()=>{const c=document.getElementById('liteT');c.checked=true;c.dispatchEvent(new Event('change'))});await p.waitForTimeout(2000);await p.evaluate(()=>{const b=[...document.querySelectorAll('#welcome button')].find(b=>b.offsetParent&&/Start exploring/.test(b.textContent));b&&b.click()});await p.waitForTimeout(1500);console.log('menu open:',await p.evaluate(()=>!!document.querySelector('#welcome:not([hidden])')));
 await p.evaluate(()=>__W().tourStart(0));
 for(const i of [0,1,2,3,4,5,6,7,8,9]){await p.evaluate(i=>__W().tourGo(i),i);await p.waitForTimeout(3500);await p.screenshot({path:S+'lite_'+i+'.png'});console.log(i+1,(await p.evaluate(()=>document.getElementById('tourBody').textContent)).slice(0,140).replace(/\s+/g,' '))}
 await p.evaluate(()=>document.getElementById('tourX').click());await p.waitForTimeout(1500);
 console.log('lite still on:',await p.evaluate(()=>!document.getElementById('lite').hidden));
 console.log('errors',errs);await b.close()})();
