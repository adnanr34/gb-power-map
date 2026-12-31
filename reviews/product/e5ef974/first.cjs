const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`(async()=>{
mode='ok'
const kinds=['Solar','Wind Offshore','Wind Onshore'],triple=(v,p)=>kinds.map((k,i)=>[105,typeof v==='number'?v+i:v,k,p])
for(let rev of [false,true])for(let tail of ['none',null,'','  ',false]){
 const a=app('gb6');solar=[...triple(500,60),...triple(1700,5)];if(rev)solar.reverse();if(tail!=='none')solar.push(...triple(tail,1))
 let l=await a.fetchLive(),h=await a.fetchHist(()=>{}),r=a.frameAt(h,288)
 console.log('reversed',rev,'tail',JSON.stringify(tail),'raw',l.solar,'live/replay',[l,r].map(x=>[a.sun(x),x.off,x.on]))
}
for(let y of [false,true])for(let lag of [180,240,241]){
 const a=app('gb6');solar=[[lag+15,100]];if(y)solar.push([1455,50])
 saved={at:Z(T),solarAt:Z(T-105*M),solar:1700}
 const l=await a.fetchLive(),h=await a.fetchHist(()=>{})
 console.log(lag,a.sun(l),a.sun(a.frameAt(h,288)),a.extra.WS.solar)
}
saved=null;solar=triple(1600,30).map(([d,v,k,p])=>[90,v,k,p])
change=(url,b)=>{if(url.includes('FUELINST'))for(let r of b.data)r.startTime=Z(T-5*M);return b};const a=app('gb6'),e=a.extra,l=await a.fetchLive();e.applyLive(l,'direct')
const show=()=>[a.sun(e.get()),e.get().off,e.get().on]
console.log('held at noon',a.sun({...l,at:Z(T)}),show());e.applyLive({at:Z(T),fuel:{WIND:9000,NUCLEAR:4000,CCGT:3000},solar:null,solarAt:null,hist:{ws:{solar:[]}}},'saved');console.log('saved at noon',show(),e.WS)
for(let early of [0,11,12,16]){
 const x=app('gb6'),H={t0:T-75*M,n:16,step:5*M,ws:{solar:early===16?[]:[[T-(12-early)*5*M,1600]]}}
 console.log('missing steps',early,x.extra.sunMiss(H))
}
})()`)
