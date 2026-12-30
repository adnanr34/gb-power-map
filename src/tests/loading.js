// The page still opens, or says why not, when an outside service fails or never answers: node loading.js live.json
// The cases run together, with the drawing left out. About 45 seconds, most of it waiting for the slow message (30 s).
const {chromium}=require('playwright');const fs=require('fs');const {NODRAW}=require('./page');const LIVE=process.argv[2];
let fails=0;const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)};
const HOSTS={fonts:'fonts.googleapis.com',three:'cdnjs.cloudflare.com',orbit:'cdn.jsdelivr.net',elexon:'data.elexon.co.uk',saved:'raw.githubusercontent.com'};
const errs=[];
async function open(b,how){const p=await(await b.newContext({viewport:{width:448,height:900},hasTouch:true,reducedMotion:'reduce'})).newPage();const e=[];p.on('pageerror',x=>e.push(x.message));p.how=how;p.e=e;
 for(const[k,h]of Object.entries(HOSTS))await p.route('**/'+h+'/**',r=>{const w=p.how[k];if(w==='hang')return;if(w==='refuse')return r.abort();
  if(k==='three')return r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js')+NODRAW,contentType:'text/javascript'});
  if(k==='orbit')return r.fulfill({body:(p.how.fault?'THREE.Scene=function(){throw new Error("test fault")};':'')+fs.readFileSync(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js'),contentType:'text/javascript'});
  if(k==='saved')return r.fulfill({body:fs.readFileSync(LIVE),contentType:'application/json',headers:{'access-control-allow-origin':'*'}});return r.abort()});
 for(const h of['api.open-meteo.com','api.carbonintensity.org.uk'])await p.route('**/'+h+'/**',r=>r.abort());
 p.t0=Date.now();p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/index.html',{waitUntil:'commit'}).catch(()=>{});await p.waitForTimeout(700);return p}
const till=async(p,f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(f).catch(()=>false))return true;await p.waitForTimeout(200)}return false};
const opened=()=>!!document.getElementById('dock')&&!document.getElementById('loading');
const says=()=>{const f=document.getElementById('ldFail');return f&&f.getClientRects().length?f.innerText.replace(/\s+/g,' '):''};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const C={
  async 'fonts never answer: the map still opens'(p){return[await till(p,opened,50e3)]},
  async 'three.js refused: a message, and Try again works'(p){if(!await till(p,says,12e3))return[false];const t=await p.evaluate(says),bar=await p.evaluate(()=>document.querySelector('#loading .ldbar').getClientRects().length);p.how.three='';await p.click('#ldFail button',{timeout:5e3});return[/couldn’t load/.test(t)&&!bar&&await till(p,opened,50e3),t]},
  async 'three.js never answers: a message by 33 seconds'(p){const r=await till(p,says,34e3-(Date.now()-p.t0));return[r&&/longer than usual/.test(await p.evaluate(says)),await p.evaluate(says).catch(()=>'')]},
  async 'a fault inside the map: the message doesn’t blame the connection'(p){const r=await till(p,says,30e3);const t=await p.evaluate(says).catch(()=>'');return[r&&/couldn’t start: /.test(t),t]},
  async 'fonts that arrive late: labels are measured again'(p){if(!await till(p,opened,50e3))return[false,'did not open'];await p.evaluate(()=>{document.getElementById('wlGo').click()});await p.waitForTimeout(1500);
   const w=()=>p.evaluate(()=>{const e=[...document.querySelectorAll('.lb')].filter(e=>e.offsetWidth);return[e.length,document.fonts.check('600 14px Fredoka'),window.__reads]});await p.evaluate(()=>{const d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetWidth');window.__reads=0;Object.defineProperty(HTMLElement.prototype,'offsetWidth',{get(){if(this.classList.contains('lb'))window.__reads++;return d.get.call(this)}})});
   await p.waitForTimeout(600);const a=await p.evaluate(()=>window.__reads);await p.evaluate(()=>document.fonts.dispatchEvent(new Event('loadingdone')));await p.waitForTimeout(900);const b=await p.evaluate(()=>window.__reads);return[b-a>3,`${a} then ${b} measurements`]},
  async 'map controls refused: a message'(p){const r=await till(p,says,15e3);return[r&&/couldn’t load/.test(await p.evaluate(says)),await p.evaluate(says).catch(()=>'')]},
  async 'Elexon never answers: the saved figures are shown'(p){if(!await till(p,opened,50e3))return[false,'did not open'];const at=new Date(JSON.parse(fs.readFileSync(LIVE)).at).toLocaleTimeString('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'}),got=()=>p.evaluate(()=>document.querySelector('#glance').textContent.replace(/\s+/g,' '));for(let i=0;i<70;i++){if((await got()).includes(at))return[true,await got()];await p.waitForTimeout(200)}return[false,await got()]}};
 const H={fonts:{fonts:'hang'},three:{three:'refuse'},'three.js never':{three:'hang'},map:{orbit:'refuse'},Elexon:{elexon:'hang'},'a fault':{fault:1},'fonts that':{}};
 const how=n=>H[Object.keys(H).filter(k=>n.startsWith(k)).sort((a,b)=>b.length-a.length)[0]];
 // the three that open the whole map take turns, so they don't slow each other down
 const go=async n=>{const p=await open(b,{fonts:'refuse',...how(n)});const[r,x]=await C[n](p).catch(e=>[false,e.message.slice(0,160)]);ok(n,r,x||'');if(!/three|controls|fault/.test(n))errs.push(...p.e);await p.context().close()};
 const N=Object.keys(C).filter(n=>!process.argv[3]||n.includes(process.argv[3])),slow=N.filter(n=>/fonts|Elexon|three.js refused/.test(n));
 await Promise.all([...N.filter(n=>!slow.includes(n)).map(go),(async()=>{for(const n of slow)await go(n)})()]);
 console.log('failures',fails,'errors',JSON.stringify(errs));await b.close();process.exit(fails||errs.length?1:0)})();
