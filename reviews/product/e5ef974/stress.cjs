const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`const a=app('gb6'),e=a.extra
let seed=35719,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=x=>x[Math.floor(rand()*x.length)]
let wrong=0,changes=0
for(let i=0;i<5000;i++){
 const rows=[],expected={off:new Map,on:new Map,solar:new Map}
 for(let j=0;j<24;j++){
 const k=pick(['off','on','solar']),t=T-pick([60,90,120,150,240,300])*M,p=t+pick([0,29,30,33,45,55])*M,v=pick([null,false,'','  ',0,Math.floor(rand()*11000)])
 rows.push({startTime:Z(t),publishTime:Z(p),psrType:{off:'Wind Offshore',on:'Wind Onshore',solar:'Solar'}[k],quantity:v})
 if(p<t+30*M||typeof v!=='number')continue
 let prev=expected[k].get(t)
 if(!prev||p>prev[2]||p===prev[2]&&v>prev[1])expected[k].set(t,[t+15*M,v,p])
 }
 const w=e.histWS(rows),u=e.histWS(rows.reverse())
 if(JSON.stringify(w)!==JSON.stringify(u))changes++
 for(let k in w)if(JSON.stringify(w[k])!==JSON.stringify([...expected[k].values()].sort((a,b)=>a[0]-b[0])))wrong++
}
console.log('5000 single responses, 120000 rows, reverse differences',changes,'series mismatches',wrong)
const obs=new Map(),ties=new Set()
for(const f of fs.readdirSync('.').filter(x=>/^sol[0-9]/.test(x)))for(const r of json(f).data){
 const key=r.psrType+r.startTime+r.publishTime
 if(obs.has(key)&&obs.get(key)!==r.quantity)ties.add(key)
 obs.set(key,r.quantity)
}
console.log('archive conflicting same publication keys',ties.size)
`)
