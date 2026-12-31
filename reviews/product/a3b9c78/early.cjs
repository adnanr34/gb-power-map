const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),M=60000
const {sunAt,sunK,wsMerge}=Function('const DEG2=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+read('../gb5/src/parts/replay.js').split('// compact history')[0]+';return {sunAt,sunK,wsMerge}')()
const B=new Map(),days=new Set()
for(const f of fs.readdirSync('.').filter(x=>/^sol[0-9]/.test(x)))for(const r of JSON.parse(read(f)).data){
 const t=Date.parse(r.startTime)+15*M,p=Date.parse(r.publishTime)
 if(r.psrType!=='Solar'||r.quantity==null)continue
 if(!B.has(t))B.set(t,[])
 B.get(t).push([t,r.quantity,p]);if(p<t+15*M)days.add(r.startTime.slice(0,10))
}
let ts=[...B.keys()].sort((x,y)=>x-y),out=[]
for(let [i,t] of ts.entries()){
 if(!days.has(new Date(t).toISOString().slice(0,10))||sunK(new Date(t))<=0)continue
 let rows=ts.slice(i-56,i+1).filter(x=>x>=t-1665*M).flatMap(x=>B.get(x)).filter(x=>x[2]<=t).sort((a,b)=>a[2]-b[2])
 const truth=wsMerge(B.get(t))[0]?.[1],raw=sunAt([...new Map(rows.map(r=>[r[0],r])).values()].sort((a,b)=>a[0]-b[0]),t),clean=sunAt(wsMerge(rows),t)
 if(raw!=null&&clean!=null&&truth!=null)out.push([Math.abs(raw-truth),Math.abs(clean-truth)])
}
console.log('affected UTC dates',days.size,'paired daylight',out.length,'MAE before/after',[0,1].map(i=>out.reduce((a,x)=>a+x[i],0)/out.length),'improved',out.filter(([a,b])=>a>b).length,'worse',out.filter(([a,b])=>b>a).length)
