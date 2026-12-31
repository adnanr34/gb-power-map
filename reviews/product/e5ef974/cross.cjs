const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`const a=app('gb6'),e=a.extra
saved={at:Z(T-10*M),fetched:Z(T),fuel:{CCGT:6500,WIND:4200,NUCLEAR:3200}}
const row={startTime:saved.at,fuelType:'CCGT',generation:5200,publishTime:Z(T-2*M)}
for(const reverse of [false,true]){
 const x=app('gb6').extra
 if(reverse)x.natRows([row])
 x.wsKeep(saved)
 if(!reverse)x.natRows([row])
 console.log('older saved content timestamped by fetch',reverse,x.natFuel(T-10*M))
 x.natRows([{...row,publishTime:Z(T+M)}])
 console.log('publication later than fetch',x.natFuel(T-10*M))
}
e.wsKeep(saved)
for(let age of [5,10,15,20,25,30]){
 let t=T-10*M+age*M
 e.natPut('WIND',t,7000);e.natPut('NUCLEAR',t,3500)
 const prior=e.fromStore({},e.natWhen(t));e.wsKeep(prior)
 console.log(age,prior.at,prior.fuel.CCGT,e.NAT.CCGT.size)
}
`)
