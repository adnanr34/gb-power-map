const source=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(source+`(async()=>{
mode='ok'
for(let blank of [null,undefined,'','  ',0]){
 const a=app('gb4')
 solar=['Solar','Wind Offshore','Wind Onshore'].flatMap((k,i)=>[[15,blank,k],[75,300,k],[45,1400+i,k]])
 let l=await a.fetchLive(),h=await a.fetchHist(()=>{}),r=a.frameAt(h,288)
 console.log('blank',JSON.stringify(blank),[l.solar,a.sun(l),l.off,l.on],[a.sun(r),r.off,r.on],a.run(l).at(-1))
}
for(let [name,cache,answer,file] of [
 ['short',1800,[[75,700]],null],['empty',1800,[],null],['refused',1800,null,null],
 ['saved only',null,null,1700],['saved newer than short',null,[[195,100]],1700],
 ['saved newer than held',null,null,1700],
 ['unordered',null,[[45,900],[15,1350],[75,300]],null],
 ['revision latest first',null,[[15,1800,'Solar',1],[15,700,'Solar',5]],null],
 ['revision latest last',null,[[15,700,'Solar',5],[15,1800,'Solar',1]],null],
 ['expired',null,[[1696,1600]],null],['exactly28',null,[[1695,1600]],null]]){
 const a=app('gb4')
 a.run({at:Z(T),fuel:{},sun:cache?[[T,cache]]:name==='saved newer than held'?[[T-180*M,100]]:[]})
 solar=answer;saved=file?{solarAt:Z(T-15*M),solar:file,at:Z(T)}:null
 const l=await a.fetchLive(),h=await a.fetchHist(()=>{}),r=a.frameAt(h,288)
 console.log(name,'live',a.sun(l),'replay',a.sun(r),'series',l.sun)
}
const a=app('gb4')
for(let d of [5,10,15,16,20,720])console.log('lone midpoint minutes ahead',d,a.sun({at:Z(T),sun:[[T+d*M,1600]]}))
for(let d of [119,120,121,150,240])console.log('gap',d,[1000,9000].map(x=>a.sunAt([[T-60*M,500],[T+(d-60)*M,x]],T)))
for(let x of [0,1,99,100,2700]){a.SITES.forEach(s=>s.out=0);a.SITES.find(s=>s.name==='Coryton').out=x;console.log('leader',x,a.tBig()?.name)}
})()`)
