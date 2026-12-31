const {chromium}=require('playwright');const S=__dirname+'/out/';const fs=require('fs');
const [VW,VH,TAG]=[+process.argv[2],+process.argv[3],process.argv[4]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await (await b.newContext({viewport:{width:VW,height:VH}})).newPage();const errs=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});const {execFileSync}=require('child_process');await p.route(/(carbonintensity\.org\.uk|data\.elexon\.co\.uk)/,async r=>{try{const body=execFileSync('curl',['-s','--max-time','20',r.request().url()]);await r.fulfill({body,contentType:'application/json'})}catch(e){await r.abort()}});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js')+require('./page').NODRAW,contentType:'text/javascript'}));
 await p.route('**/OrbitControls.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js'),contentType:'text/javascript'}));
 await p.goto('http://127.0.0.1:8765/audit.html',{timeout:180000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:150000});await p.waitForTimeout(2000);
 const axe=async()=>{await p.addScriptTag({path:__dirname+'/node_modules/axe-core/axe.min.js'});return p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','best-practice']})).violations.map(v=>v.id+':'+v.nodes.length+':'+v.nodes.map(n=>n.target.join(' ')).slice(0,2).join('|')))};
 const r={};
 r.ver=await p.evaluate(()=>document.getElementById('wlVer').textContent);
 // settings page in the main menu
 await p.click('#wlSet');await p.waitForTimeout(600);
 r.menuSet=await p.evaluate(()=>({n:document.querySelectorAll('#wlSetBody .tg').length,vis:!document.getElementById('wlSetBox').hidden,focus:document.activeElement.id}));
 await p.screenshot({path:S+`st_${TAG}_menuset.png`});r.axeMenuSet=await axe();
 // tab through: focus must stay inside the menu
 for(let i=0;i<14;i++)await p.keyboard.press('Tab');r.tabInside=await p.evaluate(()=>document.getElementById('welcome').contains(document.activeElement));
 await p.keyboard.press('Escape');await p.waitForTimeout(400);
 r.back=await p.evaluate(()=>({menu:!document.getElementById('wlMenu').hidden,setBack:document.querySelectorAll('#setBody .tg').length,focus:document.activeElement.id}));
 await p.click('#wlGo');await p.waitForTimeout(1500);
 // hamburger
 await p.click('#menuBtn');await p.waitForTimeout(300);
 r.ham=await p.evaluate(()=>({open:!document.getElementById('hamMenu').hidden,exp:document.getElementById('menuBtn').getAttribute('aria-expanded'),focus:document.activeElement.id}));
 await p.keyboard.press('ArrowDown');r.hamDown=await p.evaluate(()=>document.activeElement.id);
 await p.screenshot({path:S+`st_${TAG}_ham.png`});r.axeHam=await axe();
 await p.keyboard.press('Escape');r.hamEsc=await p.evaluate(()=>({open:!document.getElementById('hamMenu').hidden,focus:document.activeElement.id}));
 await p.click('#menuBtn');await p.waitForTimeout(200);await p.mouse.click(VW/2,VH/2);r.outside=await p.evaluate(()=>document.getElementById('hamMenu').hidden);
 // that tap may have landed on a group of pins, whose list then opens: close it as a visitor would
 if(await p.evaluate(()=>document.getElementById('nearby').open)){await p.keyboard.press('Escape');await p.waitForTimeout(300)}
 await p.click('#menuBtn');await p.click('#hmSet');await p.waitForTimeout(600);
 r.setPanel=await p.evaluate(()=>({open:!document.getElementById('settings').hidden,n:document.querySelectorAll('#settings .tg').length,focus:document.activeElement.id}));
 await p.screenshot({path:S+`st_${TAG}_setpanel.png`});r.axeSet=await axe();
 await p.evaluate(()=>{const c=document.getElementById('tilt');c.click()});r.tilt=await p.evaluate(()=>__W().state.tilt);
 await p.keyboard.press('Escape');await p.waitForTimeout(400);r.setClosed=await p.evaluate(()=>({open:!document.getElementById('settings').hidden,focus:document.activeElement.id}));
 await p.evaluate(()=>document.querySelector('[data-close=settings]')&&document.querySelector('[data-close=settings]').click());
 await p.click('#menuBtn');await p.click('#hmAbout');await p.waitForTimeout(600);r.about=await p.evaluate(()=>({open:!document.getElementById('about').hidden,ver:document.getElementById('aboutVer').textContent}));
 await p.evaluate(()=>document.querySelector('[data-close=about]').click());
 await p.click('#layersBtn');await p.waitForTimeout(300);r.layers=await p.evaluate(()=>[...document.querySelectorAll('#layers [role=tab]')].map(t=>t.textContent));
 await p.evaluate(()=>document.getElementById('tab-disp').click());r.carbonPane=await p.evaluate(()=>document.getElementById('pane-disp').innerText.slice(0,60));
 await p.evaluate(()=>document.querySelector('[data-close=layers]').click());
 // main menu via hamburger, then open the journey and check blur is off
 await p.click('#menuBtn');await p.click('#hmMain');await p.waitForTimeout(800);r.main=await p.evaluate(()=>!document.getElementById('welcome').hidden);
 await p.evaluate(()=>{const c=document.getElementById('tilt');});
 await p.click('#wlTour');await p.waitForTimeout(1500);r.tourTilt=await p.evaluate(()=>__W().state.tilt);
 console.log(TAG,JSON.stringify(r,null,1),errs);await b.close()})();
