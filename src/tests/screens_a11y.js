// Accessibility audit (axe, WCAG 2.1 AA) of every main screen, with the carbon service down: node screens_a11y.js width height tag [live.json]
const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';const[W,H,T,F]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:W,height:H},reducedMotion:'reduce'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('gbmap.liteAsked','1'));
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f)+(g==='three.min.js'?require('./page').NODRAW:''),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>F?r.fulfill({body:fs.readFileSync(F),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await p.goto('http://127.0.0.1:8765/audit.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 await p.evaluate(()=>{__W().renderer.render=()=>{}});await p.addScriptTag({path:__dirname+'/node_modules/axe-core/axe.min.js'});
 const axe=async n=>{await p.waitForTimeout(400);const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>v.id+': '+v.nodes.slice(0,2).map(n=>n.target).join(' | ')));console.log(n,v.length?JSON.stringify(v):'ok')};
 const ck=id=>p.evaluate(id=>document.getElementById(id).click(),id),find=q=>p.evaluate(q=>{const i=document.getElementById('q');i.value=q;i.dispatchEvent(new Event('input'));document.querySelector('#results [role=option]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},q);
 await axe('main menu');await ck('wlGo');await axe('map');
 await ck('mixTap');await axe('full mix');console.log('  carbon:',await p.evaluate(()=>document.querySelector('.citile')?.innerText.replace(/\s+/g,' ')));await p.screenshot({path:S+T+'_mix.png'});
 await p.evaluate(()=>__W().tourStart(0));await p.waitForTimeout(400);console.log('  journey closes the mix panel:',await p.evaluate(()=>document.getElementById('mixMore').hidden));await axe('journey');
 for(const[i,k,n]of[[5,0,'journey day'],[3,1,'journey machine'],[4,2,'journey countries'],[6,1,'journey kettle test'],[7,1,'journey ride'],[8,1,'journey street'],[9,1,'journey answer']]){await p.evaluate(([i,k])=>__W().tourGo(i,k),[i,k]);await p.waitForTimeout(3500);await axe(n)}
 await p.evaluate(()=>document.getElementById('tourMore').click());await axe('journey, read more');await p.evaluate(()=>document.querySelector('.tans .gw').click());await p.waitForTimeout(400);await axe('journey glossary');await p.keyboard.press('Escape');
 await p.evaluate(()=>__W().tourGo(8));await axe('journey end');await p.keyboard.press('Escape');await p.evaluate(()=>document.getElementById('tourClose')?.click());
 await find('hinkley');await axe('station card');console.log('  card:',await p.evaluate(()=>document.getElementById('card').innerText.replace(/\s+/g,' ').slice(0,300)));await p.keyboard.press('Escape');
 await ck('layersBtn');await p.evaluate(()=>{const c=document.getElementById('ciT');if(!c.checked)c.click()});await axe('layers with carbon map');await ck('layersBtn');
 await p.evaluate(()=>{const c=document.getElementById('cbT');c.checked=true;c.onchange({target:c})});await ck('mixTap');await axe('full mix, colour-blind palette');await ck('mixTap');
 await ck('rpBtn');await axe('24h replay');await p.evaluate(()=>document.getElementById('rpLive').click());
 await ck('tvBtn');await axe('text view');console.log('errors',JSON.stringify(errs));await b.close()})();
