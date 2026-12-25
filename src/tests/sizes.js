// The sizes of things on the map: sites stay on land, apart and near their real places, solar farms keep all their panels
// and stay out of Staythorpe's fields, a finger that just misses a small station still picks it, and the camera can go close.
// node sizes.js 390 844 m
const page=require('./page');const[W,H,tag]=[+process.argv[2]||390,+process.argv[3]||844,process.argv[4]||'m'];
(async()=>{const p=await page(W,H);await p.waitForFunction(()=>!__W().tw());
const r=await p.evaluate(()=>{const w=__W(),S=w.SITES.filter(s=>s.x0!==undefined),P=s=>w.sitePoly(s,s.x,s.z,s.sc),hit=[];
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(Math.hypot(S[i].x-S[j].x,S[i].z-S[j].z)<6&&w.polyHit(P(S[i]),P(S[j])))hit.push(S[i].name+' / '+S[j].name);
 const st=w.SITES.find(s=>s.name==='Staythorpe'),sol=w.SITES.filter(s=>s.t==='sol').map(s=>{let keep=0;const want=Math.min(16,Math.max(6,Math.round(s.mw/220)))*3;
  for(const[u,v]of s.rows)if(w.siteKeep(s.x+u,s.z+v))keep++;return{n:s.name,want,got:s.drawn,keep}});
 const mv=S.map(s=>[s.name,Math.hypot(s.x-s.ox,s.z-s.oz)]),wet=S.filter(s=>P(s).filter(([x,z])=>!w.isLand(x,z)).length>1).map(s=>s.name);
 return{hit,sol,far:mv.filter(m=>m[1]>1.3).map(m=>m[0]),moved:mv.filter(m=>m[1]>.3).length,wet,on:w.turb.on.length,off:w.turb.off.length,biggestClosed:Math.max(...S.filter(s=>s.status==='closed').map(s=>s.sc)),biggest:Math.max(...S.map(s=>s.sc))}});
console.log(tag,JSON.stringify(r));
p.ok('no two stations overlap',!r.hit.length,r.hit.join('; '));
const yard=await p.evaluate(()=>{const w=__W(),m=w.HOUSES[0].matrix.clone(),v=w.camera.position.clone(),O=[];let n=0;
 for(const im of[w.HOUSES[0],w.TOWERS[0]])for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);if(!m.elements[0]&&!m.elements[2])continue;v.setFromMatrixPosition(m);n++;const L=w.SITES.find(s=>{if(s.x0===undefined)return false;const L=w.siteLayout(s,s.sc),a=s.group.rotation.y,c=Math.cos(a),k=Math.sin(a),dx=v.x-s.x,dz=v.z-s.z;return Math.abs(dx*c-dz*k)<L.w/2&&Math.abs(dx*k+dz*c)<L.d/2});
  if(L)O.push(L.name);else if(w.nodeList.some(q=>Math.hypot(q.x-v.x,q.z-v.z)<.25))O.push('a substation');else if(Math.abs(v.y-w.groundY(v.x,v.z))>.03)O.push('off the ground')}return{n,O}});
p.ok('no house or office stands in a yard or off the ground',yard.n>300&&!yard.O.length,yard.n+' '+[...new Set(yard.O)].join(', '));
p.ok('stations stand on land',!r.wet.length,r.wet.join(', '));
p.ok('few stations are far from their real places',r.far.length<=3,r.far.join(', '));
p.ok('every solar farm has all its panels, on free ground',r.sol.every(s=>s.got===s.want&&!s.keep),JSON.stringify(r.sol.filter(s=>s.got!==s.want||s.keep)));
p.ok('closed stations are smaller than working ones',r.biggestClosed<r.biggest*.7);
// a tap 18 pixels from the middle of a small station that has nothing else near it
const tap=await p.evaluate(()=>{const w=__W(),c=w.camera,R=document.querySelector('canvas').getBoundingClientRect(),v=new c.position.constructor();let ok=0,n=0,bad=[];
 const q=o=>{v.set(o.x,(o.group?o.group.position.y:o.y||0)+.2,o.z).project(c);return[(v.x+1)/2*R.width+R.left,(1-v.y)/2*R.height+R.top]};
 for(const s of w.SITES.filter(s=>s.x0!==undefined&&w.state.f[s.t])){c.position.set(s.x,34,s.z+26);c.lookAt(s.x,0,s.z);c.updateMatrixWorld(true);const[x,y]=q(s);
  if(w.SITES.concat(w.nodeList).some(o=>o!==s&&(!o.t||w.state.f[o.t])&&Math.hypot(q(o)[0]-x,q(o)[1]-y)<44))continue;
  n++;const g=w.pick(x,y+18,24);if(g&&g.site===s)ok++;else bad.push(s.name)}return{n,ok,bad}});
p.ok('a tap that just misses still picks the station',tap.n>4&&tap.ok===tap.n,JSON.stringify(tap));
for(const name of['Staythorpe','Drax','Didcot B']){await p.evaluate(n=>{const w=__W(),s=w.SITES.find(s=>s.name===n);w.flyTo(s.x,s.z,14)},name);await p.waitForFunction(()=>!__W().tw());
 const d=await p.evaluate(async()=>{const w=__W();for(let i=0;i<150;i++)w.zoomTick();return w.controls.minDistance});p.ok('the camera can go close to '+name,d<2.6,d.toFixed(2))}
console.log('errors',p.errs,p.fails()?'FAILED':'');await p.end();process.exitCode=p.fails()||p.errs.length?1:0})()
