/* ---------- tools shared by the stations that are drawn by script and set into their landscape ----------
 Pembroke (pembroke.js), Staythorpe (staythorpe.js) and Marchwood (marchwood.js, with gaskit.js) use these. Lengths are in thousandths of a station's scale,
 x runs along the front and +z faces it. Each station keeps its own layout, paint and shapes in its own file.
   siteLand      height of the drawn land under a point
   siteBrush     canvas helpers for painting ground
   siteMaterial  the one finish they share
   siteKit       shape makers; each layer ends up as one mesh, plus one for its pools of light
   sitePlace     a station's record: where it stands, its layers and how near they show */
// ---------- building in small steps ----------
// Detailed models are built a few milliseconds at a time, so that the page never stops while someone is zooming in. One job runs at a time,
// the one nearest to where the map is looking (or flying to) first, and the plain model stays on show until its replacement is complete.
const STEP={id:0,end:0,last:0,x:0,z:0,moved:0,jobs:[],on:false};
// a slow phone's frames are longer, so each takes a bigger share of the work: about a quarter of the frame, or the model would arrive late
const stepFrame=()=>new Promise(ok=>requestAnimationFrame(t=>{const n=performance.now();if(t!==STEP.last){STEP.end=n+clamp((t-STEP.last)*.3,4,16);STEP.last=t}ok()}));
// `await stepRest()` between pieces of work: carries straight on if there's time left in this frame, or waits for the next one
const stepRest=()=>performance.now()<STEP.end?null:stepFrame();
const stepAim=()=>tween&&tween.tt?tween.tt:controls.target;
function stepJob(at,run){return new Promise(done=>{STEP.jobs.push({at,run,done});stepRun()})}
async function stepRun(){if(STEP.on)return;STEP.on=true;
 // the nearest first, or on the journey its own station
 while(STEP.jobs.length){await stepFrame();const a=stepAim(),d=j=>TOUR.i>=0&&j.at===MACH.site?-1:Math.hypot(j.at.x-a.x,j.at.z-a.z);let b=0;STEP.jobs.forEach((j,i)=>{if(d(j)<d(STEP.jobs[b]))b=i});
  // while the map is moving, leave the ones it isn't heading for: each would hold up the one that is wanted
  const n=performance.now();if(Math.hypot(a.x-STEP.x,a.z-STEP.z)>.02){STEP.x=a.x;STEP.z=a.z;STEP.moved=n}
  if(HEROS.state!=='loading'&&n-STEP.moved<400&&d(STEP.jobs[b])>Math.max(4,.12*camera.position.distanceTo(controls.target)))continue;
  const[j]=STEP.jobs.splice(b,1);try{await j.run();j.done(true)}catch(e){HEROS.err=String(e&&e.message||e);j.done(false)}}
 STEP.on=false}
// ground pictures: thousands of strokes at once would hold up the graphics chip, so they're noted down as the script asks for them, then painted
// over several frames by paintAll(). Everything a script asks for returns nothing, except the gradients
const PAINT=[];
function paintLater(cv){const c=cv.getContext('2d');return new Proxy({},{set:(_,k,v)=>{PAINT.push([c,k,v]);return true},
 get:(_,k)=>/^create/.test(k)?(...a)=>c[k](...a):(...a)=>{PAINT.push([c,k,a,1])}})}
// How much each frame gets depends on the device: the browser paints after the script has finished, so the only sign of too much is a long frame.
// Less after a long one, more after a short one
async function paintAll(){const L=PAINT.splice(0);let n=0,blur=false,most=PAINT.least*2,best=1e3;await stepFrame();let t0=performance.now();
 const rest=async()=>{n=0;await stepFrame();const t=performance.now(),d=t-t0;t0=t;best=Math.min(best,d);most=clamp(d>Math.max(50,best*1.6)?most*.5:most*1.6,PAINT.least,PAINT.most)};
 for(const[c,k,a,call]of L){
  // soft edges cost the chip far more than plain shapes: a few fills a frame, and a soft line, which can run the width of the picture, has one to itself
  const cost=!blur||!call?1:/^stroke/.test(k)?PAINT.most:/^fill/.test(k)?PAINT.soft:1;if(n&&n+cost>most)await rest();n+=cost;
  if(call){c[k](...a);if(k==='restore')blur=false}else{c[k]=a;if(k==='shadowBlur')blur=a>0}}await stepFrame()}
PAINT.most=2400;PAINT.least=300;PAINT.soft=300;

// hand new models to the graphics chip one a frame while they're still out of sight: a stand-in that draws none of its triangles sends the
// shapes, pictures and shaders over, so that nothing is left to do when the real one is shown
async function stepWarm(roots){if(CEL.on)celFlag();if(LP.on)lpFlat(true);const out=[],L=[];for(const r of roots)r.traverse(o=>{if(o.isMesh)L.push(o)});
 for(const{material:m}of L)if((m.isMeshStandardMaterial||m.isMeshBasicMaterial)&&m.fog!==false&&m.blending===THREE.NormalBlending)hfPatch(m);// the same low haze as everything round them, or they stand out in fog
 for(const o of L){const w=new THREE.Mesh(o.geometry,o.material);w.frustumCulled=false;w.castShadow=o.castShadow;w.receiveShadow=o.receiveShadow;w.renderOrder=o.renderOrder;w.userData.warm=1;o.geometry.setDrawRange(0,0);scene.add(w);out.push(w);await stepFrame()}
 await stepFrame();for(const w of out){scene.remove(w);w.geometry.setDrawRange(0,Infinity)}}

// new models fade in over what they replace. Stand-in materials share the originals' ready-made shaders, so nothing is built again
async function stepFade(roots){if(RM())return;const L=[],of=new Map();for(const r of roots)r.traverse(o=>{if(o.isMesh&&o.material.blending!==THREE.AdditiveBlending)L.push([o,o.material])});
 for(const[o,m]of L){let c=of.get(m);if(!c){c=Object.assign(Object.create(Object.getPrototypeOf(m)),m,{uuid:THREE.MathUtils.generateUUID(),transparent:true,opacity:0});delete c._listeners;Object.defineProperty(c,'id',{value:1e6+STEP.id++});of.set(m,c)}o.material=c}
 const t0=performance.now();for(let k=0;k<1;){await stepFrame();k=Math.min(1,(performance.now()-t0)/350);for(const[m,c]of of)c.opacity=m.opacity*k}
 for(const[o,m]of L)o.material=m;
 // if the drawing style was switched meanwhile, pass the change on
 for(const[m,c]of of){if(c.version!==m.version){m.flatShading=c.flatShading;m.needsUpdate=true}if(LP.flat.has(c)){if(!LP.flat.has(m))LP.flat.set(m,LP.flat.get(c));LP.flat.delete(c)}c.dispose()}}

const siteRnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
// height of the drawn land, following the same triangles as the terrain mesh, so that things laid on it neither sink nor float
function siteLand(x,z){
 const fx=(x-HM.x0)/HST,fz=(z-HM.z0)/HST,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j;
 const a=HY[hIdx(i,j)],b=HY[hIdx(i+1,j)],c=HY[hIdx(i,j+1)],d=HY[hIdx(i+1,j+1)];
 if((i+j)&1)return u+w<=1?a+(b-a)*u+(c-a)*w:d+(c-d)*(1-u)+(b-d)*(1-w);
 return w>=u?a+(d-c)*u+(c-a)*w:a+(b-a)*u+(d-b)*w;
}

// Ground a station has dressed for itself. Woods drawn later keep out, and the houses of a nearby town are taken out of the
// station and set back down on the land around it.
// ground too close to the water for the low-poly style's big facets, so it gets smaller ones: a box in the station's lengths, and how to place it
const SITE_FACETS=[];
const SITE_KEEP=[],HOUSES=[],TOWERS=[],siteKeep=(x,z)=>SITE_KEEP.some(f=>f(x,z));
function siteHouses(inside,moved){
 const m=new THREE.Matrix4(),v=new THREE.Vector3();
 for(const kind of[HOUSES,TOWERS])if(kind[0])for(let i=0;i<kind[0].count;i++){kind[0].getMatrixAt(i,m);if(!m.elements[0]&&!m.elements[2])continue;v.setFromMatrixPosition(m);const out=inside(v.x,v.z),dy=out?0:moved(v.x,v.z,v.y);if(!out&&!dy)continue;
  for(const im of kind){im.getMatrixAt(i,m);if(out)m.scale(v.set(0,0,0));else m.elements[13]+=dy;im.setMatrixAt(i,m);im.instanceMatrix.needsUpdate=true}}
}
// towns are built first, so once the stations and substations have their places, take away any house or office standing in a
// yard, and set the rest down on the ground that was levelled for them
function clearYards(){const S=SITES.filter(s=>s.x0!==undefined).map(s=>[s,sitePoly(s,s.x0,s.z0,s.sc0,.1*SIZE.town)]),yard=(x,z)=>nodeList.some(n=>Math.hypot(n.x-x,n.z-z)<.45*SIZE.sub)||S.some(([s,Q])=>{if(Math.hypot(s.x0-x,s.z0-z)>3)return false;let sg=0;return Q.every(([a,b],i)=>{const[c,d]=Q[(i+1)%4],k=Math.sign((c-a)*(z-b)-(d-b)*(x-a));if(!sg)sg=k;return k===sg})});
 siteHouses(yard,(x,z,y)=>groundY(x,z)-y)}

// ---------- painting ground ----------
function siteBrush(c,q){
 const rect=(col,x,z,w,d)=>{c.fillStyle=col;c.fillRect(x-w/2,z-d/2,w,d)};
 const blobby=P=>{c.beginPath();const n=P.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.moveTo(...m(P[n-1],P[0]));for(let i=0;i<n;i++)c.quadraticCurveTo(...P[i],...m(P[i],P[(i+1)%n]));c.closePath()};
 const line=(P,r=60)=>{c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)c.arcTo(...P[i],...P[i+1],r);c.lineTo(...P[P.length-1])};
 const stroke=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 // soft-edged copy of the current path (a far-off shape that casts only its shadow here, which every browser can draw)
 const soft=(col,blur,draw)=>{c.save();c.shadowColor=col;c.shadowBlur=blur*q;c.shadowOffsetX=6000*q;c.translate(-6000,0);c.fillStyle='#000';draw();c.restore()};
 return{rect,blobby,line,stroke,soft};
}

// ---------- one material for every detailed station ----------
// The `kind` of each part picks its finish: 0 plain, 1 ribbed wall, 2 seamed roof, 4 glass, 5 to 5.9 windows that light up (brighter with the fraction), 6 lamps.
function siteMaterial(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74,envMapIntensity:.2});m.extensions={derivatives:true};
 m.onBeforeCompile=sh=>{sh.uniforms.uNt=U_NIGHT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;varying float vK;varying vec3 vL,vLn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind/40.;vL=position;vLn=normal;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNt;varying float vK;varying vec3 vL,vLn;float pk;
float ph(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5453);}
// a groove of the given spacing, fading out before it gets finer than a pixel
float pgr(float c,float s){float w=fwidth(c)/s,t=abs(fract(c/s)-.5)*2.;return smoothstep(.62,.95,t)*(1.-smoothstep(.22,.6,w));}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
pk=floor(vK+.02);
if(pk>.5&&pk<2.5){float side=step(.6,abs(vLn.x)),c=pk<1.5?mix(vL.x,vL.z,side):vL.x,j=pk<1.5?vL.y:vL.z;
 float near=1.-smoothstep(.1,.5,fwidth(c)/80.);
 diffuseColor.rgb*=1.-.2*pgr(c,pk<1.5?11.:20.)-.13*pgr(j+31.,pk<1.5?72.:125.);
 diffuseColor.rgb*=1.+near*(.07*(ph(floor(vec2(c/44.,(j+31.)/72.)+.5))-.5)-.05*ph(vec2(floor(c/9.),3.))*(pk<1.5?1.:0.));}
`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(pk>3.5&&pk<5.5)roughnessFactor=.16;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(pk>4.5&&pk<5.5)totalEmissiveRadiance+=vec3(1.,.7,.34)*uNt*(.12+1.1*fract(vK+.02));
else if(pk>5.5)totalEmissiveRadiance+=vec3(1.,.86,.6)*(.12+.95*uNt);
else totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.13,.2)*uNt;`)};
 return m;
}

// ---------- shape makers ----------
// `solids` are the big shapes that shade their neighbours: x, z, width, depth, height
function siteKit(land,solids){
 const T=THREE,list=[],glow=[],V=(x,y,z)=>new T.Vector3(x,y,z);
 const add=(g,col,kind=0)=>{list.push([g,new T.Color(col),kind]);return g};
 // a skin over rounded rectangles [y, centre x, centre z, half width, half depth, corner]: its bevels catch the light like a moulded kit
 const skin=(rings,cap=true,n=3)=>{const p=[],ix=[],m=4*(n+1);
  for(const[y,x,z,w,d,r0]of rings){const r=Math.min(r0,w,d);for(let q=0;q<4;q++)for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2,sx=q===0||q===3?1:-1,sz=q<2?1:-1;p.push(x+sx*(w-r)+r*Math.cos(a),y,z+sz*(d-r)+r*Math.sin(a))}}
  for(let k=0;k+1<rings.length;k++)for(let i=0;i<m;i++){const a=k*m+i,b=k*m+(i+1)%m;ix.push(a,a+m,b,b,a+m,b+m)}
  if(cap){const l=rings[rings.length-1],o=(rings.length-1)*m,t=p.length/3;p.push(l[1],l[0],l[2]);for(let i=0;i<m;i++)ix.push(t,o+(i+1)%m,o+i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 const K={list,glow,V,add,skin,land,
  // draw a group of parts round 0, 0, then turn it and stand it at x, z
  turn(x,z,ry,draw){const a=list.length,b=glow.length,m=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z),v=V(0,0,0);draw();for(let i=a;i<list.length;i++)list[i][0]?list[i][0].applyMatrix4(m):list[i].turns.push(m);
   for(let i=b;i<glow.length;i++){const p=glow[i][0];for(let j=0;j<p.length;j+=3){v.set(p[j],p[j+1],p[j+2]).applyMatrix4(m);p[j]=v.x;p[j+1]=v.y;p[j+2]=v.z}}},
  // rounded block standing on y
  block(x,y,z,w,h,d,col,kind=0,r=8,b=Math.min(5,h/3)){return add(skin([[y,x,z,w/2,d/2,r],[y+Math.min(40,h*.4),x,z,w/2,d/2,r],[y+h-b,x,z,w/2,d/2,r],[y+h-b*.3,x,z,w/2-b*.3,d/2-b*.3,r],[y+h,x,z,w/2-b,d/2-b,Math.max(1,r-b)]]),col,kind)},
  // wall built up in bands of colour: [height, colour], ...
  wall(x,z,w,d,r,y,bands){for(const[t,col]of bands){add(skin([[y,x,z,w/2,d/2,r],[y+(t-y)*.35,x,z,w/2,d/2,r],[t,x,z,w/2,d/2,r]],false),col,1);y=t}},
  // small plain box, centred
  bar(x,y,z,w,h,d,col,kind=0,ry=0,rx=0){const g=new T.BoxGeometry(w,h,d);
   // nobody sees under the low ones
   if(rx)g.rotateX(rx);else if(y<150&&y-h/2>-9){const q=Array.from(g.index.array);q.splice(18,6);g.setIndex(q)}
   if(ry)g.rotateY(ry);return add(g.translate(x,y,z),col,kind)},
  // duct running along z: [z, x, y, half width, half height, corner]
  duct(R,col,kind=0){return add(skin(R.map(([z,x,y,w,h,r])=>[z,x,-y,w,h,r])).rotateX(Math.PI/2),col,kind)},
  tube(x,y,z,r0,r1,h,col,n=16,kind=0,open=false,hs=1){return add(new T.CylinderGeometry(r1,r0,h,n,hs,open).translate(x,y+h/2,z),col,kind)},
  rod(a,b,r,col,n=6){const p=V(...a),d=V(...b).sub(p),L=d.length();return add(new T.CylinderGeometry(r,r,L,n,1,true).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()))).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),col)},
  // pipe with rounded bends
  pipe(P,r,col,bend=r*3,n=8){const path=new T.CurvePath(),v=P.map(p=>V(...p));let s=v[0],k=0;
   for(let i=1;i<v.length;i++){const last=i===v.length-1,e=last?v[i]:v[i].clone().lerp(v[i-1],Math.min(.45,bend/v[i].distanceTo(v[i-1])));path.add(new T.LineCurve3(s,e));k++;
    if(!last){const f=v[i].clone().lerp(v[i+1],Math.min(.45,bend/v[i].distanceTo(v[i+1])));path.add(new T.QuadraticBezierCurve3(e,v[i],f));k+=4;s=f}}
   const pts=[];for(const c of path.curves)for(const q of c.getPoints(c.isLineCurve3?1:4))if(!pts.length||pts[pts.length-1].distanceTo(q)>.01)pts.push(q);
   const pl=new T.CurvePath();for(let i=1;i<pts.length;i++)pl.add(new T.LineCurve3(pts[i-1],pts[i]));
   // rings at the points themselves, so that long straights cost next to nothing
   const pos=[],nor=[],ix=[];let N=V(0,1,0);
   pts.forEach((c,i)=>{const t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();N=N.clone().addScaledVector(t,-N.dot(t));if(N.lengthSq()<.01)N=V(1,0,0).addScaledVector(t,-t.x);if(N.lengthSq()<.01)N=V(0,0,1);N.normalize();const B=t.clone().cross(N);
    for(let j=0;j<n;j++){const a=j/n*Math.PI*2,q=N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a));nor.push(q.x,q.y,q.z);pos.push(c.x+q.x*r,c.y+q.y*r,c.z+q.z*r);if(i){const A=(i-1)*n+j,D=(i-1)*n+(j+1)%n;ix.push(A,D,A+n,D,D+n,A+n)}}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);return add(g,col)},
  ring(x,y,z,r,t,col,n=20){return add(new T.TorusGeometry(r,t,3,n).rotateX(Math.PI/2).translate(x,y,z),col)},
  // handrail through [x, y, z] corners: two rails and posts
  rail(P,h=15,col=0xd6b45a,gap=36,t=1.5){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=Math.max(1,Math.round(L/gap));
   for(const f of[.55,1])K.rod([a[0],a[1]+h*f,a[2]],[b[0],b[1]+h*f,b[2]],t,col,4);
   for(let j=0;j<=m;j++){const f=j/m;K.bar(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+h/2,a[2]+(b[2]-a[2])*f,t*1.7,h,t*1.7,col)}}},
  // barrel roof, curved across x: a sheet with thickness, and filled gable ends below it
  barrel(x,y,z0,z1,w,rise,th,col,gable){const n=14,f=(i,o)=>{const u=i/n*2-1;return[x+u*(w+o),y+rise*(1-u*u)+o]};
   const strip=(A,B,flip)=>{const p=[],ix=[];A.forEach((a,i)=>{p.push(...a,...B[i]);if(i){const j=2*i;flip?ix.push(j-2,j,j-1,j-1,j,j+1):ix.push(j-2,j-1,j,j-1,j+1,j)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
   const E=(o,z)=>Array.from({length:n+1},(_,i)=>[...f(i,o),z]);
   add(strip(E(th,z0),E(th,z1)),col,2);add(strip(E(0,z1),E(th,z1),true),0xdfe1da);add(strip(E(0,z0),E(th,z0)),0xdfe1da);
   for(const s of[-1,1]){K.bar(x+s*(w+th*.5),y+th*.35,(z0+z1)/2,th*1.4,th*1.7,z1-z0,0xdfe1da)}
   const base=E(0,z1-7).map(p=>[p[0],y-1,p[2]]);add(strip(base,E(0,z1-7),true),gable,1);add(strip(base.map(p=>[p[0],p[1],z0+7]),E(0,z0+7)),gable,1)},
  // glazing: a dark frame with separate panes, some of them lit at night; face 'z' looks forward, 'x' to the side
  panes(x,y,z,w,h,n,rows,face='z',seed=0,lit=.6,frame=0x39474f){const sx=face==='x',B=(u,v,o,a,b,t,col,k)=>sx?K.bar(x+o,v,z+u,t,b,a,col,k):K.bar(x+u,v,z+o,a,b,t,col,k);
   B(0,y,0,w,h,4,frame);const pw=w/n,ph=h/rows;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const r=siteRnd(seed+i*13+j*57);B((i+.5)*pw-w/2,y-h/2+(j+.5)*ph,Math.sign(lit)*2.4,pw-4,ph-4,1.6,[0x4b6d7e,0x587e8c,0x3f5e70][Math.floor(r*3)],r<Math.abs(lit)?5+Math.min(.93,.25+r):4)}},
  person(x,z,y=0,ry=0,vest=0xf0992e){K.tube(x,y,z,3.4,3.8,11,0x2c3a4c,6);K.tube(x,y+11,z,4.4,3.6,9,vest,6);add(new T.IcosahedronGeometry(3.1,1).translate(x,y+22.4,z),0xf4f1e6)},
  car(x,z,col,ry=0,y=4){const g=[[skin([[0,0,0,26,11,6],[8,0,0,27,12,6],[12,0,0,25,10.5,6]]),col,0],[skin([[11,-2,0,17,10,5],[19,-3,0,12,8.4,4]]),0x33444f,4],[skin([[18.6,-3,0,12,8.4,4],[20,-3,0,10,7,4]]),col,0]];
   for(const dx of[-16,16])g.push([new T.CylinderGeometry(5,5,24.6,10).rotateX(Math.PI/2).translate(dx,1.5,0),0x24292d,0]);for(const[a,b,k]of g)add(a.rotateY(ry).translate(x,y,z),b,k)},
  // post-and-wire fence that follows the ground
  fence(P,h=30){for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(L/46);for(let j=0;j<=m;j++){const x=a[0]+(b[0]-a[0])*j/m,z=a[1]+(b[1]-a[1])*j/m,y=K.land(x,z);K.bar(x,y+h/2,z,2.6,h,2.6,0x5c6e66);if(j){const u=a[0]+(b[0]-a[0])*(j-1)/m,v=a[1]+(b[1]-a[1])*(j-1)/m,w=K.land(u,v);for(const f of[.12,.4,.68,.96])K.rod([u,w+h*f,v],[x,y+h*f,z],.9,0x7c8f86,3)}}}},
  // street lamp with its pool of light; s says which way the arm points (0 left, 2 right, 1 and 3 forward, -1 back)
  lamp(x,z,s){const dx=s===0?-26:s===2?26:0,dz=s===3?22:s===1?26:s===-1?-26:0;K.tube(x,0,z,2.8,1.8,92,0x38454d,6);K.bar(x+dx/2,92,z+dz/2,Math.abs(dx)||3,3,Math.abs(dz)||3,0x38454d);K.bar(x+dx,90,z+dz,dx?16:9,3.5,dx?9:16,0xfff0c8,6);K.pool(x+dx,z+dz,125)},
  lorry(x,z,cab,load,ry){const g=[[skin([[8,-8,0,62,14,3],[42,-8,0,62,14,3],[45,-8,0,60,12,3]]),load,0],[skin([[4,70,0,13,14,4],[26,70,0,13,14,4],[37,67,0,9,12,4]]),cab,0],[new THREE.BoxGeometry(3,11,22).translate(81.5,27,0),0x33444f,4],[new THREE.BoxGeometry(136,4,16).translate(4,7,0),0x38454d,0]];for(const dx of[-56,-40,28,70])g.push([new THREE.CylinderGeometry(6.4,6.4,29,10).rotateX(Math.PI/2).translate(dx,5,0),0x24292d,0]);for(const[a,c,k]of g)K.add(a.rotateY(ry).translate(x,4,z),c,k)},
  // weeping willow: a low crown with strands hanging to the ground
  willow(x,z,s,seed){const y=land(x,z),r=siteRnd,G=[0x8aa458,0x7b984e,0x97ad63][Math.floor(r(seed)*3)];K.tube(x,y-8,z,6*s,4*s,34*s,0x6f5b40,5,0,true);
   const T1=new T.Color(G),part=(dx,dy,dz,w,h,k,l)=>{const g=new T.SphereGeometry(1,k>1?6:8,k>1?4:5),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),low=Math.max(0,-vy),q=1+.1*Math.sin(vx*9+seed+k)*Math.cos(vz*8+k);p.setXYZ(i,vx*w*s*q*(1+.22*low),vy*h*s*(vy<0?1.25:1),vz*w*s*q*(1+.22*low));n.setXYZ(i,vx,vy*.7+.2,vz)}add(g.translate(x+dx*s,y+dy*s,z+dz*s),T1.clone().offsetHSL(0,0,l),-1)};
   part(0,52,0,24,20,1,.02);for(let i=0;i<4;i++){const a=i/4*6.283+r(seed)*3,d=15+4*r(seed+i);part(Math.cos(a)*d,33+5*r(seed+i*3),Math.sin(a)*d,14.5,22,i+2,-.03+.04*r(seed+i*7))}},
  // hedge along [x, z] corners, with a tree now and then
  hedge(P,seed=0,trees=.06,s=13){for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/(s*2.15)));
   for(let j=0;j<m;j++){const n=seed+i*61+j,f=(j+.5)/m,x=a[0]+(b[0]-a[0])*f+4*(siteRnd(n)-.5),z=a[1]+(b[1]-a[1])*f+4*(siteRnd(n+.5)-.5);if(siteRnd(n+.2)<trees)K.tree(x,z,.5+.35*siteRnd(n+.7),n);else K.bush(x,z,s*(.8+.4*siteRnd(n+.3)),n,[0x567c37,0x668b40,0x4b7334])}}},
  // several leafy lobes on a trunk
  tree(x,z,s,seed){const y=land(x,z),r=siteRnd,G=[0x5d8a3c,0x6f9a45,0x4c7936,0x86a650][Math.floor(r(seed)*4)];K.tube(x,y-8,z,5*s,3*s,34*s,0x75593d,5,0,true);
   const lobe=(dx,dy,dz,q,k)=>{const g=new T.IcosahedronGeometry(q*s,k),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)).normalize(),e=1+.16*Math.sin(v.x*7+seed)*Math.cos(v.z*6+v.y*5+seed);p.setXYZ(i,v.x*q*s*e,v.y*q*s*e*.92,v.z*q*s*e);n.setXYZ(i,v.x,v.y,v.z)}
    add(g.translate(x+dx*s,y+dy*s,z+dz*s),new T.Color(G).offsetHSL(0,0,(dy-52)*.0016),-1)};
   const a=r(seed+1)*6.3;lobe(0,48,0,27,1);lobe(17*Math.cos(a),40,17*Math.sin(a),19,0);lobe(-14*Math.cos(a+.8),58,-14*Math.sin(a+.8),18,0)},
  bush(x,z,s,seed,cols=[0x5c8439,0x7b9a48,0x4b7334]){const y=land(x,z);add(new T.IcosahedronGeometry(s,s>18?1:0).scale(1.25,.8,1.05).rotateY(seed).translate(x,y+s*.3,z),cols[Math.floor(siteRnd(seed)*cols.length)],-1)},
  // light that shows only after dark: a pool on the ground, and a wash up a wall
  pool(x,z,r,y=7,col=[.5,.33,.14]){const n=20,p=[],k=[];for(let i=0;i<n;i++)for(const[a,q,f]of[[0,0,1],[i+1,.45,.42],[i,.45,.42],[i,.45,.42],[i+1,.45,.42],[i,1,0],[i,1,0],[i+1,.45,.42],[i+1,1,0]]){const t=a/n*Math.PI*2;p.push(x+Math.cos(t)*r*q,y,z+Math.sin(t)*r*q);k.push(col[0]*f,col[1]*f,col[2]*f)}glow.push([p,k])},
  wash(x,y,z,w,h,ry=0,col=[.5,.36,.18]){const p=[],k=[],C=Math.cos(ry),S=Math.sin(ry),P=[[-1,1,0],[-.35,1,0],[.35,1,0],[1,1,0],[-.7,.45,0],[-.2,.45,.5],[.2,.45,.5],[.7,.45,0],[-.3,0,0],[-.12,0,1],[.12,0,1],[.3,0,0]];
   for(let r=0;r<2;r++)for(let i=0;i<3;i++){const a=r*4+i;for(const j of[a+4,a+5,a,a,a+5,a+1]){const[u,v,f]=P[j];p.push(x+u*w/2*C,y+v*h,z-u*w/2*S);k.push(col[0]*f,col[1]*f,col[2]*f)}}glow.push([p,k])},
  // join everything, darkening corners, undersides of neighbours and the foot of each wall
  async bake(){
   // make the shapes that were only noted down (see `later`), in their order
   later=false;const asked=list.splice(0);
   for(const e of asked){if(e[0]){list.push(e);continue}const a=list.length;e[1]();if(e.small)for(let i=a;i<list.length;i++)list[i][3]=1;for(const m of e.turns)for(let i=a;i<list.length;i++)list[i][0].applyMatrix4(m);if(performance.now()>=STEP.end)await stepRest()}
   // Keep shared vertices within each part. Separate parts retain their own
   // normals, colours and paint finishes even where their edges coincide.
   let n=0,indices=0;
   for(const [g] of list){
    n+=g.attributes.position.count;
    indices+=g.index?g.index.count:g.attributes.position.count;
   }
   const Index=n<65536?Uint16Array:Uint32Array,ix=new Index(indices);
   const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Uint8Array(n*3),kind=new Uint8Array(n);// finishes go up to 6 in steps of 1/40
   let o=0,next=0,part=0;const main=[];
   for(const[g,c,k,small]of list){
    const from=next;
    if(!(++part&7))await stepRest();
    const p=g.attributes.position.array,m=g.attributes.normal.array,cnt=p.length/3;
    const tint=.985+.03*siteRnd(next*.01);
    // only the shapes within reach of this part (190) can shade it
    let by=solids,big=false;
    if(k>=0){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<p.length;i+=3){if(p[i]<x0)x0=p[i];if(p[i]>x1)x1=p[i];if(p[i+1]<y0)y0=p[i+1];if(p[i+1]>y1)y1=p[i+1];if(p[i+2]<z0)z0=p[i+2];if(p[i+2]>z1)z1=p[i+2]}
     big=!small&&olMain((x1-x0)/1e3,(y1-y0)/1e3,(z1-z0)/1e3,y1/1e3);
     if(k<4)by=solids.filter(([bx,bz,w,d,h])=>{const dx=Math.max(bx-w/2-x1,x0-bx-w/2,0),dz=Math.max(bz-d/2-z1,z0-bz-d/2,0),dy=Math.max(y0-h,0);return dx*dx+dy*dy+dz*dz<=190.01**2})}
    if(g.index){for(const index of g.index.array)ix[next++]=o+index}
    else{for(let i=0;i<cnt;i++)ix[next++]=o+i}
    if(big){if(main[main.length-1]===from)main[main.length-1]=next;else main.push(from,next)}
    pos.set(p,o*3);nor.set(m,o*3);kind.fill(Math.round(40*Math.max(0,k)),o,o+cnt);
    for(let i=0;i<cnt;i++){const j=i*3,x=p[j],y=p[j+1],z=p[j+2],nx=m[j],ny=m[j+1],nz=m[j+2];let a=1;
     if(k===-1)a=.76+.3*Math.max(-.6,ny);
     else if(k<4){a-=.26*(1-Math.max(0,ny))*Math.exp(-Math.max(0,y)/38);
      for(const[bx,bz,w,d,h]of by){const dx=Math.max(Math.abs(x-bx)-w/2,0)*Math.sign(bx-x),dz=Math.max(Math.abs(z-bz)-d/2,0)*Math.sign(bz-z),dy=Math.min(h-y,0),q=Math.hypot(dx,dy,dz);if(q<4||q>190)continue;const f=(dx*nx+dy*ny+dz*nz)/q;if(f>-.2)a-=.3*(f*.8+.2)*(1-q/190)**2}}
     const shade=255*Math.max(.42,a)*tint,base=(o+i)*3;
     col[base]=Math.min(255,shade*c.r);
     col[base+1]=Math.min(255,shade*c.g);
     col[base+2]=Math.min(255,shade*c.b)}
    o+=cnt}
   const G=new T.BufferGeometry();G.setIndex(new T.BufferAttribute(ix,1));G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('color',new T.BufferAttribute(col,3,true));G.setAttribute('kind',new T.BufferAttribute(kind,1));G.userData.main=main;return G},
  bakeGlow(){const p=[],k=[];for(const[a,b]of glow){for(const v of a)p.push(v);for(const v of b)k.push(v)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(k,3));return G}
 };
 // a station has thousands of shapes, so asking for one only notes it down; bake() makes them a few at a time. These therefore return nothing
 const SMALL=new Set(['rod','pipe','ring','rail','person','car','fence','lorry','willow','hedge','tree','bush']);// too slight for the outline round a selected station (outline.js)
 let later=true;for(const n of['block','wall','bar','duct','tube','rod','pipe','ring','rail','barrel','panes','person','car','fence','lorry','willow','hedge','tree','bush']){const f=K[n];K[n]=(...a)=>{if(!later)return f(...a);const e=[null,()=>f(...a)];e.turns=[];e.small=SMALL.has(n);list.push(e)}}
 return K;
}

// ---------- fitting stations into the map ----------
const sitePlaces=[];
// stations drawn entirely by script, by the name they have in HERO: where their chimneys and far-off lights stand, and what draws them
const DRAWN={};
// layers: [name, distance at which it appears, function that draws it, whether it casts shadows]
function sitePlace(s,solids,layers){
 const f=s.sc/1000,base=s.group.position.y+.031,at=new THREE.Vector3(),m=s.group.matrixWorld;
 const land=(x,z)=>{at.set(x*f,0,z*f).applyMatrix4(m);return(siteLand(at.x,at.z)-base)/f};
 const light=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 const p={s,land,sea:-base/f,solids,material:siteMaterial(),light,layers,drawn:{},asked:{},groups:[],ready:false};sitePlaces.push(p);return p;
}
// a new group stays hidden until its station is complete (heroShow), or for a closer layer until the camera is near enough (updateSites)
function siteGroup(p,name){
 const s=p.s,g=new THREE.Group();g.visible=false;p.groups.push(g);g.name=name;g.position.copy(s.group.position);g.position.y+=.031;g.rotation.y=s.group.rotation.y;g.scale.setScalar(s.sc/1000);TG[s.t].add(g);return g;
}
// for a station's copy seen from a distance: the same drawing, with each tree, bush and piece of hedge as one plain shape
function plainPlants(K){const leaf=(x,z,r,y,c)=>K.add(new THREE.IcosahedronGeometry(r,0).translate(x,K.land(x,z)+y,z),c,-1);
 K.tree=(x,z,q)=>leaf(x,z,33*q,44*q,0x5d8a3c);K.willow=(x,z,q)=>leaf(x,z,36*q,40*q,0x8aa458);K.bush=(x,z,r)=>K.add(new THREE.OctahedronGeometry(r*1.15,0).translate(x,K.land(x,z)+r*.3,z),0x5c8439,-1);return K}
async function siteLayer(p,g,build,shadow){
 const K=siteKit(p.land,p.solids);K.sea=p.sea;await stepRest();build(K);await stepRest();
 const m=new THREE.Mesh(packNormals(await K.bake()),p.material);m.receiveShadow=true;m.castShadow=shadow;g.add(m);
 if(K.glow.length){const l=new THREE.Mesh(K.bakeGlow(),p.light);l.renderOrder=2;g.add(l)}
 return g;
}
// a sheet laid over the land in small squares: x and z ranges, squares each way, height above the land, and which squares to leave out
function siteSheet(land,x0,z0,w,d,nx,nz,lift,skip){
 const pos=[],uv=[],ix=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*w/nx,z=z0+j*d/nz;pos.push(x,land(x,z)+lift,z);uv.push(i/nx,1-j/nz);
  if(i&&j){const e=j*(nx+1)+i,c=e-1,A=e-nx-2,B=A+1;if(!skip||!skip(Math.min(...[A,B,c,e].map(q=>pos[q*3+1]))))ix.push(A,c,B,B,c,e)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return geo;
}
// Distances are in map units. A small gap between showing and hiding stops flicker while orbiting.
function updateSites(){
 for(const p of sitePlaces){
  if(!p.ready||!TG[p.s.t].visible)continue;
  const d=camera.position.distanceTo(p.s.group.position),night=U_NIGHT.value;
  p.light.opacity=night;p.light.visible=night>.01;if(p.tick)p.tick();
  // from far away the shapes give way to a plain copy, so that many detailed stations don't add up
  if(p.swap){const[near,plain,far]=p.swap,show=d<far*SIZE.site+(near.visible?1:0);if(show!==near.visible){near.visible=show;plain.visible=!show;renderer.shadowMap.needsUpdate=true}}
  for(const[key,far,build,shadow]of p.layers){const limit=far*SIZE.site;// smaller models show their detail from closer, at the same size on the screen
   const g=p.drawn[key];
   if(!g){
    // begin before it's needed, so that it's ready by the time it should show
    if(d<limit*1.3&&!p.asked[key]){p.asked[key]=true;stepJob(p.s,async()=>{const n=siteGroup(p,p.s.name+': '+key);await siteLayer(p,n,build,shadow&&innerWidth>=700);await stepWarm([n]);p.drawn[key]=n;if(camera.position.distanceTo(p.s.group.position)<limit){n.visible=true;renderer.shadowMap.needsUpdate=true;stepFade([n])}})}
    continue;
   }
   const show=d<limit+(g.visible?1:0);if(show!==g.visible){g.visible=show;renderer.shadowMap.needsUpdate=true}
  }
 }
}
