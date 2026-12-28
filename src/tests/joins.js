// Everything joins up: node joins.js   (skips 3D drawing, so it's quick)
// Fails if a line, cable or working site stops short of its substation, if a line hangs above one, if a substation is hidden inside a station, if a buried cable dips out of sight, or if land covers part of a town's base.
const page=require('./page');(async()=>{const p=await page(1280,800);
 const r=await p.evaluate(()=>{const w=__W(),D=(a,b,c,d)=>Math.hypot(a-c,b-d),bad=[],n0={lines:0,sites:0};
  const ends=q=>[q.xz[0],q.xz[q.xz.length-1]];
  for(const l of w.lines){n0.lines++;for(const n of[l.a,l.b]){const d=Math.min(...l.parts.flatMap(q=>ends(q).map(e=>D(e[0],e[1],n.x,n.z))));if(!(d<.05))bad.push(`${l.a.name} to ${l.b.name}: ${d.toFixed(2)} short of ${n.name}`)}
   for(let i=1;i<l.parts.length;i++){const a=ends(l.parts[i-1])[1],b=ends(l.parts[i])[0];if(D(...a,...b)>.05)bad.push(`${l.a.name} to ${l.b.name}: a gap in the middle`)}}
  for(const s of w.SITES){if(s.status==='closed')continue;n0.sites++;const n=w.nodeList.find(n=>n.id===s.n);
   if(!s.parts||!s.parts.length){bad.push(s.name+': nothing drawn to the grid');continue}
   const E=s.parts.flatMap(ends),dn=Math.min(...E.map(e=>D(e[0],e[1],n.x,n.z)));if(!(dn<.05))bad.push(`${s.name}: ${dn.toFixed(2)} short of ${n.name}`);
   const T=s.t==='on'?w.turb.on.filter(t=>t.site===s).map(t=>[t.x,t.z]):s.t==='sol'?s.rows.map(([u,v])=>[s.x+u,s.z+v]):[[s.x,s.z]],lim=s.t==='on'||s.t==='sol'?.05:(L=>L?Math.hypot(L.w,L.d)/2:.6)(w.siteLayout(s,s.sc));
   const ds=Math.min(...E.flatMap(e=>T.map(t=>D(e[0],e[1],t[0],t[1]))));if(!(ds<=lim))bad.push(`${s.name}: its cable starts ${ds.toFixed(2)} away from it`)}
  // heights: the drawn wires at each substation end on its gantry
  const G=w.LB().mesh.oh.geometry.attributes.ctr,H=new Map();for(let i=0;i<G.count;i++){const x=G.getX(i),y=G.getY(i),z=G.getZ(i);for(const n of w.nodeList)if(D(x,z,n.x,n.z)<.26*w.SIZE.sub){const g=y-w.subY(n);H.set(n,Math.min(H.get(n)??9,Math.abs(g-.29*w.SIZE.sub)))}}
  const tops=new Set(w.lines.filter(l=>l.mode==='oh').flatMap(l=>[l.a,l.b]));for(const n of tops)if(!((H.get(n)??9)<.03))bad.push(`${n.name}: a line ends ${(H.get(n)??9).toFixed(2)} from its gantry`);
  for(const n of w.nodeList)for(const s of w.SITES){if(s.x0===undefined||!w.siteLayout(s,1))continue;const Q=w.sitePoly(s,s.x,s.z,s.sc),k=Q.map(([a,b],i)=>{const[c,d]=Q[(i+1)%4];return Math.sign((c-a)*(n.z-b)-(d-b)*(n.x-a))});if(Math.abs(k.reduce((a,b)=>a+b))===4)bad.push(`${n.name} substation is inside ${s.name}`)}
  // buried cables stay above the ground and the water right up to the shore, except in a redrawn gas station's yard, where they're hidden on purpose
  {const g=w.LB().mesh.ug.geometry,c=g.attributes.ctr.array,I=g.attributes.aI.array,P=w.LB().P,low=new Map(),near=(x,z)=>[[0,0],[.2,0],[-.2,0],[0,.2],[0,-.2]].some(([a,b])=>w.gkUnder.some(f=>f(x+a,z+b)));let seen=0;
   for(let i=0;i<c.length/3;i++){const x=c[i*3],y=c[i*3+1],z=c[i*3+2];if(near(x,z))continue;seen++;if(y<Math.max(0,w.groundY(x,z))-.005)low.set(I[i*4],(low.get(I[i*4])||0)+1)}
   if(seen<5e3)bad.push('only '+seen+' cable points were looked at');for(const[id,n]of low){const u=P[id].h.userData;bad.push(`${u.site?u.site.name:u.line.name||u.line.a.name+' to '+u.line.b.name}: its buried cable dips out of sight (${n} points)`)}}
  // towns: no land over a town's round base
  for(const q of w.PLAZAS){let n=0;for(let i=0;i<400;i++){const f=Math.sqrt((i+.5)/400)*.98*q.R,a=i*2.39996;if(w.siteLand(q.x+Math.cos(a)*f,q.z+Math.sin(a)*f)>q.y+.06*q.R)n++}
   if(n){const c=w.CITIES.reduce((b,c)=>D(c.x,c.z,q.x,q.z)<D(b.x,b.z,q.x,q.z)?c:b);bad.push(`${c[0]}: land covers ${Math.round(n/4)}% of its base`)}}
  return{...n0,towns:w.PLAZAS.length,bad,moved:w.nodeList.filter(n=>D(n.x,n.z,n.hx,n.hz)>.01).map(n=>n.name+' '+D(n.x,n.z,n.hx,n.hz).toFixed(2)),minGap:Math.min(...w.nodeList.flatMap((a,i)=>w.nodeList.slice(i+1).map(b=>D(a.x,a.z,b.x,b.z)))).toFixed(2)}});
 r.bad.forEach(b=>console.log('FAIL',b));console.log(`${r.lines} lines and ${r.sites} working sites and ${r.towns} town bases checked, ${r.bad.length} problems. Substations moved beside a station: ${r.moved.length}`);if(process.argv[2]==='v')console.log(r.moved.join(', '),r.minGap);
 console.log('errors',JSON.stringify(p.errs));await p.end();process.exit(r.bad.length||p.errs.length?1:0)})()
