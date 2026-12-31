const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`const a=app('gb6'),e=a.extra, files=fs.readdirSync('.').filter(x=>/^f2026/.test(x)).sort()
let total=0,duplicate=0,blank=0,absent=0,missing=0,mismatch=0,offgrid=0,steps=0,failed=0,shift={5:[],20:[],120:[]},types=new Set()
for(let f of files){
 const t0=Date.parse(f.slice(1)+'T00:00Z'),day=json(f).filter(x=>x.startTime.startsWith(f.slice(1))),seen=new Map()
 e.natRows(day)
 for(const r of day){
  types.add(r.fuelType);total++
  if(!('generation' in r))absent++
  if(r.generation==null||String(r.generation).trim()==='')blank++
  let t=Date.parse(r.startTime);if(t%(5*M))offgrid++
  let k=[t,r.fuelType].join('|');if(seen.has(k))duplicate++;seen.set(k,r.generation)
  if(e.natFuel(t)[r.fuelType]!==r.generation)mismatch++
 }
 for(let t=t0;t<t0+1440*M;t+=5*M){
  steps++;if(!e.natFull(t))failed++
  for(let k of types)if(!seen.has(t+'|'+k))missing++
  const gas=x=>seen.get(x+'|CCGT')+seen.get(x+'|OCGT')
  for(let m in shift)if(t>=t0+m*M)shift[m].push(Math.abs(gas(t)-gas(t-m*M)))
 }
 console.log(f,day.length,seen.size)
}
console.log({total,steps,duplicate,blank,absent,missing,mismatch,offgrid,failed,types:[...types]})
for(let [m,x] of Object.entries(shift)){x.sort((a,b)=>a-b);console.log(m,'min pairs, mean, p95, max',x.length,x.reduce((a,b)=>a+b,0)/x.length,x[Math.floor(x.length*.95)],x.at(-1))}
`)
