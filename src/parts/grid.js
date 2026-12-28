// pylons: galvanised lattice towers (four tapered legs, cross bracing, three pairs of arms)
function seg(a,b,t){const[ax,ay,az]=a,[bx,by,bz]=b,dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz),g=new THREE.BoxGeometry(t,L,t);
 const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L));g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));g.translate((ax+bx)/2,(ay+by)/2,(az+bz)/2);return g}
function pylonGeo(){const P=[],w=y=>.085-.065*y,lv=[0,.22,.42,.6,.76,.92,1];
 for(const sx of[-1,1])for(const sz of[-1,1])for(let i=0;i<lv.length-1;i++)P.push(seg([sx*w(lv[i]),lv[i],sz*w(lv[i])],[sx*w(lv[i+1]),lv[i+1],sz*w(lv[i+1])],.014));
 for(let i=0;i<lv.length-1;i++){const a=lv[i],b=lv[i+1];for(const s of[-1,1]){P.push(seg([-w(a),a,s*w(a)],[w(b),b,s*w(b)],.008),seg([s*w(a),a,-w(a)],[s*w(b),b,w(b)],.008))}}
 for(const[y,hw]of[[.97,.24],[.82,.2],[.67,.22]]){P.push(seg([-hw,y,0],[hw,y,0],.016),seg([-hw,y,0],[-w(y),y-.07,0],.009),seg([hw,y,0],[w(y),y-.07,0],.009));
  // insulator strings: a rod with two discs
  for(const s of[-1,1]){P.push(new THREE.CylinderGeometry(.004,.004,.055,4).translate(s*hw*.92,y-.03,0));for(let k=0;k<2;k++)P.push(new THREE.CylinderGeometry(.011,.011,.006,5,1).translate(s*hw*.92,y-.016-k*.02,0))}}
 // girth rings at each panel joint, and the earth-wire peak
 for(const y of lv.slice(1,-1)){const r=w(y);P.push(seg([-r,y,-r],[r,y,-r],.007),seg([-r,y,r],[r,y,r],.007),seg([-r,y,-r],[-r,y,r],.007),seg([r,y,-r],[r,y,r],.007))}
 const r1=w(1);for(const sx of[-1,1])for(const sz of[-1,1])P.push(seg([sx*r1,1,sz*r1],[0,1.09,0],.01));
 // concrete footings
 for(const sx of[-1,1])for(const sz of[-1,1])P.push(new THREE.BoxGeometry(.03,.03,.03).translate(sx*w(0),.0,sz*w(0)));return merge(P)}
// substations: a small raised plot like the stations': lawn verge, gravel yard, fence, transformers with radiator fins, gantries and a control building
function subGeos(){const B=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z),C=(r,h,x,y,z,n=8)=>new THREE.CylinderGeometry(r,r,h,n).translate(x,y+h/2,z),flat=g=>g.rotateX(-Math.PI/2);
 const slab=new THREE.ExtrudeGeometry(rrect(.68,.54,.06),{depth:.4,bevelEnabled:false,curveSegments:3}).rotateX(-Math.PI/2).translate(0,-.37,0);
 const lawn=flat(new THREE.ShapeGeometry(rrect(.67,.53,.055),3)).translate(0,.031,0);
 const grav=flat(new THREE.ShapeGeometry(rrect(.56,.42,.03),3)).translate(0,.033,0);
 // fence: posts and two rails round the yard
 const F=[],fw=.29,fd=.22;for(let i=0;i<=12;i++){const u=-fw+i*fw/6;F.push(B(.006,.04,.006,u,.03,-fd),B(.006,.04,.006,u,.03,fd))}for(let i=1;i<8;i++){const v=-fd+i*fd/4;F.push(B(.006,.04,.006,-fw,.03,v),B(.006,.04,.006,fw,.03,v))}
 for(const y of[.05,.068]){F.push(B(fw*2,.004,.004,0,y,-fd),B(fw*2,.004,.004,0,y,fd),B(.004,.004,fd*2,-fw,y,0),B(.004,.004,fd*2,fw,y,0))}
 // transformers: tank, radiator fins either side, conservator on top, three bushings
 const T=[],Bu=[];for(const x of[-.17,0,.17]){const z=.08;T.push(B(.08,.07,.07,x,.033,z),B(.084,.008,.074,x,.103,z));for(let k=0;k<5;k++)for(const sd of[-1,1])T.push(B(.006,.055,.03,x+(k-2)*.015,.04,z+sd*.05));
  T.push(new THREE.CylinderGeometry(.012,.012,.06,8).rotateZ(Math.PI/2).translate(x,.13,z-.025));for(const k of[-1,0,1])Bu.push(C(.006,.045,x+k*.022,.111,z+.012,6),C(.011,.006,x+k*.022,.13,z+.012,8),C(.011,.006,x+k*.022,.142,z+.012,8))}
 // gantries: lattice posts with beams, hanging insulators, busbar along the back
 const S=[];for(const x of[-.24,-.08,.08,.24])for(const z of[-.06,-.16]){S.push(B(.014,.25,.014,x,.033,z));for(let k=0;k<4;k++)S.push(B(.004,.004,.014,x,.07+k*.05,z))}
 for(const z of[-.06,-.16])S.push(B(.52,.018,.018,0,.28,z));S.push(B(.5,.006,.006,0,.12,-.11),B(.5,.006,.006,0,.14,-.11));
 for(const x of[-.16,0,.16])for(const z of[-.06,-.16])Bu.push(C(.008,.045,x,.235,z,6));
 // control building with a lit window band and a flat roof
 const hut=B(.15,.075,.1,.19,.033,.15+.02),win=B(.152,.014,.102,.19,.075,.17),roof=B(.16,.01,.11,.19,.108,.17);
 return[['slab',slab],['lawn',lawn],['grav',grav],['fence',merge(F)],['dark',merge(T)],['white',merge(Bu)],['steel',merge(S)],['hut',hut],['win',win],['roof',roof]]}
// overhead lines bend around station plots: push the route out of each plot it crosses (going round the side away
// from the plot's centre), smooth it, then place pylons no further apart than 2.4 and never with a span over a plot
let PR=null;
function plotRects(m){return SITES.filter(s=>s.group&&s.t!=='sol'&&siteLayout(s,s.sc)).map(s=>{const L=siteLayout(s,s.sc),a=s.group.rotation.y;return{x:s.x,z:s.z,c:Math.cos(a),n:Math.sin(a),hw:L.w/2+m,hd:L.d/2+m,m}}).concat(PLAZAS.map(p=>({x:p.x,z:p.z,c:1,n:0,hw:p.R*.92+m,hd:p.R*.92+m,m:m+p.R*.3})))}
const inRect=(R,x,z)=>{const dx=x-R.x,dz=z-R.z;return Math.abs(dx*R.c-dz*R.n)<R.hw&&Math.abs(dx*R.n+dz*R.c)<R.hd};
function pushOut(pts,rs){for(const R of rs){let i=1;while(i<pts.length-1){if(!inRect(R,pts[i][0],pts[i][1])){i++;continue}
  let j=i;while(j<pts.length-1&&inRect(R,pts[j][0],pts[j][1]))j++;
  const[x0,z0]=pts[i-1],[x1,z1]=pts[j];let dx=x1-x0,dz=z1-z0;const L=Math.hypot(dx,dz)||1;let nx=-dz/L,nz=dx/L;
  if((R.x-(x0+x1)/2)*nx+(R.z-(z0+z1)/2)*nz>0){nx=-nx;nz=-nz}
  for(let k=i;k<j;k++){let t=0;while(t<5&&inRect(R,pts[k][0]+nx*t,pts[k][1]+nz*t))t+=.04;pts[k]=[pts[k][0]+nx*t,pts[k][1]+nz*t]}
  i=j}}return pts}
// Some redrawn stations (`wires` in gassites.js) also keep both cables of a passing line outside their own fence, not only its middle outside a box
let WY=null;const WIRE_GAP=.22*1.25*SIZE.pylon+.12;
function wireYards(){return SITES.filter(s=>s.group&&GK[s.name]&&GK[s.name].wires).map(s=>{const f=s.sc/1000,a=s.group.rotation.y,c=Math.cos(a),q=Math.sin(a),E=GK[s.name].edge;
 // how far outside the fence a point is (less than 0 inside)
 return(x,z)=>{const dx=x-s.x,dz=z-s.z,[i,d]=gkEdge(E,(dx*c-dz*q)/f,(dx*q+dz*c)/f);return(i?-d:d)*f}})}
// step points outwards, along the way that leaves the fence soonest, until the line has room
function wireOut(pts,Y){for(const far of Y)for(let k=1;k<pts.length-1;k++)for(let n=0;n<60;n++){const[x,z]=pts[k],d=far(x,z);if(d>=WIRE_GAP)break;const e=.02,u=far(x+e,z)-far(x-e,z),v=far(x,z+e)-far(x,z-e),L=Math.hypot(u,v)||1;pts[k]=[x+u/L*.04,z+v/L*.04]}return pts}
function ohPts(poly){if(!PR)PR=plotRects(.25);const[ax,az]=poly[0],[bx,bz]=poly[poly.length-1];
 const core=R=>({...R,hw:R.hw-R.m,hd:R.hd-R.m}),rs=PR.filter(R=>!inRect(core(R),ax,az)&&!inRect(core(R),bx,bz));let pts=resample(poly,.2);
 if(!WY)WY=wireYards();const near=far=>pts.some(([x,z])=>far(x,z)<WIRE_GAP);let Y=WY.filter(far=>far(ax,az)>WIRE_GAP&&far(bx,bz)>WIRE_GAP);
 if(!rs.some(R=>pts.some(([x,z])=>inRect(R,x,z)))&&!Y.some(near))return resample(poly,2.4);
 for(let pass=0;pass<4;pass++){pushOut(pts,rs);for(let s=0;s<4;s++)pts=pts.map((p,k)=>k===0||k===pts.length-1?p:[(pts[k-1][0]+2*p[0]+pts[k+1][0])/4,(pts[k-1][1]+2*p[1]+pts[k+1][1])/4])}
 pushOut(pts,rs);Y=Y.filter(near);if(Y.length)for(let n=0;n<3;n++){wireOut(pts,Y);pts=pts.map((p,k)=>k===0||k===pts.length-1?p:[(pts[k-1][0]+2*p[0]+pts[k+1][0])/4,(pts[k-1][1]+2*p[1]+pts[k+1][1])/4])}wireOut(pts,Y);
 const clear=(a,b)=>{for(let f=.1;f<1;f+=.1){const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;for(const R of rs)if(inRect(R,x,z))return false;for(const far of Y)if(far(x,z)<WIRE_GAP-.03)return false}return true};
 const o=[pts[0]];let e=0;while(e<pts.length-1){let k=e+1;while(k+1<pts.length&&Math.hypot(pts[k+1][0]-pts[e][0],pts[k+1][1]-pts[e][1])<2.4&&clear(pts[e],pts[k+1]))k++;o.push(pts[k]);e=k}
 return o}

// where several lines share a corridor or meet at a substation, towers land on top of each other: keep one tower in
// each cluster (the tallest) and leave the substation's own gantry to carry lines into it
function pylonThin(){const n0=pylons.length,keep=[],G=new Map(),D=.42,key=(x,z)=>Math.floor(x/D)+','+Math.floor(z/D);
 const near=(x,z)=>{const gx=Math.floor(x/D),gz=Math.floor(z/D);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of G.get((gx+a)+','+(gz+b))||[])if(Math.hypot(q[0]-x,q[2]-z)<D)return true;return false};
 const sorted=pylons.slice().sort((p,q)=>(q[4]-p[4])||(q[3]-p[3]));
 let bn=0,bq=0;for(const p of sorted){if(nodeList.some(n=>Math.hypot(n.x-p[0],n.z-p[2])<.5)){bn++;continue}if(near(p[0],p[2])){bq++;continue}keep.push(p);const k=key(p[0],p[2]);if(!G.has(k))G.set(k,[]);G.get(k).push(p)}
 pylons.length=0;pylons.push(...keep);pylons.thinned=[bn,bq]}

// overhead conductors: two cables (one per side of the tower), clipped to the arms at each pylon and sagging in between.
// 'ys' is the tower-top height at each pylon; 'arm' is the sideways offset the line shader opens up as you zoom in
function ohTube(pts,ys,big){const E=[lineEnd(pts[0],pts[1]),lineEnd(pts[pts.length-1],pts[pts.length-2])];pts=pts.slice();if(E[0])pts[0]=E[0];if(E[1])pts[pts.length-1]=E[1];const S=[],n=pts.length,w=.22*(big?1.25:1)*SIZE.pylon;let len=0;
 const dir=i=>{const a=pts[Math.max(i-1,0)],b=pts[Math.min(i+1,n-1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/L,-(b[0]-a[0])/L]};
 const hang=i=>{const e=i===0?E[0]:i===n-1?E[1]:null;if(e)return e[2];const g=groundY(pts[i][0],pts[i][1]);return g+(ys[i]-g)*.915};
 for(let i=0;i<n-1;i++){const[x0,z0]=pts[i],[x1,z1]=pts[i+1],L=Math.hypot(x1-x0,z1-z0),m=Math.max(2,Math.min(8,Math.ceil(L/.3))),[a0,b0]=dir(i),[a1,b1]=dir(i+1),h0=hang(i),h1=hang(i+1),sag=Math.min(.26,.045*L*L)*SIZE.pylon;
  for(let k=i?1:0;k<=m;k++){const f=k/m,x=x0+(x1-x0)*f,z=z0+(z1-z0)*f,e=(n===2?Math.min(1,4*Math.min(f,1-f)):i===0?f:i===n-2?1-f:1)*w;
   S.push([x,Math.max(h0+(h1-h0)*f-4*sag*f*(1-f),groundY(x,z)+.14*SIZE.pylon),z,(a0+(a1-a0)*f)*e,(b0+(b1-b0)*f)*e])}}
 const N=S.length,Rn=5,at=[0];for(let i=1;i<N;i++)at.push(len+=Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1],S[i][2]-S[i-1][2]));
 const pos=[],nor=[],uv=[],ctr=[],arm=[],ix=[],t=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3();
 for(const sd of[-1,1]){const o=ctr.length/3;
  for(let i=0;i<N;i++){const A=S[Math.max(i-1,0)],B=S[Math.min(i+1,N-1)],c=S[i];t.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize();u.set(-t.z,0,t.x).normalize();v.crossVectors(u,t).normalize();
   for(let k=0;k<Rn;k++){const a=k/Rn*Math.PI*2,p=Math.cos(a),q=Math.sin(a),nx=u.x*p+v.x*q,ny=u.y*p+v.y*q,nz=u.z*p+v.z*q;nor.push(nx,ny,nz);ctr.push(c[0],c[1],c[2]);pos.push(c[0]+nx,c[1]+ny,c[2]+nz);uv.push(at[i]/len,k/Rn);arm.push(c[3]*sd,0,c[4]*sd)}
   if(i<N-1)for(let k=0;k<Rn;k++){const a=o+i*Rn+k,b=o+i*Rn+(k+1)%Rn;ix.push(a,a+Rn,b,b,a+Rn,b+Rn)}}}
 const g=new THREE.BufferGeometry();for(const[k,d,s]of[['position',pos,3],['normal',nor,3],['uv',uv,2],['ctr',ctr,3],['arm',arm,3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(d),s));g.setIndex(ix);return g}
