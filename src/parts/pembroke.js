/* ---------- Pembroke: five gas units on the edge of Milford Haven ----------
 Everything here is drawn by script, with nothing extra to download. Lengths are in thousandths of the
 station's scale (the 1000-high chimneys stand for about 75 m), x runs along the row of units and +z faces the front.
   pembrokeGround   levels the land when the map is built, and dresses the simple model used from far away
   pembrokePaint    paints the yard, roads and soft contact shadows
   pembrokeKit      small set of shape makers; each layer ends up as one mesh, plus one for its pools of light
   pembrokeShell    the main shapes, always shown once the detailed stations have loaded
   pembrokeBuildings, pembrokeEquipment   finer things that appear as the camera comes closer
 Small fittings are illustrative, not surveyed. */
const PEMB={
 units:[-660,-330,0,330,660],
 // solid shapes that shade the ground and their neighbours: x, z, width, depth, height
 solids:[...[-660,-330,0,330,660].flatMap(x=>[[x,30,286,250,240],[x,-330,232,290,430],[x,-610,96,96,300],[x,238,104,58,60]]),
  [0,15,1600,190,185],[250,585,300,92,84],[352,640,96,110,84],[-300,560,84,150,60],[735,575,104,104,96],[858,575,104,104,96],[590,560,110,70,48]],
 // roads: width, then corner points
 roads:[[58,[-935,-520],[-935,430],[935,430],[935,-738],[-190,-738]],[50,[-935,300],[-935,470],[-1010,560],[-1050,700],[-1130,850],[-1180,910]],[44,[62,430],[62,706],[440,706],[440,430]],[44,[-165,200],[-165,430]],[44,[495,200],[495,430]]],
 yard:[[-975,-500],[-800,-560],[-420,-690],[-180,-785],[420,-790],[960,-775],[985,-300],[975,250],[985,520],[930,665],[640,690],[470,745],[40,745],[-240,700],[-560,715],[-860,705],[-985,500],[-990,0]],
 pond:[[560,850],[660,800],[790,815],[850,880],[790,950],[680,935],[590,965],[530,915]],
 rnd:i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)}
};
// height of the drawn land, following the same triangles as the terrain mesh, so that things laid on it neither sink nor float
function pembrokeLand(x,z){
 const fx=(x-HM.x0)/HST,fz=(z-HM.z0)/HST,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j;
 const a=HY[hIdx(i,j)],b=HY[hIdx(i+1,j)],c=HY[hIdx(i,j+1)],d=HY[hIdx(i+1,j+1)];
 if((i+j)&1)return u+w<=1?a+(b-a)*u+(c-a)*w:d+(c-d)*(1-u)+(b-d)*(1-w);
 return w>=u?a+(d-c)*u+(c-a)*w:a+(b-a)*u+(d-b)*w;
}
function pembrokeGround(g,x,z,w,d){
 const a=g.rotation.y,C=Math.cos(a),S=Math.sin(a),k=w/2;
 const Y=Math.max(.13,groundY(x,z)),P=TERG.attributes.position;
 const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST),R=Math.ceil(4/HST);
 // level the site and ease back into the hillside; the sea floor and the shore are left alone
 for(let j=Math.max(0,cj-R);j<=Math.min(HH-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(HW-1,ci+R);i++){
  const n=j*HW+i,dx=P.getX(n)-x,dz=P.getZ(n)-z,u=dx*C-dz*S,v=dz*C+dx*S;
  const r=Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-d/2));
  if(r>1.02||HB[n]<80)continue;
  let f=clamp((r-.32)/.7,0,1);f=f*f*(3-2*f);
  HY[n]=Y+(HY[n]-Y)*f;P.setY(n,HY[n]);
 }
 P.needsUpdate=true;TERG.computeVertexNormals();g.position.y=Y-.0305;
 // everything added from here on belongs to the simple model, and goes when the detailed one arrives
 g.userData.n0=g.children.length;
 const slab=(u,v,l,b)=>g.add(mesh(box(l*k,.003,b*k),SM.conc2,u*k,.0306,v*k,false));
 slab(0,-.1,1.8,1);slab(-.56,.56,.6,.28);slab(.3,.6,.4,.24);
 road(g,-.93*k,.43*k,.93*k,.43*k,.05*k);road(g,.93*k,-.6*k,.93*k,.43*k,.05*k);
}

// ---------- the painted yard ----------
function pembrokePaint(){
 // Size the yard once when the station loads. Keep the prototype's phone
 // resolution for high quality, and use a smaller surface on lower settings.
 const N=Q.lvl>=2?512:1024,cv=document.createElement('canvas');cv.width=cv.height=N;
 const c=cv.getContext('2d'),q=N/2600,rnd=PEMB.rnd,TAU=Math.PI*2;c.setTransform(q,0,0,q,1300*q,1150*q);c.lineCap=c.lineJoin='round';
 const rect=(col,x,z,w,d)=>{c.fillStyle=col;c.fillRect(x-w/2,z-d/2,w,d)};
 const blobby=P=>{c.beginPath();const n=P.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.moveTo(...m(P[n-1],P[0]));for(let i=0;i<n;i++)c.quadraticCurveTo(...P[i],...m(P[i],P[(i+1)%n]));c.closePath()};
 const line=(P,r=60)=>{c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)c.arcTo(...P[i],...P[i+1],r);c.lineTo(...P[P.length-1])};
 const stroke=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 // soft-edged copy of the current path (a far-off shape that casts only its shadow here, which every browser can draw)
 const soft=(col,blur,draw)=>{c.save();c.shadowColor=col;c.shadowBlur=blur*q;c.shadowOffsetX=6000*q;c.translate(-6000,0);c.fillStyle='#000';draw();c.restore()};
 // worn grass, thinning out into the hillside
 for(const[col,b]of[['rgba(136,142,88,.6)',150],['rgba(158,150,108,.75)',46]])soft(col,b,()=>{blobby(PEMB.yard);c.fill()});
 // gravel, with a ragged edge
 blobby(PEMB.yard);c.fillStyle='#a9a390';c.fill();
 c.save();blobby(PEMB.yard);c.clip();
 for(let i=0;i<9000;i++){c.fillStyle=['rgba(214,207,186,.34)','rgba(92,88,76,.26)','rgba(140,146,96,.24)'][i%3];const s=3+rnd(i)*6;c.fillRect(-1000+2000*rnd(i+.3),-800+1560*rnd(i+.7),s,s*.8)}
 c.restore();
 for(let i=0;i<PEMB.yard.length;i++){const A=PEMB.yard[i],B=PEMB.yard[(i+1)%PEMB.yard.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(let t=0;t<L;t+=13){const r=rnd(i*97+t),f=t/L;c.fillStyle=r>.5?'rgba(112,134,70,.75)':'rgba(131,146,84,.7)';c.beginPath();c.ellipse(A[0]+(B[0]-A[0])*f+(rnd(t+i)-.5)*46,A[1]+(B[1]-A[1])*f+(rnd(t*3+i)-.5)*46,6+15*r,5+9*rnd(r),r*3,0,TAU);c.fill()}}
 // lawns
 const lawn=(P,col='#87a05a')=>{blobby(P);stroke('#d0cab8',9);c.fillStyle=col;c.fill();c.save();c.clip();for(let i=0;i<30;i++){c.fillStyle=i%2?'rgba(158,184,102,.28)':'rgba(82,112,50,.12)';c.fillRect(-1000+i*70,440,35,360)}c.restore()};
 lawn([[95,470],[250,466],[405,470],[412,530],[250,524],[95,530]]);lawn([[-262,480],[-20,476],[26,560],[24,690],[-110,690],[-240,655]]);lawn([[482,640],[620,648],[900,640],[880,672],[620,682],[480,690]]);
 // concrete around each unit, cast in bays
 for(const x of PEMB.units)for(let i=0;i<4;i++)for(let j=0;j<11;j++){const r=rnd(x+i*7+j*31),t=172+r*17|0;rect(`rgb(${t+6},${t+3},${t-8})`,x-123+i*82,-655+j*88,80,86)}
 rect('#b9b5a6',0,322,1800,72);for(let i=0;i<=22;i++)rect('rgba(92,88,78,.5)',-900+i*82,322,3,72);
 // roads: pale kerb, dark surface, wheel tracks, then dashes
 for(const[w,...P]of PEMB.roads){line(P);stroke('#cbc6b6',w+13)}
 for(const[w,...P]of PEMB.roads){line(P);stroke('#73767a',w)}
 for(const[w,...P]of PEMB.roads){line(P);stroke('rgba(150,152,150,.22)',w*.62);line(P);stroke('rgba(115,118,122,1)',w*.2);c.setLineDash([24,30]);c.lineCap='butt';line(P);stroke('#e6e2d2',3.6);c.setLineDash([]);c.lineCap='round'}
 // zebra crossing and stop lines, car park, transformer bays, switchyard stone
 for(let i=0;i<6;i++)rect('#ece8da',160,408+i*10,42,5.5);
 rect('#7c7e80',250,704,330,62);for(let i=0;i<=9;i++)rect('#e8e4d6',98+i*34,716,2.6,38);
 for(const x of PEMB.units){rect('#8d897d',x,238,128,84);rect('#c2beb0',x,238,120,76);rect('#99958a',x,238,108,64);c.strokeStyle='#d8b040';c.lineWidth=3;c.strokeRect(x-126,165,84,92);for(let i=0;i<4;i++){c.beginPath();c.moveTo(x-124+i*21,255);c.lineTo(x-104+i*21,235);c.stroke()}}
 rect('#cdc8b9',-630,572,494,232);rect('#b7b4ab',-630,572,480,218);
 for(let i=0;i<1700;i++){const s=3+rnd(i+.1)*4;rect(i%2?'rgba(228,225,214,.55)':'rgba(96,95,90,.35)',-868+476*rnd(i),465+214*rnd(i+.5),s,s)}
 rect('#bcb8aa',795,575,262,140);rect('#b1ad9f',590,560,150,104);
 // stains and patches
 for(let i=0;i<60;i++){c.fillStyle=i%3?'rgba(66,62,54,.07)':'rgba(236,230,212,.09)';c.beginPath();c.ellipse(-880+1760*rnd(i+3),-640+1040*rnd(i+9),20+60*rnd(i),12+26*rnd(i+1),rnd(i)*3,0,TAU);c.fill()}
 // pond margin
 soft('rgba(120,112,70,.8)',36,()=>{blobby(PEMB.pond);c.fill()});blobby(PEMB.pond);stroke('#a39a72',26);c.fillStyle='#4d7470';c.fill();
 // contact shadows: a wide soft one, then a tight dark one
 for(const[blur,al]of[[80,.34],[26,.42]])for(const[x,z,w,d,h]of PEMB.solids)soft(`rgba(30,34,38,${al*Math.min(1,.45+h/400)})`,blur*Math.min(1,.35+h/300),()=>c.fillRect(x-w/2,z-d/2,w,d));
 const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.95,envMapIntensity:.05,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}

// ---------- one material for the whole station ----------
// The `kind` of each part picks its finish: 0 plain, 1 ribbed wall, 2 seamed roof, 4 glass, 5 to 5.9 windows that light up (brighter with the fraction), 6 lamps.
function pembrokeMaterial(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74,envMapIntensity:.2});m.extensions={derivatives:true};
 m.onBeforeCompile=sh=>{sh.uniforms.uNt=U_NIGHT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;varying float vK;varying vec3 vL,vLn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind;vL=position;vLn=normal;');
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
function pembrokeKit(land){
 const T=THREE,list=[],glow=[],V=(x,y,z)=>new T.Vector3(x,y,z);
 const add=(g,col,kind=0)=>{list.push([g,new T.Color(col),kind]);return g};
 // a skin over rounded rectangles [y, centre x, centre z, half width, half depth, corner]: its bevels catch the light like a moulded kit
 const skin=(rings,cap=true,n=3)=>{const p=[],ix=[],m=4*(n+1);
  for(const[y,x,z,w,d,r0]of rings){const r=Math.min(r0,w,d);for(let q=0;q<4;q++)for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2,sx=q===0||q===3?1:-1,sz=q<2?1:-1;p.push(x+sx*(w-r)+r*Math.cos(a),y,z+sz*(d-r)+r*Math.sin(a))}}
  for(let k=0;k+1<rings.length;k++)for(let i=0;i<m;i++){const a=k*m+i,b=k*m+(i+1)%m;ix.push(a,a+m,b,b,a+m,b+m)}
  if(cap){const l=rings[rings.length-1],o=(rings.length-1)*m,t=p.length/3;p.push(l[1],l[0],l[2]);for(let i=0;i<m;i++)ix.push(t,o+(i+1)%m,o+i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 const K={list,glow,V,add,skin,land,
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
   B(0,y,0,w,h,4,frame);const pw=w/n,ph=h/rows;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const r=PEMB.rnd(seed+i*13+j*57);B((i+.5)*pw-w/2,y-h/2+(j+.5)*ph,Math.sign(lit)*2.4,pw-4,ph-4,1.6,[0x4b6d7e,0x587e8c,0x3f5e70][Math.floor(r*3)],r<Math.abs(lit)?5+Math.min(.93,.25+r):4)}},
  person(x,z,y=0,ry=0,vest=0xf0992e){K.tube(x,y,z,3.4,3.8,11,0x2c3a4c,6);K.tube(x,y+11,z,4.4,3.6,9,vest,6);add(new T.IcosahedronGeometry(3.1,1).translate(x,y+22.4,z),0xf4f1e6)},
  car(x,z,col,ry=0,y=4){const g=[[skin([[0,0,0,26,11,6],[8,0,0,27,12,6],[12,0,0,25,10.5,6]]),col,0],[skin([[11,-2,0,17,10,5],[19,-3,0,12,8.4,4]]),0x33444f,4],[skin([[18.6,-3,0,12,8.4,4],[20,-3,0,10,7,4]]),col,0]];
   for(const dx of[-16,16])g.push([new T.CylinderGeometry(5,5,24.6,10).rotateX(Math.PI/2).translate(dx,1.5,0),0x24292d,0]);for(const[a,b,k]of g)add(a.rotateY(ry).translate(x,y,z),b,k)},
  // several leafy lobes on a trunk
  tree(x,z,s,seed){const y=land(x,z),r=PEMB.rnd,G=[0x5d8a3c,0x6f9a45,0x4c7936,0x86a650][Math.floor(r(seed)*4)];K.tube(x,y-8,z,5*s,3*s,34*s,0x75593d,5,0,true);
   const lobe=(dx,dy,dz,q,k)=>{const g=new T.IcosahedronGeometry(q*s,k),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)).normalize(),e=1+.16*Math.sin(v.x*7+seed)*Math.cos(v.z*6+v.y*5+seed);p.setXYZ(i,v.x*q*s*e,v.y*q*s*e*.92,v.z*q*s*e);n.setXYZ(i,v.x,v.y,v.z)}
    add(g.translate(x+dx*s,y+dy*s,z+dz*s),new T.Color(G).offsetHSL(0,0,(dy-52)*.0016),-1)};
   const a=r(seed+1)*6.3;lobe(0,48,0,27,1);lobe(17*Math.cos(a),40,17*Math.sin(a),19,0);lobe(-14*Math.cos(a+.8),58,-14*Math.sin(a+.8),18,0)},
  bush(x,z,s,seed,cols=[0x5c8439,0x7b9a48,0x4b7334]){const y=land(x,z);add(new T.IcosahedronGeometry(s,s>18?1:0).scale(1.25,.8,1.05).rotateY(seed).translate(x,y+s*.3,z),cols[Math.floor(PEMB.rnd(seed)*cols.length)],-1)},
  // light that shows only after dark: a pool on the ground, and a wash up a wall
  pool(x,z,r,y=7,col=[.5,.33,.14]){const n=20,p=[],k=[];for(let i=0;i<n;i++)for(const[a,q,f]of[[0,0,1],[i+1,.45,.42],[i,.45,.42],[i,.45,.42],[i+1,.45,.42],[i,1,0],[i,1,0],[i+1,.45,.42],[i+1,1,0]]){const t=a/n*Math.PI*2;p.push(x+Math.cos(t)*r*q,y,z+Math.sin(t)*r*q);k.push(col[0]*f,col[1]*f,col[2]*f)}glow.push([p,k])},
  wash(x,y,z,w,h,ry=0,col=[.5,.36,.18]){const p=[],k=[],C=Math.cos(ry),S=Math.sin(ry),P=[[-1,1,0],[-.35,1,0],[.35,1,0],[1,1,0],[-.7,.45,0],[-.2,.45,.5],[.2,.45,.5],[.7,.45,0],[-.3,0,0],[-.12,0,1],[.12,0,1],[.3,0,0]];
   for(let r=0;r<2;r++)for(let i=0;i<3;i++){const a=r*4+i;for(const j of[a+4,a+5,a,a,a+5,a+1]){const[u,v,f]=P[j];p.push(x+u*w/2*C,y+v*h,z-u*w/2*S);k.push(col[0]*f,col[1]*f,col[2]*f)}}glow.push([p,k])},
  // join everything, darkening corners, undersides of neighbours and the foot of each wall
  bake(){
   // Keep shared vertices within each part. Separate parts retain their own
   // normals, colours and paint finishes even where their edges coincide.
   let n=0,indices=0;
   for(const [g] of list){
    n+=g.attributes.position.count;
    indices+=g.index?g.index.count:g.attributes.position.count;
   }
   const Index=n<65536?Uint16Array:Uint32Array,ix=new Index(indices);
   const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Uint8Array(n*3),kind=new Float32Array(n);
   let o=0,next=0;
   for(const[g,c,k]of list){
    const p=g.attributes.position.array,m=g.attributes.normal.array,cnt=p.length/3;
    const tint=.985+.03*PEMB.rnd(next*.01);
    if(g.index){for(const index of g.index.array)ix[next++]=o+index}
    else{for(let i=0;i<cnt;i++)ix[next++]=o+i}
    pos.set(p,o*3);nor.set(m,o*3);kind.fill(Math.max(0,k),o,o+cnt);
    for(let i=0;i<cnt;i++){const j=i*3,x=p[j],y=p[j+1],z=p[j+2],nx=m[j],ny=m[j+1],nz=m[j+2];let a=1;
     if(k===-1)a=.76+.3*Math.max(-.6,ny);
     else if(k<4){a-=.26*(1-Math.max(0,ny))*Math.exp(-Math.max(0,y)/38);
      for(const[bx,bz,w,d,h]of PEMB.solids){const dx=Math.max(Math.abs(x-bx)-w/2,0)*Math.sign(bx-x),dz=Math.max(Math.abs(z-bz)-d/2,0)*Math.sign(bz-z),dy=Math.min(h-y,0),q=Math.hypot(dx,dy,dz);if(q<4||q>190)continue;const f=(dx*nx+dy*ny+dz*nz)/q;if(f>-.2)a-=.3*(f*.8+.2)*(1-q/190)**2}}
     const shade=255*Math.max(.42,a)*tint,base=(o+i)*3;
     col[base]=Math.min(255,shade*c.r);
     col[base+1]=Math.min(255,shade*c.g);
     col[base+2]=Math.min(255,shade*c.b)}
    o+=cnt}
   const G=new T.BufferGeometry();G.setIndex(new T.BufferAttribute(ix,1));G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('color',new T.BufferAttribute(col,3,true));G.setAttribute('kind',new T.BufferAttribute(kind,1));return G},
  bakeGlow(){const p=[],k=[];for(const[a,b]of glow){for(const v of a)p.push(v);for(const v of b)k.push(v)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(k,3));return G}
 };
 return K;
}

// colours: slate at the foot rising to pale grey, so that the big shapes sit down into the landscape
const PEMBC={slate:0x4c6b7b,mid:0x7fa1af,pale:0xbccace,cream:0xcfd1c8,roof:0xa4b5bb,trim:0xdcded6,ink:0x38454d,steel:0x9aa5a8,conc:0xb3aea0,yellow:0xd0a13c,galv:0xb9c0be,pipe:0xc3c8c2,green:0x64876f};

// ---------- main shapes ----------
function pembrokeShell(K){
 const C=PEMBC,{units,rnd}=PEMB;
 K.wall(0,15,1590,190,6,0,[[34,C.slate],[172,0x5f7882]]);K.block(0,172,15,1594,10,194,C.roof,2,6,3);
 units.forEach((x,i)=>{
  // turbine hall under a shallow barrel roof
  K.wall(x,30,286,250,12,0,[[30,0x56616a],[96,C.slate],[166,C.mid],[238,C.pale]]);
  K.barrel(x,237,-104,164,145,44,7,C.roof,C.pale);
  // boiler house: softly rounded, stepped in at the top
  K.wall(x,-330,232,290,24,0,[[30,0x56616a],[150,C.slate],[290,C.mid],[412,C.pale]]);
  K.add(K.skin([[408,x,-330,119,148,26],[420,x,-330,120,149,26],[425,x,-330,117,146,24],[425,x,-330,108,137,18],[414,x,-330,107,136,18]]),C.trim);
  K.block(x-6,412,-352,150,46,176,C.pale,1,14,7);
  // hot gas duct in, widening towards the boiler
  K.duct([[-186,x,196,96,104,12],[-150,x,176,80,78,12],[-90,x,150,60,50,10]],C.steel);
  // air intake: a filter house standing on the hall roof, with its duct bending down behind
  K.block(x,300,-62,196,92,96,C.cream,1,10,7);K.block(x,276,-66,150,28,72,C.steel,0,8,3);
  for(let j=0;j<4;j++)K.add(K.skin([[0,0,0,94,1.6,1],[27,0,0,94,1.6,1]]).rotateX(.95).translate(x,303+j*21,-14),j%2?C.trim:0xc2c7c0);
  K.bar(x,344,-13,180,82,3,C.ink);
  // gas leaves through a tapering duct to the chimney
  K.duct([[-588,x,120,30,78,14],[-536,x,150,62,104,14],[-470,x,182,92,136,14]],C.steel);
  K.tube(x,0,-610,60,56,20,C.conc,20);
  K.tube(x,18,-610,46,37,96,0x89959a,20,0,true);K.tube(x,112,-610,37,34,690,0xb9bfbc,20,0,true,5);K.tube(x,798,-610,34,33,130,0xa2a9a8,20,0,true);
  K.tube(x,926,-610,33.5,33.5,66,0x4a5358,20,0,true);K.ring(x,993,-610,32,4,0x343c41);K.add(new THREE.CircleGeometry(31,20).rotateX(-Math.PI/2).translate(x,984,-610),0x171b1e);
  for(const h of[300,560,770]){K.tube(x,h,-610,50,50,5,0x7e898c,20)}
  // transformer
  K.block(x+6,8,238,66,42,40,C.green,0,6,4);
 });
 // offices: two wings with planted roofs, and a round glazed entrance
 for(const[x,z,w,d]of[[250,585,300,92],[352,640,96,110]]){K.block(x,0,z,w,84,d,C.cream,0,14,4);K.block(x,82,z,w+8,6,d+8,C.trim,0,16,2);K.add(K.skin([[88,x,z,w/2-6,d/2-6,10],[91,x,z,w/2-10,d/2-10,10]]),0x7f9a55)}
 K.tube(178,0,632,34,34,92,0x55798a,20,5.35);K.tube(178,90,632,39,39,6,C.trim,24);
 // switchgear building, water tanks, gas reception
 K.wall(-300,560,84,150,10,0,[[18,0x56616a],[54,C.mid]]);K.block(-300,53,560,90,8,156,C.roof,2,10,3);
 for(const x of[735,858]){K.tube(x,0,575,54,54,8,C.conc,24);K.tube(x,8,575,50,50,82,C.trim,28,1);K.add(new THREE.SphereGeometry(50,28,5,0,Math.PI*2,0,Math.PI/2).scale(1,.3,1).translate(x,90,575),C.pale)}
 K.block(590,0,560,110,46,70,C.mid,1,8,4);K.block(590,45,560,116,6,76,C.roof,0,8,2);
 // sea wall under the north-west corner, where the land falls away
 K.add(K.skin([[-330,-625,-560,212,128,34],[-60,-625,-560,196,110,30],[-2,-625,-560,194,108,30],[3,-625,-560,190,104,28]]),C.conc);
 // cooling water: a trestle out over the Haven to the pump house
 K.block(-935,-12,-700,74,14,330,C.conc,0,6,3);K.block(-935,-14,-905,190,18,128,C.conc,0,12,4);
 for(const[x,z]of[[-962,-640],[-908,-640],[-962,-740],[-908,-740],[-1010,-860],[-860,-860],[-1010,-950],[-860,-950],[-935,-950]])K.tube(x,-520,z,8,8,512,0x8d8a80,8,0,true);
 K.wall(-950,-912,120,80,10,4,[[22,0x56616a],[62,C.mid]]);K.barrel(-950,61,-956,-868,61,18,4,C.roof,C.mid);
 for(const s of[-1,1])K.pipe([[-935+s*15,17,-868],[-935+s*15,17,-505],[-935+s*15,17,-440],[-935+s*15,-14,-400]],11,0x6f8f98,24,10);
 // pond
 {const P=PEMB.pond.map(([x,z])=>new THREE.Vector3(x,0,z)),q=new THREE.CatmullRomCurve3(P,true).getPoints(40),y=K.land(690,880)+5,g=new THREE.BufferGeometry(),p=[];
  for(let i=0;i<40;i++)p.push(690,y,880,q[i+1].x,y,q[i+1].z,q[i].x,y,q[i].z);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0)g.scale(1,1,1).attributes.normal.array.fill(0),g.attributes.normal.array.forEach((_,i,a)=>{if(i%3===1)a[i]=1});K.add(g,0x4f8f96,4)}
 // woodland in loose groups, thickest on the landward side; nothing stands on roads, in the pond or in the sea
 const dry=(x,z)=>K.land(x,z)>-150&&!(x>505&&x<880&&z>775&&z<990)&&!(x<-930&&x>-1215&&Math.abs(z-(470+(-x-930)*1.75))<70+Math.max(0,x+1000)*.4);let t=0;
 for(const[cx,cz,rx,rz,n]of[[1120,-560,90,150,9],[1130,-150,80,150,8],[1110,250,70,130,6],[1080,560,80,90,6],[940,790,90,70,5],[330,880,170,60,9],[-60,860,120,60,6],[-600,860,190,70,10],[-1080,380,60,90,3],[-1090,-60,60,170,7],[-1085,-380,60,80,4],[520,-930,260,60,9],[60,-930,150,50,4]])
  for(let i=0;i<n;i++){t++;const a=rnd(t)*6.28,r=Math.sqrt(rnd(t+.4)),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(!dry(x,z))continue;K.tree(x,z,.72+.62*rnd(t+.8),t);if(i%2)K.bush(x+40*Math.cos(a*3),z+34*Math.sin(a*3),13+8*rnd(t),t)}
 for(let i=0;i<30;i++){const x=-880+i*30;if(x<0&&x>-880)K.bush(x,742+6*Math.sin(i*2),13+5*rnd(i),i+200,[0x567c37,0x668b40])}
 for(const[x,z]of[[110,500],[395,500],[-60,520],[-190,640],[-20,650]])K.tree(x,z,.62,x+z);
}

// ---------- closer: glazing, doors, plant on the roofs, the switchyard ----------
function pembrokeBuildings(K){
 const C=PEMBC,{units,rnd}=PEMB,digit=[,'bc','abged','abgcd','fgbc','afgcd'];
 units.forEach((x,i)=>{
  // hall front: glazing under the roof, roller door with a canopy, louvres, unit number
  K.panes(x+14,190,156,218,44,9,1,'z',i*17,.72);K.bar(x,30,155.5,280,4,4,C.trim);K.bar(x,166,156,284,5,5,C.trim);
  K.bar(x-84,52,156,80,96,6,C.trim);for(let j=0;j<8;j++)K.bar(x-84,9+j*11.4,159.5,70,9.4,3,j===5?0x7f98a0:0xc7ccc6);
  K.add(K.skin([[0,0,0,50,17,5],[4,0,0,50,17,5],[6,0,0,47,14,5]]).rotateX(.1).translate(x-84,104,172),C.yellow);
  K.bar(x+88,24,156,22,40,5,C.trim);K.bar(x+88,23,159,16,36,3,0x4d6f7c);
  K.bar(x+30,58,156,62,50,5,C.ink);for(let j=0;j<6;j++)K.bar(x+30,38+j*8.2,159.5,58,3,5,C.steel,0,0,.5);
  const s=7,dx=x-111,dy=190;K.bar(dx,dy,155.5,26,36,3,C.slate);for(const[k,a,b,w,h]of[['a',0,2,2*s,3],['g',0,0,2*s,3],['d',0,-2,2*s,3],['f',-1,1,3,2*s],['b',1,1,3,2*s],['e',-1,-1,3,2*s],['c',1,-1,3,2*s]])if(digit[i+1].includes(k))K.bar(dx+a*s,dy+b*s*(b%2?1:.98),158,w,h,3,0xf1efe4);
  // roof ventilators along the crown, rooflights either side
  for(let j=0;j<3;j++){const z=134-j*42;K.tube(x,284,z,8,8,9,C.steel,10);K.tube(x,293,z,13,9,5,C.trim,12)}
  for(const q of[-1,1])for(let j=0;j<3;j++)K.add(new THREE.BoxGeometry(32,5,28).rotateZ(-q*.34).translate(x+q*84,275.6,128-j*42),0x7fa3ae,j%2?5.3:4);
  // rear of the filter house and its frame
  for(const q of[-1,1]){K.bar(x+q*95,346,-14,6,94,8,C.trim);K.bar(x+q*88,276,-28,7,44,7,C.steel)}
  // boiler house: louvre bands, corner glazing, access doors
  for(const q of[-1,1]){K.bar(x+q*116.5,340,-330,3,52,170,C.ink);for(let j=0;j<6;j++)K.bar(x+q*118.5,318+j*9,-330,5,3.4,168,C.steel);K.bar(x+q*116.5,290,-330,4,6,240,C.trim)}
  K.bar(x,290,-476,186,6,4,C.trim);K.bar(x,350,-476,140,56,3,C.ink);for(let j=0;j<6;j++)K.bar(x,328+j*9,-478,136,3.4,5,C.steel);
  // steam drums and silencers on the boiler roof
  K.add(new THREE.CylinderGeometry(17,17,150,14).rotateZ(Math.PI/2).translate(x,444,-234),C.pipe);for(const q of[-1,1]){K.add(new THREE.SphereGeometry(17,14,8).scale(.6,1,1).translate(x+q*75,444,-234),C.pipe);K.bar(x+q*46,424,-234,10,20,30,C.steel)}
  for(const q of[-1,0,1]){K.tube(x+q*42,456,-390,10,10,34,C.pipe,12);K.tube(x+q*42,490,-390,13,13,5,C.steel,12)}
  K.pipe([[x+60,444,-234],[x+92,444,-234],[x+92,444,-300],[x+92,418,-300]],7,C.trim,14);
  for(let j=0;j<4;j++)K.bar(x-58+j*35,459,-318,24,3,48,C.ink);
  // expansion joints and stiffeners on the ducts
  for(const[z,y,w,h]of[[-118,163,154,136],[-166,185,180,186]]){K.bar(x,y+h/2-4,z,w-16,9,8,0x7a868a);for(const q of[-1,1])K.bar(x+q*(w/2-4),y,z,9,h-14,8,0x7a868a)}
  // transformer: cooling fins, oil tank, bushings, blast walls
  for(const q of[-1,1])for(let j=0;j<6;j++)K.bar(x+6+q*41,30,222+j*6.5,14,34,3,0x56775f);
  K.add(new THREE.CylinderGeometry(7,7,50,12).rotateZ(Math.PI/2).translate(x+6,64,228),C.green);
  for(let j=-1;j<2;j++){K.tube(x+6+j*19,50,246,3.2,2.2,24,0xa9674c,8);for(let k=0;k<3;k++)K.tube(x+6+j*19,54+k*6,246,5.4,5.4,2,0xa9674c,8)}
  for(const q of[-1,1])K.block(x+6+q*66,0,238,8,64,84,C.conc,0,2,2);
  K.pipe([[x+6,60,240],[x+6,86,214],[x+6,92,156]],4.5,C.steel,16);
 });
 for(let i=0;i<4;i++){const x=-495+i*330;K.panes(x,104,111,34,120,2,6,'z',i*31,.5);K.bar(x,8,112,30,16,4,C.ink)}
 // end walls
 for(const q of[-1,1])K.panes(q*804,190,30,150,40,6,1,'x',90+q,.6*q);
 // offices
 for(let f=0;f<2;f++){K.panes(262,26+f*36,632,132,22,6,1,'z',f*9+3,.75);K.panes(250,26+f*36,538,262,22,11,1,'z',f*9+40,-.7);K.panes(401,26+f*36,640,90,22,4,1,'x',f*5+70,.8);K.panes(352,26+f*36,696,76,22,4,1,'z',f*5+60,.8)}
 for(let j=0;j<10;j++)K.bar(178+34.5*Math.cos(j*.63),46,632+34.5*Math.sin(j*.63),2.6,90,2.6,C.trim);
 for(let j=0;j<4;j++)K.bar(200+j*36,95,585,28,2.5,42,0x2f4d73,4,0,.22);
 // switchyard: portals, busbars and rows of switchgear
 for(const z of[490,572,654]){for(let j=0;j<=4;j++){const x=-850+j*110;for(const s of[-1,1])K.rod([x+s*11,3,z],[x+s*2,104,z],2.6,C.galv,5);K.bar(x,54,z,14,3,3,C.galv)}
  K.bar(-630,106,z,448,4,10,C.galv);K.bar(-630,115,z,448,3,3,C.galv);for(let j=0;j<20;j++)K.bar(-839+j*22,110.5,z,2,9,2,C.galv,0,0,j%2?.5:-.5)}
 for(let j=0;j<4;j++)for(let k=-1;k<2;k++){const x=-795+j*110+k*24;for(const z of[531,613]){K.bar(x,14,z,5,24,5,C.galv);K.tube(x,26,z,3.4,2.4,24,0xa9674c,7);K.rod([x,50,z-40],[x,50,z+40],1.8,0xd6d9d2,5)}for(const z of[490,572,654])K.rod([x,104,z],[x,z===654?52:50,z+(z===654?-1:1)],1.7,0x8f5a45,5)}
 for(let j=0;j<4;j++)K.block(-795+j*110,3,572,54,26,22,C.pale,0,4,3);
 K.panes(-257,30,560,110,16,6,1,'x',120,.6);K.bar(-300,22,636,26,38,3,C.trim);
 // pipe bridge along the front, low enough to see over, rising over the two access roads
 [[0,C.pipe,8],[20,C.yellow,5.5],[36,0x7899a2,7]].forEach(([dz,col,r],n)=>{const z=304+dz,y=30,h=92;K.pipe([[-880,4,z],[-880,y,z],[-215,y,z],[-215,h,z],[-115,h,z],[-115,y,z],[445,y,z],[445,h,z],[545,h,z],[545,y,z],[884-n*22,y,z],[884-n*22,y,470],[884-n*22,4,500]],r,col,20)});
 for(let j=0;j<=16;j++){const x=-860+j*107;if([-215,-115,445,545].some(v=>Math.abs(x-v)<30))continue;K.bar(x,11,322,8,22,8,C.conc);K.bar(x,20,322,7,5,62,C.steel)}
 for(const x of[-215,-115,445,545])for(const z of[292,352]){K.bar(x,42,z,6,84,6,C.steel);K.bar(x,82,322,7,6,66,C.steel)}
 // links from the bridge to each unit
 units.forEach((x,i)=>K.pipe([[x+116,30,304],[x+116,30,222],[x+116,138,190],[x+116,138,156]],5.5,i%2?C.pipe:C.yellow,18));
 // gas reception pipework, tank fittings
 for(let j=0;j<3;j++){K.add(new THREE.CylinderGeometry(9,9,66,12).rotateX(Math.PI/2).translate(556+j*32,18,622),j%2?C.yellow:C.pipe);K.pipe([[556+j*32,18,600],[556+j*32,18,590]],5,C.yellow)}
 K.pipe([[785,20,575],[808,20,575]],6,C.pipe);K.panes(590,26,596,80,18,4,1,'z',140,.5);
 // pump house: door, screens, crane
 K.panes(-889,34,-912,50,22,3,1,'x',150,.9);for(let j=0;j<4;j++)K.bar(-995+j*30,-40,-972,22,64,5,0x5f6f74);
 for(const x of[-1004,-874])K.bar(x,46,-958,6,92,6,C.yellow);K.bar(-939,92,-958,142,8,9,C.yellow);
 // boulders where the land meets the water
 for(let i=0,n=0;i<900&&n<90;i++){const x=-1500+2900*rnd(i+.21),z=-1150+2350*rnd(i+.63),y=K.land(x,z);if(y<K.sea-26||y>K.sea+26)continue;n++;const s=9+20*rnd(i+.4);K.add(new THREE.IcosahedronGeometry(s,0).scale(1.25,.75,1).rotateY(i).rotateZ(.3).translate(x,y+s*.2,z),[0x8d867a,0x776f66,0xa19a8b][i%3])}
 // reeds, meadow flowers
 for(let i=0;i<46;i++){const a=i/46*6.283,x=690+168*Math.cos(a)*(1+.04*Math.sin(i*5)),z=880+84*Math.sin(a);if(rnd(i)<.25)continue;const y=K.land(x,z);for(let j=0;j<3;j++)K.add(new THREE.ConeGeometry(2.6,24+12*rnd(i+j),4).translate(x+(rnd(i*3+j)-.5)*18,y+12,z+(rnd(i*5+j)-.5)*14),[0x8b9a4a,0xa79f58,0x6d8a42][j],-1)}
 // street lamps and light after dark
 for(const[x,z,s]of[[-800,466,-1],[-480,394,1],[-250,466,-1],[230,394,1],[430,466,-1],[700,394,1],[900,466,-1],[968,-250,0],[968,150,0],[-968,150,2],[-968,-250,2],[150,672,3],[380,672,3]]){const dx=s===0?-26:s===2?26:0,dz=s===3?22:s===1?26:s===-1?-26:0;K.tube(x,0,z,2.8,1.8,92,C.ink,6);K.bar(x+dx/2,92,z+dz/2,Math.abs(dx)||3,3,Math.abs(dz)||3,C.ink);K.bar(x+dx,90,z+dz,dx?16:9,3.5,dx?9:16,0xfff0c8,6);K.pool(x+dx,z+dz,125)}
 for(const x of units){K.bar(x-84,99,186,44,3,4,0xfff0c8,6);K.pool(x-84,200,92,7,[.55,.38,.17]);K.wash(x+20,34,162,250,150);K.pool(x+6,250,80,8,[.3,.24,.13]);
  // the chimneys are lit from below, and the gaps between boilers glow
  const g=new THREE.CylinderGeometry(37,41,330,16,3,true).translate(x,205,-610).toNonIndexed(),p=Array.from(g.attributes.position.array),k=[];for(let j=1;j<p.length;j+=3){const f=Math.max(0,1-(p[j]-40)/330)**1.6;k.push(.42*f,.3*f,.15*f)}K.glow.push([p,k]);
  K.wash(x,430,-183,190,40,0,[.2,.16,.09]);K.pool(x+165,-330,130,8,[.34,.24,.11])}
 K.pool(-935,-800,95,6);K.pool(-560,572,190,8,[.22,.24,.24]);
 K.bar(-1010,60,-880,9,4,14,0xfff0c8,6);
}

// ---------- closest: rails, ladders, fences, vehicles, people ----------
function pembrokeEquipment(K){
 const C=PEMBC,{units,rnd}=PEMB,Y=C.yellow;
 units.forEach((x,i)=>{
  // boiler roof edge, gallery and zigzag stair in the gap
  K.rail([[x-104,425,-196],[x+104,425,-196],[x+104,425,-464],[x-104,425,-464],[x-104,425,-196]],15,Y,44);
  {let y=4,z=-210;for(let f=0;f<7;f++){const s=f%2?-1:1,z1=z+s*-86,y1=y+58;for(const q of[0,20])K.rod([x+124+q,y,z],[x+124+q,y1,z1],1.8,C.steel,4);for(let j=1;j<9;j++)K.bar(x+134,y+58*j/9,z+(z1-z)*j/9,20,1.8,8,C.galv);K.rod([x+145,y+15,z],[x+145,y1+15,z1],1.4,Y,4);K.bar(x+134,y1,z1-s*9,24,3,20,C.steel);y=y1;z=z1}for(const z of[-206,-300])K.bar(x+145,205,z,4,410,4,C.steel)}
  // chimney platforms, ladder and test ports
  for(const h of[305,565,775]){for(const f of[8,15])K.ring(x,h+f,-610,49,1.4,Y,16);for(let j=0;j<10;j++){const a=j*.628;K.bar(x+49*Math.cos(a),h+8,-610+49*Math.sin(a),2,15,2,Y)}}
  for(const q of[-6,6])K.bar(x+42,560,-610+q,2,900,2,C.steel);for(let j=0;j<44;j++)K.bar(x+42,120+j*20,-610,2,2,12,C.steel);
  // hall: gutter pipes, crane-door light, small doorstep
  for(const q of[-138,138])K.tube(x+q,0,158,2.6,2.6,236,C.trim,6,0,true);K.bar(x+88,2,168,28,4,18,C.conc);
  // filter-house ladder and roof rail
  K.rail([[x-92,392,-20],[x-92,392,-104],[x+92,392,-104],[x+92,392,-20]],13,Y,46);
  // pipework in the gaps between the units
  if(i<4){K.pipe([[x+122,250,-250],[x+165,250,-250],[x+165,250,-100],[x+165,196,-100],[x+165,196,0]],6,C.pipe,16);K.pipe([[x+122,120,-420],[x+190,120,-420],[x+190,8,-420]],7,0x7899a2,16)}
  K.rail([[x-44,3,288],[x+56,3,288]],18,C.galv,25,1.2);
 });
 // fences follow the ground
 const fence=(P,h=30)=>{for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(L/46);for(let j=0;j<=m;j++){const x=a[0]+(b[0]-a[0])*j/m,z=a[1]+(b[1]-a[1])*j/m,y=K.land(x,z);K.bar(x,y+h/2,z,2.6,h,2.6,0x5c6e66);if(j){const u=a[0]+(b[0]-a[0])*(j-1)/m,v=a[1]+(b[1]-a[1])*(j-1)/m,w=K.land(u,v);for(const f of[.12,.4,.68,.96])K.rod([u,w+h*f,v],[x,y+h*f,z],.9,0x7c8f86,3)}}}};
 fence([[-900,758],[30,772],[470,772],[960,700],[1005,520],[1005,-790],[-190,-800]]);fence([[-990,430],[-990,-470],[-890,-560]]);
 fence([[-874,460],[-386,460],[-386,684],[-874,684],[-874,460]],24);
 // trestle rails
 K.rail([[-970,2,-545],[-970,2,-840],[-1028,2,-842],[-1028,2,-966],[-842,2,-966],[-842,2,-842],[-900,2,-840],[-900,2,-545]],15,Y,40);
 // tanks: rim rails, spiral of steps
 for(const x of[735,858]){K.ring(x,104,575,48,1.3,Y,24);for(let j=0;j<12;j++)K.bar(x+48*Math.cos(j*.5236),97,575+48*Math.sin(j*.5236),1.8,15,1.8,Y);for(let j=0;j<18;j++){const a=.4+j*.13;K.bar(x+55*Math.cos(a),8+j*4.8,575+55*Math.sin(a),11,2,7,C.steel,0,-a)}}
 // car park, vehicles on the road
 const cols=[0xd8dad6,0xa4473b,0x3f6d91,0x2f3a42,0xe5e2d6,0x7f8f86];
 for(let j=0;j<9;j++)if(j!==3&&j!==7)K.car(115+j*34,714,cols[(j*5)%6],Math.PI/2);
 K.car(-420,418,0xe9e7dc);K.car(640,443,0x3f6d91,Math.PI);K.car(944,60,0xa4473b,Math.PI/2);
 const lorry=(x,z,cab,load,ry)=>{const g=[[K.skin([[8,-8,0,62,14,3],[42,-8,0,62,14,3],[45,-8,0,60,12,3]]),load,0],[K.skin([[4,70,0,13,14,4],[26,70,0,13,14,4],[37,67,0,9,12,4]]),cab,0],[new THREE.BoxGeometry(3,11,22).translate(81.5,27,0),0x33444f,4],[new THREE.BoxGeometry(136,4,16).translate(4,7,0),C.ink,0]];for(const dx of[-56,-40,28,70])g.push([new THREE.CylinderGeometry(6.4,6.4,29,10).rotateX(Math.PI/2).translate(dx,5,0),0x24292d,0]);for(const[a,c,k]of g)K.add(a.rotateY(ry).translate(x,4,z),c,k)};
 lorry(-60,443,0xe9e7dc,0x5f8794,Math.PI);lorry(495,262,C.yellow,0xd9d8cc,Math.PI/2);
 // people at work, stores, a skip and spare pipe
 for(const[x,z,v]of[[-160,232],[-146,240],[158,196],[300,250,0xd6e04a],[318,246],[160,470],[-740,640,0xd6e04a],[-120,300],[580,262,0xd6e04a],[790,650],[-930,-840],[-918,-834,0xd6e04a],[210,676,0x5d7da0],[224,680,0xb5564a]])K.person(x,z,2,0,v);
 for(const[x,z,c]of[[905,330,0x5f8794],[905,260,0xb8613f],[-890,250,0x7f9a6a]])K.block(x,3,z,30,32,62,c,1,2,2);
 for(let j=0;j<5;j++)K.add(new THREE.CylinderGeometry(5,5,80,8).rotateX(Math.PI/2).translate(-896+(j<3?j*11:j*11-27.5),j<3?7:16,130),j%2?C.yellow:C.pipe);
 for(let j=0;j<5;j++)K.bar(-40+j*24,9,212,12,12,12,[0xb58a55,0xc09a66][j%2],0,j);
 for(let j=0;j<9;j++)K.add(new THREE.ConeGeometry(4,11,7).translate(560+j*13,8,204+4*Math.sin(j)),0xe07a35);
 // benches and planting by the entrance, flag
 K.tube(130,0,650,1.8,1.4,110,0xf0efe6,6);K.bar(149,98,650,36,20,1.5,0x4f8a5c);
 for(let i=0;i<60;i++){const x=i<30?100+300*rnd(i):-230+240*rnd(i),z=i<30?478+40*rnd(i+.5):500+170*rnd(i+.5);K.add(new THREE.IcosahedronGeometry(3+3*rnd(i+.2),0).translate(x,6,z),[0xe3c75c,0xe9e4d2,0xc77f8e,0x7f9f4e][i%4])}
}

// ---------- fitting it into the map ----------
let pembroke=null;
function preparePembroke(s,parts){
 // every part of the downloaded model is replaced here. Only the coloured chimney bands go through the shared mesh, so they keep the colour the visitor sees for gas.
 const bands=merge(PEMB.units.flatMap(x=>[new THREE.CylinderGeometry(36.5,37,84,24).translate(x,855,-610)]));bands.scale(.001,.001,.001);
 parts.splice(0,parts.length,['fuel',bands]);
 const f=s.sc/1000,base=s.group.position.y+.031,at=new THREE.Vector3(),m=s.group.matrixWorld;
 const land=(x,z)=>{at.set(x*f,0,z*f).applyMatrix4(m);return(pembrokeLand(at.x,at.z)-base)/f};
 const material=pembrokeMaterial(),light=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 pembroke={s,land,sea:-base/f,material,light,building:null,equipment:null};
 // the painted yard, laid over the land in small squares and left out over the sea
 const n=52,st=2600/n,pos=[],uv=[],ix=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=-1300+i*st,z=-1150+j*st;pos.push(x,land(x,z)+3,z);uv.push(i/n,1-j/n);
  if(i&&j){const d=j*(n+1)+i,c=d-1,b=d-n-1,a=b-1;if(Math.min(...[a,b,c,d].map(q=>pos[q*3+1]))>-120)ix.push(a,c,b,b,c,d)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
 const g=pembrokeGroup('Pembroke site');const yard=new THREE.Mesh(geo,pembrokePaint());yard.receiveShadow=true;yard.renderOrder=-1;g.add(yard);
 pembrokeLayer(g,pembrokeShell,true);HEROS.meshes.push(...g.children);
}
function pembrokeGroup(name){
 const{s}=pembroke,g=new THREE.Group();g.name=name;g.position.copy(s.group.position);g.position.y+=.031;g.rotation.y=s.group.rotation.y;g.scale.setScalar(s.sc/1000);TG.gas.add(g);return g;
}
function pembrokeLayer(g,build,shadow){
 const K=pembrokeKit(pembroke.land);K.sea=pembroke.sea;build(K);
 const m=new THREE.Mesh(K.bake(),pembroke.material);m.receiveShadow=true;m.castShadow=shadow;g.add(m);
 if(K.glow.length){const l=new THREE.Mesh(K.bakeGlow(),pembroke.light);l.renderOrder=2;g.add(l)}
 return g;
}
// Distances are in map units. A small gap between showing and hiding stops flicker while orbiting.
function updatePembroke(){
 if(!pembroke||HEROS.state!=='detailed'||!TG.gas.visible)return;
 const d=camera.position.distanceTo(pembroke.s.group.position),night=U_NIGHT.value;
 pembroke.light.opacity=night;pembroke.light.visible=night>.01;
 for(const[key,limit,build,name]of[['building',24,pembrokeBuildings,'Pembroke: buildings'],['equipment',14,pembrokeEquipment,'Pembroke: equipment']]){
  let g=pembroke[key];
  if(!g){
   if(d>=limit)continue;
   g=pembroke[key]=pembrokeLayer(pembrokeGroup(name),build,key==='building'&&innerWidth>=700);
   if(CEL.on)celFlag();if(LP.on)lpFlat(true);renderer.shadowMap.needsUpdate=true;
  }
  const show=d<limit+(g.visible?1:0);if(show!==g.visible){g.visible=show;renderer.shadowMap.needsUpdate=true}
 }
}
