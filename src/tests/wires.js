// Overhead cables and the redrawn gas stations: node wires.js   (skips 3D drawing, so it's quick)
// Fails if a cable touches any part of a station's detailed model, or if a passing line comes inside the fence of a station marked `wires` in gassites.js.
// Every stretch between two points of a cable is tested, not only the points, and only cables that are drawn overhead. A pair's two cables share one id: don't join the end of one to the start of the other.
// add names to look at only those stations, and v to print where the lines run (thousandths of a station's scale: x east, height, z south)
const page=require('./page');(async()=>{const args=process.argv.slice(2),V=args.includes('v'),only=args.filter(a=>a!=='v'),p=await page(1280,800);
 const names=await p.evaluate(()=>Object.keys(__W().GK));let bad=0,seen=0;
 for(const name of names.filter(n=>!only.length||only.some(o=>n.includes(o)))){const r=await p.evaluate(async name=>{const w=__W(),s=w.SITES.find(s=>s.name===name),D=w.GK[name],g=s.group.position,c=w.camera,t=w.controls;
   t.minDistance=.1;t.target.set(g.x,g.y+.3,g.z);c.position.set(g.x+1,g.y+1.5,g.z+2);t.update();let P;
   for(let i=0;i<400;i++){P=w.sitePlaces.find(p=>p.s===s);if(P&&P.ready&&s.hero.state==='detailed'&&P.layers.every(([k])=>P.drawn[k]))break;await new Promise(r=>setTimeout(r,50))}
   if(!P||s.hero.state!=='detailed')return{err:'its detailed model never arrived'};
   const f=s.sc/1000,inv=s.group.matrixWorld.clone().invert(),V3=g.constructor,tri=[];
   for(const G of[P.groups[0],...Object.values(P.drawn)]){G.updateMatrixWorld(true);G.traverse(m=>{if(!m.isMesh||m.material.blending===2)return;const A=m.geometry.attributes.position,I=m.geometry.index,n=I?I.count:A.count,M=inv.clone().multiply(m.matrixWorld);
    for(let i=0;i<n;i+=3){const q=[0,1,2].map(k=>new V3().fromBufferAttribute(A,I?I.getX(i+k):i+k).applyMatrix4(M).divideScalar(f));if(Math.max(q[0].y,q[1].y,q[2].y)>60)tri.push(q)}})}
   const LB=w.LB(),L=LB.mesh.oh.geometry.attributes,C=L.ctr.array,A=L.arm.array,I=L.aI.array,U=L.uv.array,N=C.length/3,ray=new THREE.Ray(),X=new V3(),hits={},gap={},path={};
   // is x, z inside the fence, and how far from it
   const fence=(x,z)=>{const E=D.edge;let c=false,b=1e9;for(let i=0,j=E.length-1;i<E.length;j=i++){const[ax,az]=E[i],[bx,bz]=E[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c;const u=bx-ax,v=bz-az,k=Math.max(0,Math.min(1,((x-ax)*u+(z-az)*v)/(u*u+v*v)));b=Math.min(b,Math.hypot(ax+u*k-x,az+v*k-z))}return c?-b:b};
   for(let i=0;i+5<N;i+=5){if(I[i*4]!==I[(i+5)*4]||U[(i+5)*2]<U[i*2])continue;const h=LB.P[I[i*4]].h.userData,own=h.site===s,k=h.line?h.line.a.name+' to '+h.line.b.name:h.site.name+"'s own link";
    // the two cables close up, and the single line they become further off
    for(const o of[1,0]){const at=j=>new V3(C[j*3]+o*A[j*3],C[j*3+1],C[j*3+2]+o*A[j*3+2]).applyMatrix4(inv).divideScalar(f),a=at(i),b=at(i+5);if(Math.min(Math.hypot(a.x,a.z),Math.hypot(b.x,b.z))>2500)continue;const len=a.distanceTo(b);
     if(o){(path[k]=path[k]||[]).push([a.x,a.y,a.z].map(Math.round).join());if(!own)for(let q=0;q<=1;q+=.1)gap[k]=Math.min(gap[k]??1e9,fence(a.x+(b.x-a.x)*q,a.z+(b.z-a.z)*q))}
     ray.origin.copy(a);ray.direction.copy(b).sub(a).normalize();const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),z0=Math.min(a.z,b.z),z1=Math.max(a.z,b.z);
     for(const[u,v,q]of tri){if(Math.max(u.x,v.x,q.x)<x0||Math.min(u.x,v.x,q.x)>x1||Math.max(u.z,v.z,q.z)<z0||Math.min(u.z,v.z,q.z)>z1)continue;if(ray.intersectTriangle(u,v,q,false,X)&&X.distanceTo(a)<=len)hits[k]=[X.x,X.y,X.z].map(Math.round).join()}}}
   return{tris:tri.length,wires:!!D.wires,hits,gap,path}},name);
  if(r.err){bad++;console.log('FAIL',name+':',r.err);continue}seen++;
  for(const k in r.hits){bad++;console.log('FAIL',`${name}: ${k} touches the station at ${r.hits[k]}`)}
  if(r.wires)for(const k in r.gap)if(!(r.gap[k]>=60)){bad++;console.log('FAIL',`${name}: ${k} comes within ${Math.round(r.gap[k])} of its fence (at least 60)`)}
  console.log(name,r.tris,'shapes; nearest passing cable to the fence:',Object.entries(r.gap).sort((a,b)=>a[1]-b[1]).slice(0,3).map(([k,v])=>k+' '+Math.round(v)).join(', ')||'none');if(V)for(const k in r.path)console.log('  ',k,r.path[k].join(' | '))}
 console.log(`${seen} stations checked, ${bad} problems`);console.log('errors',JSON.stringify(p.errs));await p.end();process.exit(bad||p.errs.length||!seen?1:0)})();
