const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),T=Date.parse('2026-12-31T12:00Z'),M=60000,Z=t=>new Date(t).toISOString();
function app(root){
 const h=read('../'+root+'/index.html'),part=(a,b)=>{let i=h.indexOf(a),j=h.indexOf(b,i+1);if(i<0||j<0)throw Error(a+' '+b);return h.slice(i,j)},line=a=>part(a,'\n');
 const base=[line('const DEG2='),line('const fmt='),line('const clamp='),part('const TYPES={','const NODES='),part('const RAW=[','const CITIES='),line('const BMU='),line('const avail='),part('function finish(other)','nodeList.forEach(n=>{n.gen')+'}',part('let LIVE=SNAP','function liveStatus()'),part('let VIEW=null;const HIST','/* replay bar */'),line('const offNow='),line('const beaRest='),line('const restWord='),line('const tDay='),line('const tWhen='),line('const SAVED_URL='),line('async function fetchSaved()')].join('\n');
 const more=root=='gb6'?[line('function applyLive('),'const syncUI=()=>{},update=()=>{},setMood=()=>{},liveMood=()=>{};',line('const tBig='),line('const tIs='),part('const kindOf=s=>','const VOLTS='),part('const SRCS={','const SRC_N='),line('const srcCol='),part('function tMix()','/* ---------- small pictures'),part('function tourStreams(on)','const _trm=')].join('\n'):'';
 const pre=`const SNAP={},state={scen:'live'},R={},TOUR={streams:{P:[],m:{setColorAt(){}}}},FX={cur:{streams:true}},order=[],tourTo=()=>[0,0],groundY=()=>0,hash=()=>0,tourHalo=()=>{},THREE={Color:class{set(v){return v}}};`;
 return Function('fetch','Date','setTimeout',pre+base+'\n'+more+`
 const SITES=RAW.map(([t,name,x,z,mw,m])=>({t,name,x,z,mw,...m})),META={...TYPES,oth:{c:'#ccc'}},tWindCol=TYPES.off.c;
 return {extra:typeof WS==='undefined'?null:{...(typeof NAT==='undefined'?{}:{NAT,natPut,natRows,natOne,natFull,natWhen,natFuel,histTrim,fromStore,STORE}),WS,wsKeep,wsMerge,wsAt,histWS,sunMiss,histFuel,applyLive:typeof applyLive==='function'?applyLive:null,get:()=>LIVE},tBig:typeof tBig=='function'?tBig:null,SITES,BMU,fetchLive,fetchHist,frameAt,solarEst,sunAt,sun:typeof sunOf=='function'?sunOf:solarEst,
 run(L,replay=false){LIVE=L;liveSrc='direct';VIEW=replay?L:null;liveDispatch();
 let a=SITES.filter(s=>BMU[s.name]),b=a.filter(s=>!s.units||s.units[2]!==s.units[1]),bad=b.filter(s=>/Not running/.test(offNow(s))||isRest(s)&&restWord(s)==='resting');
 let sample=['Coryton','South Humber'].map(n=>{let s=a.find(s=>s.name.startsWith(n));return [s.units,offNow(s),isRest(s)]});
 return [a.length,b.length,bad.length,sample,isPast(),tWhen(),tDay(),R.solNone]},
 key(sites){SITES.splice(0,SITES.length,...sites);tourStreams(true);const S=TOUR.streams;return [vFlow(),S.K.map(k=>[k,S.P.filter(p=>p.c===srcCol(k)).length,S.P.filter((p,i)=>i%5===0&&p.c===srcCol(k)).length])]} }`)(mock,class extends Date{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}},f=>f())
}
let change=(u,b)=>b,mode,solar=[],saved=null;
async function mock(url){
 let u=new URL(url),ids=u.searchParams.getAll('bmUnit'),fail=mode.includes('pn')?'PN':'BOALF',body;
 if(url.includes('raw.githubusercontent'))body=saved;
 else if(url.includes('FUELINST')){const rows=Array.from({length:289},(_,i)=>({fuelType:'CCGT',generation:mode.includes('zero')?0:3000,startTime:Z(T-i*5*M)}));body=url.includes('stream')?rows.flatMap(r=>[r,{...r,fuelType:'NUCLEAR',generation:4000},{...r,fuelType:'WIND',generation:7000}]):{data:[rows[0],{...rows[0],fuelType:'NUCLEAR',generation:4000},{...rows[0],fuelType:'WIND',generation:7000}]}}
 else if(url.includes('wind-and-solar'))body=solar&&{data:solar.map(([d,quantity,psrType='Solar',pub=null])=>({startTime:Z(T-d*M),quantity,psrType,publishTime:pub===null?undefined:Z(T-pub*M)}))};
 else if(ids.length){
 if(url.includes('/'+fail+'/')&&(mode.includes('all')||mode.includes('one')&&ids.includes('T_COSO-1')))throw Error('refused');
 body=url.includes('/BOALF/')?[]:ids.filter(x=>mode!='omit'||!['T_COSO-1','T_SHBA-3'].includes(x)).map(bmUnit=>({bmUnit,timeFrom:Z(T-2*864e5),timeTo:Z(T+864e5),levelFrom:0,levelTo:0}))}
 body=change(url,body);return {ok:!!body,json:async()=>body}
}
(async()=>{for(const root of ['gb5','gb6']){
 let a=app(root);console.log(root,a.SITES.length,new Set(Object.values(a.BMU).flat()).size)
 for(mode of ['ok','omit','one','onepn','all','allpn','allzero','allpnzero','onezero']){
 a=app(root);let l=await a.fetchLive(),h=await a.fetchHist(()=>{}),r=a.frameAt(h,287)
 for(const [tag,x] of [['direct',l],['replay',r]])console.log(mode,tag,JSON.stringify(a.run(x,tag==='replay')))
 if(root=='gb6'&&fs.existsSync(mode+'.json')){let s=json(mode+'.json');console.log(mode,'saved',JSON.stringify(a.run(s)),JSON.stringify(a.run(a.frameAt(s.hist,287),true)))}
 }
 const obs=json('feb').data.filter(x=>x.psrType=='Solar').sort((a,b)=>a.publishTime.localeCompare(b.publishTime)),m=new Map(obs.map(x=>[Date.parse(x.startTime)+15*M,x.quantity])),series=[...m].sort((a,b)=>a[0]-b[0])
 for(let hm of ['10:15','10:45','12:15']){let t=Date.parse('2026-02-15T'+hm+'Z'),sun=series.filter(([x])=>x-15*M>=t-1680*M&&x-15*M<=t-160*M);console.log(hm,a.sunAt(sun,t),m.get(t))}
 if(root=='gb5')continue
 for(let age of [19.999,20,21,290,600])console.log('age',age,a.run({at:Z(T-age*M),fuel:{}}).slice(4))
 mode='ok';for(solar of [null,[[45,1400],[15,null]],[[15,1700]],[[45,1400],[15,1700]]]){
 a=app(root);let l=await a.fetchLive(),h=await a.fetchHist(()=>{});console.log('sun',solar,a.sun(l),[288,287,144,120].map(i=>a.sun(a.frameAt(h,i))),a.sun({...l,at:Z(T+8*60*M)}))}
 for(const d of [1,27,28,29]){a=app(root);const v=[[T-(d+1)*60*M,700],[T-d*60*M,900]];console.log('h',d,a.sun({at:Z(T),sun:v}),a.sun(a.frameAt({t0:T,n:1,step:300000,f:{},ws:{solar:v}},0)))}
 for(const s of [{sun:[],hist:{ws:{solar:[[T,1200]]}}},{sun:[[T,1300]],hist:{ws:{solar:[[T-M,1100]]}}},{sun:[[T-M,1300]],solarAt:Z(T-15*M),solar:1700}])console.log('newest',app(root).sun({at:Z(T),...s}))
 for(let data of [{gas:29900,bio:100,bat:90},{gas:30000,ic:21,sol:20,hyd:21,bat:21,on:21,off:21,nuc:21,bio:21},{gas:5000,ic:-200,bat:-80,sol:0}])console.log(a.key(Object.entries(data).map(([t,out])=>({t,out,x:1,z:1}))))
}})()
