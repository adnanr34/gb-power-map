const source=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(source.replace('2026-12-31T12:00Z','2026-03-17T13:00Z')+`(async()=>{
mode='ok'
const rows=json('sol072').data.filter(x=>x.startTime==='2026-03-17T11:30:00Z'&&Date.parse(x.publishTime)<=T)
for(const pair of [rows,[...rows].reverse()]){
 const a=app('gb6')
 solar=pair.map(r=>[90,r.quantity,r.psrType,(T-Date.parse(r.publishTime))/M])
 const l=await a.fetchLive(),h=await a.fetchHist(()=>{});a.run(l)
 console.log('periods',solar,'live / latest replay [solar,off,on]',[l,a.frameAt(h,288)].map(x=>[a.sun(x),x.off,x.on]))
}
})()`)
