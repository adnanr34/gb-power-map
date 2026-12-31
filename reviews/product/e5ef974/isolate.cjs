const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`const a=app('gb6'),e=a.extra
const H={t0:T-1440*M,n:289,step:5*M,f:{CCGT:Array(289).fill(4000),WIND:Array(289).fill(8000),NUCLEAR:Array(289).fill(3000)},ws:{solar:[[T-150*M,500],[T-30*M,1700]],off:[[T-150*M,900],[T-30*M,7000]]}}
H.f.CCGT[270]=null;e.wsKeep(H)
const state=()=>JSON.stringify([e.WS,Object.entries(e.NAT).map(([k,v])=>[k,[...v]])]),before=state()
for(let i=0;i<1000;i++){const r=a.frameAt(H,i*71%289);a.sun(r);e.wsKeep(r)}
const r=a.frameAt(H,270)
console.log('1000 steps unchanged',state()===before,'computed solar, wind, gas',r.solar,r.off,r.fuel.CCGT,'raw gas',e.NAT.CCGT.get(T-90*M),'solar points',e.WS.solar.length)
for(const p of [30.001,30,29.999])console.log('published minutes ago, ends 30 minutes ago',p,e.histWS([{startTime:Z(T-60*M),quantity:4321,psrType:'Solar',publishTime:Z(T-p*M)}]).solar)
for(let d of [119,120,121,150,240])console.log('gap',d,[1000,9000].map(x=>a.sunAt([[T-60*M,500],[T+(d-60)*M,x]],T)))
for(let n of [0,1,11,12,16])console.log('missing',n,app('gb6').extra.sunMiss({t0:T-75*M,n:16,step:5*M,ws:{solar:n===16?[]:[[T-(12-n)*5*M,1500]]}}))
const s=json('wind-single.json'),c=app('gb6').extra;c.applyLive(s,'saved')
console.log('from python single',s.offAt,s.offPub,s.onAt,s.onPub,c.get().off,c.get().on)
c.applyLive({at:Z(T+5*M),fuel:s.fuel},'direct');console.log('next direct',c.get().off,c.get().on)
const d=app('gb6').extra;d.applyLive({at:Z(T-40*M),fuel:{CCGT:2500,WIND:3000,NUCLEAR:3200}},'direct')
d.natRows([{startTime:Z(T),fuelType:'WIND',generation:9000},{startTime:Z(T),fuelType:'NUCLEAR',generation:3500}]);console.log('gas omitted when previously seen',Z(d.natWhen(T)))
for(const order of [[9000,700],[700,9000]]){
 const b=app('gb6').extra;for(const q of order)b.natPut('CCGT',T,q,T+M)
 console.log('national separate equal publication',order,b.natOne('CCGT',T))
}
`)
