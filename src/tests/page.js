// Opens the built page for a test, with outside services blocked. Used by journey.js and beats.js.
// o: motion (keep animations), draw (draw 3D; off by default, which is much quicker), lite (2D map), live (a saved latest.json), wait (how long to let it load)
const {chromium}=require('playwright');const fs=require('fs');
// without drawing, the page also loads far quicker: the renderer is there, but asks the (software) graphics card for nothing
const NODRAW=';(()=>{const R=THREE.WebGLRenderer;THREE.WebGLRenderer=function(o){const r=new R(o);r.render=()=>{};return r}})();';
module.exports=async(W,H,o={})=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:W,height:H},hasTouch:W<900,reducedMotion:o.motion?'no-preference':'reduce'})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text()))p.errs.push(m.text().slice(0,300))});
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f)+(g==='three.min.js'&&!o.draw?NODRAW:''),contentType:'text/javascript'}));
 for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk'])await p.route('**/'+h+'/**',r=>r.abort());
 await p.route('**/raw.githubusercontent.com/**',r=>o.live?r.fulfill({body:fs.readFileSync(o.live),contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
 if(process.env.FONTS){const D=process.env.FONTS;await p.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:fs.readFileSync(D+'/fonts.css','utf8'),contentType:'text/css'}));await p.route('**/*.woff2',r=>r.fulfill({body:fs.readFileSync(D+'/f/'+r.request().url().split('/').pop()),contentType:'font/woff2',headers:{'access-control-allow-origin':'*'}}))}
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/audit.html',{timeout:90000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
 await p.evaluate(o=>{if(!o.draw)__W().renderer.render=()=>{};if(o.lite){const c=document.getElementById('liteT');c.checked=true;c.dispatchEvent(new Event('change'))}document.getElementById('wlGo').click()},o);
 // the pop-out is showing and nothing is moving
 // (and the reading time is treated as over, so labels open; pass slow to leave the clock alone)
 p.ready=(t=15000,slow)=>p.waitForFunction(()=>__W().SAY.on&&!__W().SAY.bye&&!__W().tw()&&!__W().FX.q,null,{timeout:t,polling:60}).then(()=>slow||p.evaluate(()=>{__W().SAY.r=99}).then(()=>true),()=>false);
 p.at=()=>p.evaluate(()=>__W().TOUR.i+'.'+__W().TOUR.k);p.go=async(i,k=0,src)=>{await p.evaluate(([i,k,src])=>{const w=__W();if(w.TOUR.i<0)w.tourStart(0);if(src)w.TOUR.src=src;w.tourGo(i,k)},[i,k,src]);return p.ready()};
 p.click$=s=>p.evaluate(s=>document.querySelector(s).click(),s);p.end=()=>b.close();
 let fails=0;p.ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)};p.fails=()=>fails;return p}
module.exports.NODRAW=NODRAW;
