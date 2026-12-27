()=>{
 const {SITES,CITIES,lines,state,tXY,groundY,pick}=__W(),touch=innerWidth<500,
 tests=[], counts={};
 function add(type,o,x,z,y=groundY(x,z)+.2){
 const [a,b,ok]=tXY([x,y,z]);
 if(ok&&document.elementFromPoint(a,b)?.id==='c')tests.push({type,o,a,b})
 }
 for(const s of SITES)if(state.f[s.t])add('site',s,s.x,s.z,(s.group?.position.y||0)+.2)
 for(const c of CITIES)add('city',c,c.x,c.z)
 for(const l of lines){const p=l.parts.find(p=>p.vis&&p.xz);if(p)add('line',l,...p.xz[Math.floor(p.xz.length/2)])}
 for(const {type,o,a,b} of tests){
 let c=counts[type]??=[0,0,0,0,0];
 for(const [dx,dy] of [[0,0],[.8,.4],[-.5,.7],[.35,-.8],[-.7,-.4]]){
 let x=a+dx*(touch?12:5),y=b+dy*(touch?12:5);
 if(document.elementFromPoint(x,y)?.id!=='c')continue;
 const old=pick(x,y,touch?24:8);let list=window.adaptTest?.(x,y,touch);if(!list?.length)list=[old];
 c[0]++;c[1]+=+(old?.[type]===o);c[2]+=+(list.length===1&&list[0]?.[type]===o);
 c[3]+=+(list.length>1);c[4]+=+list.slice(0,4).some(p=>p?.[type]===o)
 }}
 return [counts,document.querySelectorAll('.ap').length]
}
