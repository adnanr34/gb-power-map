const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`(async()=>{
mode='ok';solar=[[45,1400],[15,1700]]
const stamp=x=>x?[x.at.slice(11,16),x.fuel.CCGT??'missing',x.fuel.BIOMASS??'-'].join('/'):'none'
for(const [key,[rows,s]] of Object.entries(json('cases.json'))){
 const a=app('gb6'),b=app('gb6'),e=a.extra,w=b.extra
 change=(url,body)=>url.includes('FUELINST')?(Array.isArray(body)?rows:{data:rows}):body
 let l,h,hs,ss
 try{l=await a.fetchLive()}catch(err){if(!String(err).includes('no complete'))throw err}
 try{h=await a.fetchHist(()=>{})}catch(err){if(!String(err).includes('no history'))throw err}
 if(s){w.applyLive(s,'saved');ss=w.get();hs=w.histTrim(s.hist)}
 const frame=(app,H)=>H&&app.frameAt(H,H.n-1)
 console.log(key,'live',stamp(l),'replay',h?.n,stamp(frame(a,h)),'saved',stamp(ss),'saved history',hs?.n,stamp(frame(b,hs)))
 if(key==='gap')console.log('inside gap',stamp(a.frameAt(h,h.n-2)),stamp(b.frameAt(hs,hs.n-2)))
 if(key==='lead')console.log('first',a.frameAt(h,0).at,b.frameAt(hs,0).at)
}
for(const blank of [null,'','  ','omit','no field',0]){
 const a=app('gb6'),e=a.extra
 e.applyLive({at:Z(T-5*M),fuel:{CCGT:11000,NUCLEAR:4000,WIND:7000}},'direct')
 change=(url,b)=>{if(!url.includes('FUELINST'))return b;let rows=b.data;if(blank==='omit')rows.shift();else if(blank==='no field')delete rows[0].generation;else rows[0].generation=blank;return b}
 e.applyLive(await a.fetchLive(),'direct')
 console.log('refresh',JSON.stringify(blank),stamp(e.get()))
}
})()`)
