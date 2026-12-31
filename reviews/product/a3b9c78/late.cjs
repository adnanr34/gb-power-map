const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`(async()=>{
mode='all';change=(url,b)=>{if(url.includes('FUELINST'))for(const r of b.data||b){r.fuelType='WIND';r.generation=8000}return b}
const a=app('gb5'),e=a.extra
const log=(name,x)=>{a.run(x,!!x.replay);console.log(name,'off/on',x.off,x.on,'estimated offshore total',Math.round(a.SITES.filter(s=>s.t==='off').reduce((n,s)=>n+s.out,0)))}
solar=[[105,500,'Wind Offshore',60],[105,7500,'Wind Onshore',60]]
e.applyLive(await a.fetchLive(),'direct')
const live=e.get()
log('initial',live)
solar=[[105,7500,'Wind Offshore',5],[105,500,'Wind Onshore',5]]
const h=await a.fetchHist(()=>{}),r=a.frameAt(h,288)
log('latest replay',r);log('live after replay',live)
const b=app('gb5'),c=b.extra
c.applyLive({at:Z(T-5*M),fuel:{WIND:8000},on:7500,off:500,hist:null},'saved')
console.log('saved with no history',c.get().on,c.get().off)
solar=null; c.applyLive(await b.fetchLive(),'direct');console.log('after direct without split',c.get().on,c.get().off)
const d=app('gb5'),f=d.extra
f.applyLive({at:Z(T),fuel:{WIND:8000},on:7500,off:500,hist:{ws:{on:[[T-29*60*M,7500]],off:[[T-29*60*M,500]]}}},'saved')
console.log('stale saved wind top-level',f.get().on,f.get().off,'timed store',f.wsAt('on',T),f.wsAt('off',T))
})()`)
