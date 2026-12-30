// The day slider never moves while it's in use, so the clock lands where the pointer is: node slider.js   (skips 3D drawing; quick)
// Real figures that moved it on v0.20.1, and a made-up day whose three biggest sources keep swapping between short and long names. Mouse, finger, arrow keys, playing, 2D, large text.
const open=require('./page');const fs=require('fs');(async()=>{let bad=0;const D=__dirname+'/fixtures/',ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,x)};
 // every half hour the leaders change: gas, wind, hydro (short), then biomass, nuclear, imports (long)
 const s=JSON.parse(fs.readFileSync(D+'six-sources.json')),h=s.hist;for(const k in h.f)h.f[k]=h.f[k].map((_,i)=>{const long=Math.floor(i/6)%2;return({CCGT:long?900:15000,WIND:long?800:9000,NPSHYD:long?500:7000,BIOMASS:long?15000:900,NUCLEAR:long?9000:800,INTFR:long?7000:0})[k]||0});
 fs.mkdirSync(__dirname+'/out',{recursive:true});const swap=__dirname+'/out/swap.json';fs.writeFileSync(swap,JSON.stringify(s));
 const jobs=[[1280,800,D+'day-shift.json'],[1280,800,swap],[1280,800,swap,{lite:true}],[1920,1080,D+'day-shift.json'],[768,1024,swap],[390,844,swap],[384,726,swap],[320,640,swap],[844,390,swap],[1280,800,swap,{big:24}],[390,844,swap,{big:20}]];
 await Promise.all([0,1,2].map(async()=>{while(jobs.length){const[W,H,live,o={}]=jobs.shift(),n=`${W}x${H} ${live===swap?'swapping':'real'}${o.lite?' 2D':''}${o.big?' text '+o.big:''}:`,p=await open(W,H,{live,...o});
  if(o.big){const c=await p.context().newCDPSession(p);await c.send('Page.setFontSizes',{fontSizes:{standard:o.big}})}
  await p.go(5);const box=()=>p.evaluate(()=>{const r=document.getElementById('dayR').getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10)}),same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<=.5);
  // what the clock, the map and the slider each say
  const says=()=>p.evaluate(()=>{const w=__W(),D=w.DAY,t=new Date(D.H.t0+D.i*D.H.step),c=t.toLocaleTimeString('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'});return{at:D.i/(D.H.n-1),agree:document.getElementById('dayT').textContent.endsWith(c)&&+document.getElementById('dayR').value===D.i&&!!w.VIEW()&&Date.parse(w.VIEW().at)===+t&&document.getElementById('dayR').getAttribute('aria-valuetext').includes(c)}});
  await p.evaluate(()=>document.getElementById('dayR').scrollIntoView({block:'nearest'}));for(const s of await p.evaluate(()=>[...document.querySelectorAll('[data-stop]')].map(b=>b.dataset.stop))){await p.click$(`[data-stop="${s}"]`);await p.waitForTimeout(60)}
  const b=await box(),moved=[],y=b[1]+b[3]/2,X=k=>b[0]+12+(b[2]-24)*k;let c=null;const touch=W<900;if(touch){c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:X(.9),y}]})}else{await p.mouse.move(X(.9),y);await p.mouse.down()}
  for(let k=.86;k>=.2-1e-9;k-=.06){if(touch)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:X(k),y}]});else await p.mouse.move(X(k),y);await p.waitForTimeout(150);const r=await box();if(!same(b,r))moved.push(r.join())}
  if(touch)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.mouse.up();await p.waitForTimeout(350);const e=await says();
  ok(n+(touch?' finger':' mouse')+' lands where it points, and nothing moves',!moved.length&&Math.abs(e.at-.2)<.012&&e.agree&&same(b,await box()),`${e.at.toFixed(3)} agree ${e.agree} moved ${moved.length} ${moved[0]||''} from ${b.join()}`);
  await p.evaluate(()=>document.getElementById('dayR').focus());const i0=await p.evaluate(()=>__W().DAY.i),km=[];for(let k=0;k<8;k++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(170);if(!same(b,await box()))km.push(k)}
  const k=await p.evaluate(()=>[__W().DAY.i,document.activeElement.id]);ok(n+' arrow keys keep it still, and keep the focus',!km.length&&k[0]===i0+8&&k[1]==='dayR'&&(await says()).agree,k.join()+' moved '+km.length);
  if(!o.big){await p.click$('#dayBtn');const pm=[];for(let k=0;k<6;k++){await p.waitForTimeout(400);if(!same(b,await box()))pm.push(k)}ok(n+' it stays still while the day plays',!pm.length,'moved '+pm.length)}
  if(p.errs.length)ok(n+' no errors',false,p.errs.join(' '));await p.end()}}));
 console.log('problems',bad);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
