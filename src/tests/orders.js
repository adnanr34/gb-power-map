// Grid instructions: a station running only because the grid told it to must never read "Not running".   node orders.js   (skips 3D drawing; quick)
// A stand-in for Elexon follows its rule: it returns only the instructions that START inside the time asked for.
const {chromium}=require('playwright');const fs=require('fs');let fails=0;const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,x)};
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 const NOW=Date.now(),M=6e4,Z=t=>new Date(t).toISOString().slice(0,19)+'Z',row=(u,a,z,mw,acc,n)=>({bmUnit:u,timeFrom:Z(NOW+a*M),timeTo:Z(NOW+z*M),levelFrom:mw,levelTo:mw,acceptanceTime:Z(Math.floor((NOW+acc*M)/M)*M),acceptanceNumber:n});
 const day=-24*60,BO=[row('T_KEAD-2',-85,3,380,-110,50),row('T_MRWD-1',-20,30,300,-40,70001),row('T_MRWD-1',-20,30,480,-40,70002),row('T_MRWD-1',-20,30,10,-60,90000),// the later of two accepted in the same minute wins
  row('T_COSO-1',-70,-10,460,-90,9),row('T_PEMB-11',day-60,day+20,350,day-80,7)];// one that's over, and one already in force when the replay's day began
 await p.addInitScript(()=>localStorage.setItem('gbmap.liteAsked','1'));
 for(const[g,f]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/'+f)+(g==='three.min.js'?require('./page').NODRAW:''),contentType:'text/javascript'}));
 await p.route(/open-meteo|carbonintensity|fonts\.g|raw\.githubusercontent/,r=>r.abort());
 await p.route('**/data.elexon.co.uk/**',r=>{const u=new URL(r.request().url()),q=u.searchParams,ids=q.getAll('bmUnit'),A=Date.parse(q.get('from')),B=Date.parse(q.get('to')),send=d=>r.fulfill({body:JSON.stringify(d),contentType:'application/json',headers:{'access-control-allow-origin':'*'}});
  if(u.pathname.includes('FUELINST')){const F={CCGT:860,NUCLEAR:4000,WIND:9000,BIOMASS:500},L=[];for(let t=Math.floor(NOW/3e5)*3e5,i=0;i<=288;i++,t-=3e5)for(const k in F)L.push({startTime:Z(t),fuelType:k,generation:F[k]});return send(u.pathname.includes('stream')?L:{data:L.slice(0,4)})}
  if(u.pathname.includes('/PN/')){const L=[];for(let t=Math.floor(A/18e5)*18e5;t<=B;t+=18e5)for(const i of ids)L.push({bmUnit:i,timeFrom:Z(t),timeTo:Z(t+18e5),levelFrom:0,levelTo:0});return send(L)}
  if(u.pathname.includes('/BOALF/'))return send(BO.filter(x=>ids.includes(x.bmUnit)&&Date.parse(x.timeFrom)>=A&&Date.parse(x.timeFrom)<=B));return r.abort()});
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/audit.html');await p.waitForFunction(()=>!document.getElementById('loading')&&__W().LIVE().units&&'T_KEAD-2' in __W().LIVE().units&&Date.now()-Date.parse(__W().LIVE().at)<6e5,null,{timeout:60000});
 const r=await p.evaluate(()=>{const w=__W(),U=w.LIVE().units,card=n=>{w.select({site:w.SITES.find(s=>s.name.includes(n))});return document.getElementById('card').textContent.replace(/\s+/g,' ')};return{U:['T_KEAD-2','T_MRWD-1','T_COSO-1'].map(k=>U[k]),k:card('Keadby'),c:card('Coryton')}});
 ok('an instruction that began 85 minutes ago still counts',r.U[0]===380,r.U[0]);ok('of two accepted in the same minute, the later one counts',r.U[1]===480,r.U[1]);ok('one that has ended doesn’t',r.U[2]===0,r.U[2]);
 ok('Keadby’s card says it’s running, and Coryton’s that it isn’t',!/Not running/.test(r.k)&&/380 MW/.test(r.k)&&/Not running/.test(r.c),r.k.slice(0,90));
 const h=await p.evaluate(async()=>{const w=__W();w.rpOpen();for(let i=0;i<150&&!(w.HIST.H&&w.HIST.H.u);i++)await new Promise(r=>setTimeout(r,100));const u=w.HIST.H&&w.HIST.H.u,k=u&&u.ids.indexOf('T_PEMB-11');return u&&[u.v[0][k],u.v[40][k]]});
 ok('the replay begins with the instructions already in force, and drops them when they end',h&&h[0]===350&&h[1]===0,String(h));
 console.log('errors',JSON.stringify(errs),'failures',fails);await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
