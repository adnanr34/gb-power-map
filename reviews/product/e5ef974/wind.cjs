const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`(async()=>{
const old=[[105,500,'Wind Offshore',60],[105,7500,'Wind Onshore',60]],fresh=[[105,7500,'Wind Offshore',5],[105,500,'Wind Onshore',5]]
for(mode of ['all','ok','omit'])for(let first of ['live','history']){
 const a=app('gb6'),e=a.extra
 change=(url,b)=>{if(url.includes('FUELINST'))for(const r of b.data||b)if(r.fuelType==='WIND')r.generation=8000;return b}
 const live=async()=>{e.applyLive(await a.fetchLive(),'direct');return e.get()},hist=async()=>a.frameAt(await a.fetchHist(()=>{}),288)
 const out=x=>{a.run(x,!!x.replay);return [x.off,x.on,Math.round(a.SITES.filter(s=>s.t==='off').reduce((n,s)=>n+s.out,0)),Object.keys(x.units||{}).length]}
 solar=old;const x=await(first==='live'?live():hist()),before=out(x)
 solar=fresh;const y=await(first==='live'?hist():live())
 console.log(mode,first,'before',before,'first after',out(x),'second',out(y))
}
for(let reverse of [0,1]){
 const e=app('gb6').extra
 for(const v of reverse?[9000,700]:[700,9000])e.wsKeep({ws:{solar:[[T-90*M,v,T-M]],on:[[T-90*M,v,T-M]]}})
 console.log('tie',reverse,e.WS)
}
for(const age of [null,105,1695,1755]){
 const e=app('gb6').extra
 const d={at:Z(T-5*M),fuel:{CCGT:3000,WIND:8000,NUCLEAR:4000},off:500,on:7500}
 if(age)Object.assign(d,{offAt:Z(T-age*M),onAt:Z(T-age*M),offPub:T-M,onPub:T-M})
 e.applyLive(d,'saved');e.applyLive({at:Z(T),fuel:d.fuel},'direct')
 console.log('wind age minutes from start',age,e.get().off,e.get().on)
}
})()`)
