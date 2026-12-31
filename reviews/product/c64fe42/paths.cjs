const source=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(source+`(async()=>{
const a=app('gb4');mode='ok';solar=null;
for(const [label,live,hist] of [
 ['partial',{sun:[[T,1800]]},[]],
 ['newer saved single only',{},[]],
 ['newer saved history',{sun:[[T-300*M,150]]},[[T,1900]]],
 ['stale saved history',{},[[T-30*60*M,1200],[T-29*60*M,1000]]],
 ['empty response recovers',{},[]]]){
 a.run({at:Z(T),fuel:{},...live})
 solar=label.startsWith('partial')?[[75,700]]:null
 saved={at:Z(T),solarAt:Z(T-15*M),solar:label==='newer saved single only'?1700:null,hist:{ws:{solar:hist}}}
 if(label==='empty response recovers')saved=null
 let l=await a.fetchLive(),h=await a.fetchHist(()=>{})
 console.log(label,'live/replay',a.sun(l),a.sun(a.frameAt(h,288)))
 if(!saved){a.run(l);solar=[[15,1700]];console.log('recovered',a.sun(await a.fetchLive()))}
}
let s=json('one.json'),r=a.frameAt(s.hist,287);
for(const l of [s,r]){const check=()=>a.SITES.find(x=>x.name==='Coryton').out;a.run(l,!!l.replay);console.log('with failed batch marker',check(),l.unitsOff.length);a.run({...l,unitsOff:[]},!!l.replay);console.log('without marker',check())}
})()`)
