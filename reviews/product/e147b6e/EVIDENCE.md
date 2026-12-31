# Reproduction record · 30 December 2026

[Report](README.md) · [Input register](inputs.tsv) · [Prior archive](../v100/EVIDENCE.md)

This is a retrospective record of a read-only independent review. The owner authorised evidence storage after the review. No precommitted plan, per-start CSV, complete raw logs, screenshots or physical sessions are claimed. The original review verified inherited manifests from their own directories. The scripts below are the retained diagnostic snippets. Early attempts included a META scope error in the key probe and a sandboxed Chromium launch failure. The corrected probe and offline browser run succeeded. No tuning or visitor scores were used. Counts describe these samples only.

## Repeat in an isolated working directory

Use the exact three commits in the report. Export each tree into its seven-character directory (5fef071, e147b6e and bebe69d). Retrieve the named inputs from the TSV, preserving filename and checking SHA-256 before use. The 50 saved files use data commit URLs recovered from public push events. Raw remote files are not duplicated here. Availability of orphaned commits and byte stability of Elexon responses cannot be guaranteed. Record replacements separately. BMRS data © Elexon Limited copyright and database right 2026.

Save the code blocks below by heading and run each with Node.js from that working directory. Use only trusted source revisions. Browser checks require Playwright, Chromium and the listed r128 files. All application requests were intercepted. The browser script uses fixed time and programmatic clicks. This tests layout and wording, not physical touch accuracy.

- year.cjs and actual.cjs use AGWS in six-day requests. Keep the latest publication for each solar period and put observations at half-hour midpoints. Score the 32 of 50 saved copies with positive sunK at the national time against interpolation of subsequent observations. For 1 January through 29 December 2026 use available daylight midpoints. Missing periods were not added as reference observations. The fixed test admits period starts at least 160 minutes old. The sensitivity test uses publishTime of retained records, so earlier revisions may be absent. Neither reconstructs every historical network response. History window is 28 hours. Statistics in order are count, old and new mean absolute error, old and new maximum absolute error, worse count and better count.
- probe.cjs uses real candidate functions with a reduced gas fixture, mocked fetch, stubbed availability and final aggregation. Check omit, batch, all and valid outputs in both modes. Its final checks exercise saved solar and the generated legend. end.cjs supplies the earlier verified Keadby endpoint in memory, without regenerating a snapshot.
- ui.cjs and check.cjs exercise the saved Journey route and log wording and overflow. Separately inspect the South Humber PN files, deduplicating by unit, timeFrom, timeTo, levelFrom and levelTo. Compare first and last intervals and maximum absolute endpoints with the registration records.

## Monthly mean absolute error, fixed delay in MW

| Month | Available daylight periods | Main | Candidate |
|---|---:|---:|---:|
| Jan |482|883|783|
| Feb |528|953|793|
| Mar |720|1367|1024|
| Apr |829|1641|1252|
| May |848|1349|939|
| Jun |732|1121|849|
| Jul |1008|1320|908|
| Aug |904|1252|791|
| Sep |740|1196|763|
| Oct |625|1056|687|
| Nov |488|916|475|
| Dec |407|754|386|

## year.cjs

```js
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),M=60000,D=M*1440;
function get(v){return Function('const DEG2=Math.PI/180,clamp=(a,b,c)=>Math.max(b,Math.min(a,c));'+read(v+'/src/parts/replay.js').split('// compact history')[0]+';return {solarEst,sunK,sunAt:typeof sunAt==="function"?sunAt:null}')()}
const pre=get('5fef071'),post=get('e147b6e'),arr=fs.readdirSync('.'),map=new Map,pub=new Map;
for(let f of arr.filter(f=>/^sol\d/.test(f)))for(let r of JSON.parse(read(f)).data)if(r.psrType==='Solar'&&(!pub.has(r.startTime)||pub.get(r.startTime)<r.publishTime))pub.set(r.startTime,r.publishTime),map.set(Date.parse(r.startTime)+15*M,r.quantity)
let a=[...map].sort(([x],[y])=>x-y),Z=t=>new Date(t).toISOString().slice(0,16),sun=t=>post.sunK(new Date(t)),mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
console.log(a.length,Z(a[0][0]),Z(a.at(-1)[0]),a.filter(([t],i)=>i&&t-a[i-1][0]!==30*M).length)
function score(L,truth){let t=Date.parse(L.at),b=pre.solarEst(L),c=post.solarEst(L),x=Math.abs(b-truth),y=Math.abs(c-truth);return {t,dt:Z(t),truth,b,c,x,y,delta:y-x,k:sun(t)}}
function stats(S){return [S.length,...['x','y'].map(k=>mean(S.map(q=>q[k])).toFixed(2)),...['x','y'].map(k=>Math.round(Math.max(...S.map(q=>q[k])))),S.filter(r=>r.delta>0).length,S.filter(r=>r.delta<0).length]}
let snaps=arr.filter(f=>/^snap2/.test(f)).map(f=>JSON.parse(read(f))).map(L=>score(L,post.sunAt(a,Date.parse(L.at))))
for(let k of [0,.01,.03,.05])console.log(k,stats(snaps.filter(v=>v.k>k)))
console.log('dec',snaps.map(v=>[v.dt.slice(8),v.k.toFixed(2),...['truth','b','c'].map(k=>Math.round(v[k]))].join(' ')).join('\n'))
let year=[];
for(let i=60;i<a.length;i++){
 let [t,truth]=a[i]; if(t<Date.UTC(2026,0,1)||t>=Date.UTC(2026,11,30))continue;
 let j=i;while(a[j][0]-15*M>t-160*M)j--;
 let L={at:Z(t)+'Z',solarAt:Z(a[j][0]-15*M)+'Z',solar:a[j][1],sun:a.slice(i-65,j+1).filter(([ts])=>ts-15*M>=t-1680*M)};
 year.push(score(L,truth))
}
let day=year.filter(v=>v.k>0);console.log('annual',stats(day));for(let i=1;i<=12;i++)console.log(i,stats(day.filter(v=>+v.dt.slice(5,7)==i)))
console.log('worst worse',day.sort((a,b)=>b.delta-a.delta).slice(0,2));console.log('worst error',day.sort((a,b)=>b.y-a.y).slice(0,1))

```

## actual.cjs

```js
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),M=60000,D=M*1440;
function get(v){return Function('const DEG2=Math.PI/180,clamp=(a,b,c)=>Math.max(b,Math.min(a,c));'+read(v+'/src/parts/replay.js').split('// compact history')[0]+';return {solarEst,sunK,sunAt:typeof sunAt==="function"?sunAt:null}')()}
const pre=get('5fef071'),post=get('e147b6e'),arr=fs.readdirSync('.'),map=new Map,pub=new Map;
for(let f of arr.filter(f=>/^sol\d/.test(f)))for(let r of JSON.parse(read(f)).data)if(r.psrType==='Solar'&&(!pub.has(r.startTime)||pub.get(r.startTime)<r.publishTime))pub.set(r.startTime,r.publishTime),map.set(Date.parse(r.startTime)+15*M,r.quantity)
let a=[...map].sort(([x],[y])=>x-y),Z=t=>new Date(t).toISOString().slice(0,16),sun=t=>post.sunK(new Date(t)),mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
console.log(a.length,Z(a[0][0]),Z(a.at(-1)[0]),a.filter(([t],i)=>i&&t-a[i-1][0]!==30*M).length)
function score(L,truth){let t=Date.parse(L.at),b=pre.solarEst(L),c=post.solarEst(L),x=Math.abs(b-truth),y=Math.abs(c-truth);return {t,dt:Z(t),truth,b,c,x,y,delta:y-x,k:sun(t)}}
function stats(S){return [S.length,...['x','y'].map(k=>mean(S.map(q=>q[k])).toFixed(2)),...['x','y'].map(k=>Math.round(Math.max(...S.map(q=>q[k])))),S.filter(r=>r.delta>0).length,S.filter(r=>r.delta<0).length]}
let snaps=arr.filter(f=>/^snap2/.test(f)).map(f=>JSON.parse(read(f))).map(L=>score(L,post.sunAt(a,Date.parse(L.at))))
for(let k of [0,.01,.03,.05])console.log(k,stats(snaps.filter(v=>v.k>k)))
console.log('dec',snaps.map(v=>[v.dt.slice(8),v.k.toFixed(2),...['truth','b','c'].map(k=>Math.round(v[k]))].join(' ')).join('\n'))
let year=[];
for(let i=60;i<a.length;i++){
 let [t,truth]=a[i]; if(t<Date.UTC(2026,0,1)||t>=Date.UTC(2026,11,30))continue;
 let aa=a.slice(i-65,i+1).filter(([ts])=>ts-15*M>=t-1680*M&&Date.parse(pub.get(new Date(ts-15*M).toISOString().replace('.000','')) )<=t);if(!aa.length)continue;let j=a.indexOf(aa.at(-1));
 let L={at:Z(t)+'Z',solarAt:Z(a[j][0]-15*M)+'Z',solar:a[j][1],sun:aa};
 year.push(score(L,truth))
}
let day=year.filter(v=>v.k>0);console.log('annual',stats(day));for(let i=1;i<=12;i++)console.log(i,stats(day.filter(v=>+v.dt.slice(5,7)==i)))
console.log('worst worse',day.sort((a,b)=>b.delta-a.delta).slice(0,2));console.log('worst error',day.sort((a,b)=>b.y-a.y).slice(0,1))

```

## probe.cjs

```js
const fs=require('fs'),r=(p,a=1,b)=>fs.readFileSync('e147b6e/src/'+(p=='template'?'template.html':'parts/'+p+'.js'),'utf8').split('\n').slice(a-1,b).join('\n')
eval([r('bmu',2,2),r('replay',1,56),r('live',3,5),r('live',19,73),r('template',571,571),r('tour',27,29),r('tour',123,124),`
const META={bio:{c:"red"},gas:{c:"blue"}},state={scen:'live'},R={byType:{off:0,on:0,oth:0}},clamp=(n,l,h)=>Math.min(h,Math.max(l,n)),fmt=n=>Math.round(n)+'',avail=()=>1,finish=()=>{},DEG2=Math.PI/180
let LIVE,mode,now=Date.now(),SITES=Object.keys(BMU).filter(k=>BMU[k].some(u=>['T_COSO-1','T_KEAD-2','T_SHBA-3'].includes(u))).map(name=>({name,t:'gas',mw:800}));console.log(SITES)
const fetch=async url=>{let ids=new URL(url).searchParams.getAll('bmUnit'),bo=url.includes('BOALF');return {ok:!(bo&&(mode=='all'||mode=='batch'&&ids.includes('T_COSO-1'))),status:503,json:async()=>bo?[]:ids.filter(u=>mode!=='omit'||!['T_COSO-1','T_SHBA-3'].includes(u)).map(bmUnit=>({bmUnit,timeFrom:new Date(now-60000).toISOString(),timeTo:new Date(now+60000).toISOString(),levelFrom:0,levelTo:0}))}}
;(async()=>{for(mode of ['omit','batch','all','valid']){
let res=await fetchUnits(new Date(now)).catch(()=>null),fuel={CCGT:mode=='omit'?3000:0},H={t0:now,step:300000,n:1,f:{CCGT:[fuel.CCGT]},ws:{},u:null}
try{let {pn,bo,off}=await unitRows((ds,q)=>fetch(API+'/'+ds+'?'+q).then(r=>r.ok?r.json():Promise.reject()));H.u={...histUnits(pn,bo,now,1,H.step),off}}catch{}
LIVE={at:new Date(now).toISOString(),fuel,units:res?.U,unitsOff:res?.off}
for(VIEW of [null,frameAt(H,0)]){liveDispatch();console.log(mode,!!VIEW,SITES.map(s=>[s.name,s.units,offNow(s)]))}
}
const L=JSON.parse(fs.readFileSync(fs.readdirSync('.').find(f=>f.startsWith('snap2026-12-22')&&f.includes('11'))));console.log(L.at,solarEst(L),solarEst({...L,solar:null,solarAt:null}))
SITES=[{t:'bio',out:100},{t:'gas',out:29900},{t:'bat',out:90}];R.byType={bio:100,gas:29900};const META={bio:{c:'red'},gas:{c:'blue'}};console.log(lightSites(),vFlow())
})()
`].join('\n'))

```

## end.cjs

```js
const fs=require('fs'),L=JSON.parse(fs.readFileSync('bebe69d/reviews/product/v100/snapshot-1119.json')),H=L.hist,U=H.u;
eval('const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),DEG2=Math.PI/180;'+fs.readFileSync('e147b6e/src/parts/replay.js','utf8').split('\n').slice(0,56).join('\n')+`
let i=U.ids.indexOf("T_KEAD-2");for(let j of [0,1]){for(let k of [H.n-1,H.n-2]){let d=frameAt(H,k);console.log(d.at,d.unitsAt,d.units['T_KEAD-2'],d.filled)}let row=U.v.at(-1).slice();row[i]=672;U.v.push(row);U.end=H.t0+(H.n-1)*H.step}
console.log(L.at,L.unitsAt,L.units['T_KEAD-2'])
`)

```

## ui.cjs

```js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});try{
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});p.on('pageerror',e=>console.log(e.message));await p.clock.setFixedTime(new Date('2026-12-30T12:08:00Z'))
await p.route('**/*',r=>{const u=r.request().url(),path=u.endsWith('index.html')?'e147b6e/index.html':u.includes('three.min')?'three.js':u.includes('OrbitControls')?'orbit.js':u.includes('live.json')?'bebe69d/reviews/product/v100/snapshot-1119.json':null;return path?r.fulfill({path}):r.abort()})
await p.goto('https://local.test/index.html');const step=async s=>{await p.evaluate(s=>document.querySelector(s)?.click(),s);await p.waitForTimeout(650);console.log(s,await p.evaluate(()=>[tsay.innerText.slice(0,420),tsay.scrollHeight-tsay.clientHeight,...[...tsay.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>x.id||x.innerText).slice(-6)]))};
for(const s of ['#tourBtn','#townEx','#tourNext','[data-guess="gas"]'])await step(s)
for(const [width,height] of [[320,640],[844,390],[390,844]]){await p.setViewportSize({width,height});await step('#nothing')}
await step('#tourNext')
}finally{await b.close()}})()

```

## check.cjs

```js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});try{
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});p.on('pageerror',e=>console.log(e.message));await p.clock.setFixedTime(new Date('2026-12-30T12:08:00Z'))
await p.route('**/*',r=>{const u=r.request().url(),path=u.endsWith('index.html')?'e147b6e/index.html':u.includes('three.min')?'three.js':u.includes('OrbitControls')?'orbit.js':u.includes('live.json')?'bebe69d/reviews/product/v100/snapshot-1119.json':null;return path?r.fulfill({path}):r.abort()})
await p.goto('https://local.test/index.html');const step=async s=>{await p.evaluate(s=>document.querySelector(s)?.click(),s);await p.waitForTimeout(650);console.log(s,await p.evaluate(()=>[innerWidth,tsay.innerText.slice(0,24),tsay.scrollHeight-tsay.clientHeight,...[...tsay.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>x.id||x.innerText).slice(-1)]))};
for(const s of ['#tourBtn','#townEx','#tourNext','[data-guess="gas"]'])await step(s)
for(const [width,height] of [[320,640],[844,390],[390,844]]){await p.setViewportSize({width,height});await step('#nothing')}
await step('#tourNext')
}finally{await b.close()}})()

```
