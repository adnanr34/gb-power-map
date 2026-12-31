const prefix=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(prefix+`(async()=>{
mode='ok';solar=[]
const id='T_COSO-1',row=(minute,v,k='CCGT')=>({startTime:Z(T-minute*M),fuelType:k,generation:v})
for(const blank of [null,'','  ',0]){
 const a=app('gb5'),e=a.extra
 change=(url,b)=>{
 if(url.includes('FUELINST')){
 let x=[row(0,blank),row(0,7000,'WIND'),row(10,5000),row(5,4200)]
 return Array.isArray(b)?[...b.slice(3),...x]:{data:x}}
 if(url.includes('/PN/'))for(const r of b)if(r.bmUnit===id)r.levelTo=blank
 return b}
 const l=await a.fetchLive(),h=await a.fetchHist(()=>{}),r=a.frameAt(h,288)
 console.log('blank',JSON.stringify(blank),[l,r].map(x=>[x.fuel.CCGT,x.units[id],x.unitsOff.includes(id),a.run(x,!!x.replay)[3][0]]))
}
const a=app('gb5'),e=a.extra
e.applyLive({at:Z(T-5*M),fuel:{CCGT:4200,WIND:7000}},'direct')
change=(url,b)=>url.includes('FUELINST')?{data:[row(0,null),row(0,7000,'WIND')]}:b
let l=await a.fetchLive();e.applyLive(l,'direct');a.run(e.get())
console.log('short next response',e.get().fuel,'gas total',a.SITES.filter(s=>s.t==='gas').reduce((sum,s)=>sum+s.out,0))
for(const list of [[row(5,4200),row(0,6000),row(0,null)],[row(5,4200),row(0,null),row(0,6000)],[row(5,null),row(0,6000)]]){
 list.push(row(0,7000,'WIND'),row(5,7100,'WIND'));change=(url,b)=>url.includes('FUELINST')?{data:list}:b
 console.log('duplicate or leading blank',list.slice(0,-2).map(r=>r.generation),(await app('gb5').fetchLive()).fuel.CCGT,e.histFuel(list,T-5*M,T).f.CCGT)
}
const H={t0:T-1440*M,n:289,step:5*M,f:{},ws:{solar:[[T-150*M,500],[T-30*M,1700]],off:[[T-150*M,900],[T-30*M,7000]]}}
e.wsKeep(H);const before=JSON.stringify(e.WS)
for(let i=0;i<1000;i++){let r=a.frameAt(H,i*71%289);a.sun(r);e.wsKeep(r)}
console.log('1000 steps unchanged',before===JSON.stringify(e.WS),'interpolated',a.frameAt(H,270).solar,e.WS.solar)
for(const p of [30.001,30,29.999])console.log('published minutes ago, period ends 30 minutes ago',p,e.histWS([{startTime:Z(T-60*M),quantity:4321,psrType:'Solar',publishTime:Z(T-p*M)}]).solar)
for(let d of [119,120,121,150,240])console.log('gap',d,[1000,9000].map(x=>a.sunAt([[T-60*M,500],[T+(d-60)*M,x]],T)))
for(let rev of [false,true]){
 let b=app('gb5'),c=b.extra
 for(const q of rev?[9000,700]:[700,9000])c.wsKeep({ws:{solar:[[T-90*M,q,T-M]]}})
 console.log('same publish time across responses',rev,c.WS.solar)
}
change=(url,b)=>b
const b=app('gb5'),c=b.extra
solar=[[105,500,'Solar',60],[105,700,'Wind Offshore',60],[105,800,'Wind Onshore',60]]
c.applyLive(await b.fetchLive(),'direct')
solar=[[105,1700,'Solar',5],[105,7000,'Wind Offshore',5],[105,8000,'Wind Onshore',5]]
let h=await b.fetchHist(()=>{}),r=b.frameAt(h,288)
console.log('late revision from replay [solar,off,on]',[c.get(),r].map(x=>[b.sun(x),x.off,x.on]))
})()`)
