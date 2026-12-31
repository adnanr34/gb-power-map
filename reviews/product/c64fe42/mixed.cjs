const source=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(source+`(async()=>{
mode='ok'
const rows=json('sol072').data.filter(x=>x.psrType==='Solar'&&x.startTime==='2026-03-17T11:30:00Z')
for(const pair of [rows,[...rows].reverse()]){
 const a=app('gb4')
 solar=pair.map(r=>[90,r.quantity,'Solar',(Date.parse('2026-03-17T13:00:00Z')-Date.parse(r.publishTime))/M])
 const l=await a.fetchLive(),h=await a.fetchHist(()=>{});a.run(l)
 console.log('pair shifted to 10:30',solar,'same time',a.sun(l),a.sun(a.frameAt(h,288)))
}
for(const lag of [180,240,241]){
 const a=app('gb4');solar=[[lag+15,100]]
 saved={at:Z(T),solarAt:Z(T-105*M),solar:1700}
 const l=await a.fetchLive(),h=await a.fetchHist(()=>{})
 console.log('lag',lag,a.sun(l),a.sun(a.frameAt(h,288)),'saved alone',a.sun(saved))
}
const a=app('gb4')
for(const offset of [5,10,15,20,30]){
 const at=Z(T-offset*M),solarAt=Z(T-15*M)
 console.log('target',at,'period start',solarAt,'result',a.sun({at,solarAt,solar:1700}))
}
})()`)
const h=readFile('../gb4/index.html')
function readFile(f){return require('fs').readFileSync(f,'utf8')}
const get=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)+1))
const run=Function(`let LIVE={at:'2026-12-31T11:55:00Z',sun:[[Date.parse('2026-12-31T10:45Z'),1600]]},liveSrc='direct',state={scen:'live'},syncUI=()=>{},update=()=>{},setMood=()=>{},liveMood=()=>{},DEG2=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
${get('function sunElUTC','// compact history')}
${get('function applyLive','// saved figures')}
let d={at:'2026-12-31T12:00:00Z',fuel:{WIND:9000},solar:null,solarAt:null,hist:{ws:{solar:[]}}}
console.log('held estimate at noon',sunOf({...LIVE,at:d.at}));applyLive(d,'saved');console.log('after saved fallback',sunOf(LIVE),liveSrc)`)
run()
