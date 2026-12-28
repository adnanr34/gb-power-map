/* ---------- station models: scale-model sites on square plots (grass, roads, trees, a kerb in the fuel's colour) ---------- */
const SM={
 conc:toy(0xd9d4c9,{roughness:.9,envMapIntensity:.08}),conc2:toy(0xb4afa4,{roughness:.95,envMapIntensity:.05}),
 gravel:toy(0xb3ad9f,{roughness:1,envMapIntensity:.04}),tarmac:toy(0x6d6c68,{roughness:1,envMapIntensity:.04}),
 clad:toy(0xb4bbbf,{roughness:.6,metalness:.1,envMapIntensity:.25}),cladB:toy(0x7d95a6,{roughness:.6,metalness:.12,envMapIntensity:.25}),
 cladG:toy(0x8a9a86,{roughness:.65,metalness:.1,envMapIntensity:.2}),roof:toy(0x969a9c,{roughness:.75,envMapIntensity:.1}),
 dark:toy(0x474d52,{roughness:.8,envMapIntensity:.08}),brick:toy(0x9a5a44,{roughness:.95,envMapIntensity:.05}),
 dome:toy(0xe3e1da,{roughness:.55,envMapIntensity:.22}),domeW:toy(0xffffff,{roughness:.4,envMapIntensity:.4}),pellet:toy(0xf0e8d4,{roughness:.7,envMapIntensity:.15}),
 hill:toy(0x7c9266,{roughness:1,envMapIntensity:.04}),deep:toy(0x17506f,{roughness:.28,envMapIntensity:.3}),white:toy(0xf0efea,{roughness:.55,envMapIntensity:.2}),
 tower:toy(0xe9e2d4,{roughness:.95,envMapIntensity:.06,side:THREE.DoubleSide}),ruin:toy(0x8b857b,{roughness:1,envMapIntensity:.04,side:THREE.DoubleSide}),
 water:toy(0x23546e,{roughness:.3,envMapIntensity:.25}),panel:toy(0x1b2840,{roughness:.22,metalness:.45,envMapIntensity:.9}),
 steel:toy(0x8d959b,{roughness:.45,metalness:.35,envMapIntensity:.3}),yellow:toy(0xd9a92a,{roughness:.6,envMapIntensity:.15}),
 ghost:toy(0xd8d4cc,{transparent:true,opacity:.5,roughness:.9}),rubble:toy(0x948b7e,{roughness:1,envMapIntensity:.03}),
 rust:toy(0x7a5038,{roughness:.8,metalness:.2,envMapIntensity:.1}),glass:toy(0x34434e,{roughness:.25,metalness:.3,envMapIntensity:.6}),bank:toy(0x7f8a5c,{roughness:1,envMapIntensity:.04}),
 // plot dressing
 lawn:toy(0x97ad78,{roughness:1,envMapIntensity:.03}),landside:toy(0x80956a,{roughness:1,envMapIntensity:.03}),road:toy(0x8b8d8c,{roughness:.95,envMapIntensity:.04}),line:toy(0xf2efe6,{roughness:.9}),
 tree:toy(0x5f9a46,{roughness:.9,envMapIntensity:.05}),tree2:toy(0x7aa84f,{roughness:.9,envMapIntensity:.05}),trunk:toy(0x7a5a3c,{roughness:.9}),
 red:toy(0xc9473b,{roughness:.6,envMapIntensity:.15}),band:toy(0x3f6ea8,{roughness:.5,envMapIntensity:.2}),pond:toy(0x26709b,{roughness:.3,envMapIntensity:.3}),pondE:toy(0x62a9c9,{roughness:.2,envMapIntensity:.4}),shore:toy(0xe2ecea,{roughness:.9,envMapIntensity:.1}),
 // window bands glow at night (see applyTod)
 tband:toy(0xa8a49b,{roughness:.95,envMapIntensity:.05,side:THREE.DoubleSide}),
 win:toy(0x35506a,{roughness:.2,metalness:.3,envMapIntensity:.7,emissive:0xffc36b,emissiveIntensity:0})};
SM.panel.onBeforeCompile=sh=>{sh.uniforms.uNight=U_NIGHT;sh.fragmentShader='uniform float uNight;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',
 'vec3 gv=normalize(vViewPosition);float gf=pow(1.-clamp(abs(dot(normal,gv)),0.,1.),2.5);gl_FragColor.rgb+=vec3(.14,.3,.6)*(.12+.5*gf)*(1.-uNight);\n#include <dithering_fragment>')};
const SACC={};for(const k in TYPES){const c=new THREE.Color(TYPES[k].c);SACC[k]=new THREE.MeshStandardMaterial({color:c,roughness:.6,envMapIntensity:.15,emissive:c,emissiveIntensity:.3})}
const SRING={};for(const k in TYPES){const c=new THREE.Color(TYPES[k].c).lerp(new THREE.Color(0x8c8c88),.3);SRING[k]=new THREE.MeshStandardMaterial({color:c,roughness:.8,envMapIntensity:.1})}
// tower: a true hyperboloid shell (throat high up, slight flare at the lip) on a dark colonnade band
const towerGeo=(()=>{const P=[];for(let i=0;i<=18;i++){const y=.045+i/18*.955;P.push(new THREE.Vector2(.27*Math.sqrt(1+((y-.78)/.655)**2),y))}
 P.push(new THREE.Vector2(.3,1.012),new THREE.Vector2(.282,1.012));return new THREE.LatheGeometry(P,48)})();
const towerBase=new THREE.CylinderGeometry(.395,.405,.046,48,1,true).translate(0,.023,0);
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(0,h/2,0);
const cyl=(r1,r2,h,n=20)=>new THREE.CylinderGeometry(r1,r2,h,n).translate(0,h/2,0);
// bevelled box (base at y=0); cached, so never transform the returned geometry in place
const RB={};
function rbox(w,h,d,b){b=Math.min(b??Math.min(w,h,d)*.1,w*.45,h*.45,d*.45);const k=[w,h,d,b].map(v=>v.toFixed(4)).join();if(RB[k])return RB[k];
 const s=new THREE.Shape(),hw=w/2-b,hd=d/2-b;s.moveTo(-hw,-hd);s.lineTo(hw,-hd);s.lineTo(hw,hd);s.lineTo(-hw,hd);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(h-2*b,1e-4),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:1});
 g.rotateX(-Math.PI/2);g.translate(0,b,0);return RB[k]=g}
// barrel-vault roof along x (base at y=0)
const vault=(w,h,d)=>new THREE.CylinderGeometry(1,1,w,14,1,false,0,Math.PI).rotateZ(Math.PI/2).scale(1,h,d/2);
// pitched roof along x (base at y=0)
function ridge(w,h,d){const s=new THREE.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);s.closePath();
 return new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false}).translate(0,0,-w/2).rotateY(Math.PI/2)}
// a beam or pipe between two local points
function strut(g,mat,a,b,t,round){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);
 const geo=round?new THREE.CylinderGeometry(t,t,L,10).rotateX(Math.PI/2):new THREE.BoxGeometry(t,t*.8,L);
 const m=mesh(geo,mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ');g.add(m)}
// banded chimney or stack, with a platform ring near the top and a dark lip
function stack(g,mat,x,y,z,r,h,bands=2,acc){g.add(mesh(cyl(r,r*1.25,h,24),mat,x,y,z));
 for(let i=1;i<=bands;i++)g.add(mesh(cyl(r*1.12,r*1.12,h*(acc&&i===1?.1:.025),24),acc&&i===1?acc:SM.conc2,x,y+h*(acc&&i===1?.8:1-i*.11),z));
 g.add(mesh(cyl(r*1.05,r*1.02,h*.03,24),SM.dark,x,y+h*.985,z))}
// red-and-white striped vent stack, as on the reference plant
function striped(g,x,z,r,h,G=m=>m){g.add(mesh(cyl(r,r*1.18,h,20),G(SM.white),x,.03,z));
 for(let i=0;i<3;i++)g.add(mesh(cyl(r*1.03,r*1.03,h*.075,20),G(SM.red),x,.03+h*(.62+i*.13),z));
 g.add(mesh(cyl(r*1.1,r*1.1,h*.02,20),G(SM.dark),x,.03+h*.995,z))}
// soft ground shadows: a dark, feathered patch under buildings, trees and turbines: one instanced mesh per kind of source, so the source buttons hide them too,
// and one for the countryside's trees
const BLOBQ=[];
function blob(g,x,z,w,d){BLOBQ.push({g,x,z,w,d})}
function buildBlobs(terr){
 const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,2,32,32,31);
 gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.45,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,64,64);
 const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
 const by={},v=new THREE.Vector3(),q=new THREE.Quaternion(),yA=new THREE.Vector3(0,1,0),sc=new THREE.Vector3(),m=new THREE.Matrix4();
 const put=(t,a)=>(by[t]=by[t]||[]).push(a),own=new Map(SITES.map(s=>[s.group,s]));
 for(const b of BLOBQ){const s=own.get(b.g);b.g.updateMatrixWorld(true);v.set(b.x,.036,b.z);b.g.localToWorld(v);put(s.t,[v.x,v.y,v.z,b.g.rotation.y,b.w*1.7,b.d*1.7,s.hero&&s])}
 for(const t of turb.on)put('on',[t.x,t.y+.02,t.z,0,.55*t.k,.55*t.k]);
 for(const t of terr.trees){if(isOcc(t.x,t.z))continue;put('land',[t.x,t.top+.02,t.z,0,.34,.34])}
 const mat=new THREE.MeshBasicMaterial({map:tex,color:0x101a0a,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 for(const t in by){const L=by[t],im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,L.length);im.renderOrder=1;im.frustumCulled=false;
  L.forEach(([x,y,z,r,w,d,hero],i)=>{q.setFromAxisAngle(yA,r);sc.set(w,1,d);m.compose(v.set(x,y,z),q,sc);im.setMatrixAt(i,m);if(hero)BLOB.hero.push([im,i,hero])});
  if(t==='land')scene.add(im);else{if(!TG[t]){TG[t]=new THREE.Group();scene.add(TG[t])}TG[t].add(im)}BLOB.by[t]=im}
 BLOB.mat=mat}
const BLOB={by:{},hero:[],soft:{},mat:null};
// the soft patch of a detailed station, traced from its new model's footprint (heroShow then takes away the patches of the buildings it replaces)
async function heroBlob(s,parts){const N=128,{w,d}=siteLayout(s,s.sc),cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true}),k=s.sc;c.lineWidth=1;
 // filled a few triangles at a time: as one outline, Drax's 20,000 took more than half a second
 let n=0;const ink=()=>{c.fill();c.stroke();c.beginPath()};c.beginPath();
 for(const[,g]of parts){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9){if((p[i+1]+p[i+4]+p[i+7])*k/3<.03)continue;
   for(let j=0;j<9;j+=3){const x=(p[i+j]*k/w+.5)*N,y=(p[i+j+2]*k/d+.5)*N;j?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();if(!(++n%40)){ink();if(!(n%800))await stepRest()}}}
 ink();await stepRest();const im=c.getImageData(0,0,N,N),D=im.data;let a=new Float32Array(N*N);for(let i=0;i<a.length;i++)a[i]=D[i*4+3];
 // blur it (three passes each way)
 for(let n=0;n<6;n++){await stepRest();const o=new Float32Array(N*N),st=n%2?N:1,R=4;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let t=0;const q=n%2?y:x;for(let r=-R;r<=R;r++)if(q+r>=0&&q+r<N)t+=a[y*N+x+r*st];o[y*N+x]=t/(2*R+1)}a=o}
 for(let i=0;i<a.length;i++){D[i*4]=D[i*4+1]=D[i*4+2]=0;D[i*4+3]=Math.min(255,a[i]*1.6)}c.putImageData(im,0,0);
 const mt=BLOB.mat.clone();mt.map=new THREE.CanvasTexture(cv);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(0,.036,0),mt);
 o.matrixAutoUpdate=false;o.matrix.copy(s.group.matrixWorld);o.renderOrder=1;return o}
// rounded-rectangle outline
function rrect(w,d,r){const s=new THREE.Shape(),x=w/2,z=d/2;r=Math.min(r,x*.9,z*.9);
 s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s}
// plot: a raised slab with concrete sides, a lawn top, a kerb in the fuel's colour and a perimeter road
function plot(g,x,z,w,d,t){let hi=groundY(x,z),lo=hi;
 // sit the slab on the highest ground under it so hills never poke through the lawn
 const c=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y);
 for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const u=(i/6-.5)*w*.96,v=(j/6-.5)*d*.96,y=groundY(x+u*c+v*sn,z-u*sn+v*c);hi=Math.max(hi,y);lo=Math.min(lo,y)}
 const y=Math.max(hi+.01,.1);g.position.y=y;const dep=y-Math.min(lo,y)+.6,cr=Math.min(w,d)*.08;
 g.add(mesh(new THREE.ExtrudeGeometry(rrect(w,d,cr),{depth:dep,bevelEnabled:false,curveSegments:4}).rotateX(-Math.PI/2).translate(0,.03-dep,0),SM.landside,0,0,0,false));
 const top=new THREE.ShapeGeometry(rrect(w*.985,d*.985,cr*.95),4).rotateX(-Math.PI/2);g.add(mesh(top,SM.lawn,0,.031,0,false));
 const k=rrect(w,d,cr),hole=rrect(w-.05,d-.05,cr*.9);k.holes.push(hole);g.add(mesh(new THREE.ShapeGeometry(k,4).rotateX(-Math.PI/2),SRING[t],0,.034,0,false));
 const iw=w-.16,id=d-.16,rw=Math.min(.07,w*.03);
 for(const sz of[-1,1])road(g,-iw/2,sz*id/2,iw/2,sz*id/2,rw);for(const sx of[-1,1])road(g,sx*iw/2,-id/2,sx*iw/2,id/2,rw);g.userData.n0=g.children.length}
// straight road (axis-aligned) with a dashed centre line
function road(g,x1,z1,x2,z2,w){const L=Math.hypot(x2-x1,z2-z1),along=Math.abs(x2-x1)>Math.abs(z2-z1),cx=(x1+x2)/2,cz=(z1+z2)/2;
 g.add(mesh(along?box(L+w,.004,w):box(w,.004,L+w),SM.road,cx,.031,cz,false));
 const n=Math.floor(L/.09);for(let i=0;i<n;i+=2){const f=(i+.5)/n-.5;g.add(mesh(along?box(.035,.002,w*.12):box(w*.12,.002,.035),SM.line,cx+(along?f*L:0),.035,cz+(along?0:f*L),false))}}
// paved pad under a group of buildings
const pad=(g,x,z,w,d)=>g.add(mesh(box(w,.005,d),SM.conc,x,.031,z,false));
// round-topped trees in two greens
function tree(g,x,z,s){blob(g,x,z,.1*s,.1*s);const k=rnd()<.5?SM.tree:SM.tree2;g.add(mesh(cyl(.008*s,.011*s,.04*s,6),SM.trunk,x,.03,z),mesh(new THREE.SphereGeometry(.045*s,8,6).scale(1,1.15,1),k,x,.03+.075*s,z))}
function trees(g,pts,s){for(const[x,z]of pts)tree(g,x+(rnd()-.5)*.04*s,z+(rnd()-.5)*.04*s,s*(.8+rnd()*.45))}
// building with stacked window bands and a flat roof
function office(g,w,h,d,x,z,mat=SM.white,floors=2,G=m=>m){blob(g,x,z,w,d);g.add(mesh(rbox(w,h,d,Math.min(w,d)*.05),G(mat),x,.03,z));
 for(let i=0;i<floors;i++)g.add(mesh(box(w*1.01,h*.12,d*1.01),G(SM.win),x,.03+h*(.25+i*(.6/Math.max(floors,1))),z));
 g.add(mesh(rbox(w*1.02,h*.06,d*1.02,h*.02),G(SM.roof),x,.03+h*.97,z))}
// circular settling tank: concrete wall, water, a bridge across
function tank(g,x,z,r){g.add(mesh(new THREE.CylinderGeometry(r,r,.05,28,1,true).translate(0,.025,0),SM.conc,x,.03,z),mesh(new THREE.CircleGeometry(r*.97,28).rotateX(-Math.PI/2),SM.pondE,x,.07,z,false),mesh(new THREE.CircleGeometry(r*.68,28).rotateX(-Math.PI/2),SM.pond,x,.072,z,false),
 mesh(new THREE.RingGeometry(r,r*1.12,28).rotateX(-Math.PI/2),SM.conc,x,.08,z,false),mesh(box(r*2.1,.012,.018),SM.steel,x,.08,z),mesh(cyl(r*.12,r*.12,.06,12),SM.conc,x,.03,z))}
// rectangular pond in a concrete edge
function pond(g,x,z,w,d){g.add(mesh(new THREE.ExtrudeGeometry(rrect(w,d,Math.min(w,d)*.2),{depth:.03,bevelEnabled:false,curveSegments:5}).rotateX(-Math.PI/2),SM.conc,x,.03,z),
 mesh(new THREE.ShapeGeometry(rrect(w*.92,d*.9,Math.min(w,d)*.17),5).rotateX(-Math.PI/2),SM.pondE,x,.062,z,false),mesh(new THREE.ShapeGeometry(rrect(w*.7,d*.68,Math.min(w,d)*.13),5).rotateX(-Math.PI/2),SM.pond,x,.064,z,false))}
// transformer yard with a pair of gantries
function yard(g,sc,cx,cz,w,d,n){pad(g,cx,cz,w,d);for(let i=0;i<n;i++){const px=cx+((i%3)/2-.5)*w*.7,pz=cz+(Math.floor(i/3)%2-.5)*d*.5;
  g.add(mesh(rbox(.07*sc,.06*sc,.05*sc),SM.dark,px,.03,pz),mesh(box(.08*sc,.045*sc,.01*sc),SM.dark,px,.035,pz+.03*sc),mesh(box(.08*sc,.045*sc,.01*sc),SM.dark,px,.035,pz-.03*sc));
  for(const o of[-.02,0,.02])g.add(mesh(cyl(.005*sc,.005*sc,.05*sc,6),SM.white,px+o*sc,.09*sc,pz))}
 for(const s of[-1,1]){const gx=cx+s*w*.42;for(const dz of[-.3,.3])g.add(mesh(box(.012*sc,.17*sc,.012*sc),SM.steel,gx,.03,cz+dz*d));g.add(mesh(box(.012*sc,.012*sc,d*.66),SM.steel,gx,.03+.17*sc,cz))}}
// building: bevelled block on a plinth, a glazed band, then a barrel, pitched or flat roof
function hall(g,w,h,d,mat,x,z,roof=SM.roof,kind='vault',glass=true){
 blob(g,x,z,w,d);g.add(mesh(rbox(w,h,d,Math.min(w,d)*.035),mat,x,.03,z),mesh(box(w*1.012,h*.07,d*1.012),SM.conc2,x,.03,z));
 if(glass)g.add(mesh(box(w*1.006,h*.09,d*1.006),SM.win,x,.03+h*.68,z));
 if(kind==='vault')g.add(mesh(vault(w*.99,Math.min(d*.2,h*.32),d*.99),roof,x,.03+h*.985,z));
 else if(kind==='ridge')g.add(mesh(ridge(w*1.015,Math.min(d*.28,h*.4),d*1.05),roof,x,.03+h*.985,z));
 else g.add(mesh(rbox(w*1.012,h*.06,d*1.012,h*.025),roof,x,.03+h*.98,z))}
// PWR reactor building: square base, white cylinder, dome with a blue ring and two crossing arcs
function reactor(g,px,pz,sc,G,dm=SM.dome){const r=.25*sc,h=.32*sc;blob(g,px,pz,r*2.4,r*2.4);
 g.add(mesh(rbox(.62*sc,.17*sc,.62*sc,.02*sc),G(SM.white),px,.03,pz),mesh(box(.63*sc,.025*sc,.63*sc),G(SM.win),px,.03+.11*sc,pz));
 g.add(mesh(cyl(r,r,h,48),G(SM.dome),px,.03,pz),mesh(new THREE.SphereGeometry(r,48,16,0,Math.PI*2,0,Math.PI/2),G(dm),px,.03+h,pz));
 g.add(mesh(cyl(r*1.012,r*1.012,.022*sc,48),G(SACC.nuc),px,.03+h-.01*sc,pz));
 for(const a of[0,Math.PI/2]){const t=mesh(new THREE.TorusGeometry(r*1.006,.006*sc,6,40,Math.PI),G(SACC.nuc),px,.03+h,pz);t.rotation.y=a;g.add(t)}}
// overall plot size for each kind of site (also used to keep neighbouring sites apart)
function siteLayout(s,sc){const t=s.t;
 if(t==='nuc')return{w:2.1*sc,d:1.7*sc};
 if(t==='gas')return{w:2.0*sc,d:1.8*sc};
 if(t==='bio'||t==='coal'){const coal=t==='coal',n=coal?clamp(Math.round(s.mw/600),2,4):clamp(Math.round(s.mw/600),2,6),cols=Math.min(n,3),rows=Math.ceil(n/cols);
  return{n,cols,rows,w:Math.max(2*sc,cols*.62*sc+(coal?.5:1.0)*sc),d:rows*.62*sc+1.0*sc}}
 if(t==='hyd')return{w:1.9*sc,d:1.8*sc};
 if(t==='ic')return{w:1.7*SIZE.site,d:1.4*SIZE.site};
 if(t==='bat'){const n=batN(s),cols=Math.ceil(Math.sqrt(n+1)),rows=Math.ceil((n+1)/cols);return{n:cols*rows-1,cols,rows,w:(cols*.46+.08)*sc,d:rows*.31*sc+.22*sc}}
 return null}
// Hinkley Point C isn't making power yet, so its plot is a little smaller than its size on paper
// `szMw` keeps a station the size it was when its capacity is corrected, so that its neighbours stay where they are
const sizeMw=s=>s.szMw||s.mw,siteScale=s=>Math.min(.4+Math.sqrt(sizeMw(s))/34,1.6)*SIZE.site*(s.status==='closed'?SIZE.closed:1)*(s.name==='Hinkley Point C'?.86:1);
// starting point of each site: on the right kind of tile, and coastal plants slid inland
function siteSpot(s){let[x,z]=P(s.lon,s.lat);const wantSea=s.t==='off',t=tileAt(x,z);
 if(!t||t.land===wantSea){const n=nearestTile(x,z,!wantSea);if(n){x=n.x;z=n.z}}
 const sc=siteScale(s);
 if(s.t!=='off'&&s.t!=='on'&&s.t!=='sol'){const L0=siteLayout(s,sc),R=L0?Math.hypot(L0.w,L0.d)/2*.9:sc;for(let it=0;it<8;it++){let lx=0,lz=0,wet=0;
  for(let a=0;a<16;a++){const dx=Math.cos(a*.3927)*R*.9,dz=Math.sin(a*.3927)*R*.9;if(groundY(x+dx,z+dz)>.12){lx+=dx;lz+=dz}else wet++}
  if(!wet)break;const L=Math.hypot(lx,lz)||1;x+=lx/L*R*.25;z+=lz/L*R*.25}}
 return[x,z,sc]}
// keep plots from cutting into each other: nudge overlapping neighbours apart (small sites move more, staying on land, at most ~20 km);
// a site that can't move further shrinks a little instead
const siteRot=s=>(hash(s.lon,s.lat)-.5)*.6;
function sitePoly(s,x,z,sc,m=0){const L=siteLayout(s,sc),a=siteRot(s),c=Math.cos(a),n=Math.sin(a),w=(L.round||L.w/2)+m,d=(L.round||L.d/2)+m;
 return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+u*c+v*n,z-u*n+v*c])}
// the same test against the planned plots (before they are built), so wind turbines keep clear of them
function onPlot0(x,z){for(const p of PLAZAS)if(Math.hypot(x-p.x,z-p.z)<p.R+.3)return true;for(const s of SITES){if(s.x0===undefined)continue;const L=siteLayout(s,s.sc0);if(!L)continue;const a=-siteRot(s),dx=x-s.x0,dz=z-s.z0,c=Math.cos(a),n=Math.sin(a);
  if(Math.abs(dx*c+dz*n)<L.w/2+.25&&Math.abs(-dx*n+dz*c)<L.d/2+.25)return true}return false}
// is a ground point inside any station plot? (keeps pylons off the lawns)
function onPlot(x,z){for(const p of PLAZAS)if(Math.hypot(x-p.x,z-p.z)<p.R+.05)return true;for(const s of SITES){if(s.x===undefined||!s.group)continue;const L=siteLayout(s,s.sc);if(!L)continue;const a=-s.group.rotation.y,dx=x-s.x,dz=z-s.z,c=Math.cos(a),n=Math.sin(a),u=dx*c+dz*n,v=-dx*n+dz*c;
  if(L.round?Math.hypot(u,v)<L.round+.05:Math.abs(u)<L.w/2+.05&&Math.abs(v)<L.d/2+.05)return true}return false}
function polyHit(A,B){for(const P of[A,B])for(let i=0;i<4;i++){const[x1,z1]=P[i],[x2,z2]=P[(i+1)%4],nx=z2-z1,nz=x1-x2;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  for(const[x,z]of A){const v=x*nx+z*nz;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const[x,z]of B){const v=x*nx+z*nz;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<b0||b1<a0)return false}return true}
// corners of a plot that hang over the sea; a nudge avoids adding to them
const wetN=(s,x,z)=>sitePoly(s,x,z,s.sc0).filter(([a,b])=>groundY(a,b)<.08).length;
function declump(){const S=SITES.filter(s=>siteLayout(s,1)),reach=(s,m)=>{const L=siteLayout(s,s.sc0);return(L.round?L.round*Math.SQRT2:Math.hypot(L.w,L.d)/2)+m*Math.SQRT2+1e-6};// how far a plot's corners stand from its middle
 for(const s of S){const[x,z,sc]=siteSpot(s);s.x0=x;s.z0=z;s.ox=x;s.oz=z;s.sc0=sc;s.wet0=wetN(s,x,z)}
 let slack=0;const dry=(x,z)=>groundY(x,z)>.1,cities=occupied.slice(),ok=(s,x,z)=>dry(x,z)&&wetN(s,x,z)<=s.wet0+slack&&Math.hypot(x-s.ox,z-s.oz)<2.5,R=s=>{const L=siteLayout(s,s.sc0);return L.round||Math.min(L.w,L.d)/2};
 for(let it=0;it<240;it++){let any=false;slack=it>140?1:0;// staying apart comes first: allow one more wet corner if they're still stuck
  const far=S.map(s=>reach(s,.05));// plots only shrink during a pass
  for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j],apart=Math.hypot(b.x0-a.x0,b.z0-a.z0);
   if(apart>8||apart>far[i]+far[j]||!polyHit(sitePoly(a,a.x0,a.z0,a.sc0,.05),sitePoly(b,b.x0,b.z0,b.sc0,.05)))continue;any=true;
   const dx=b.x0-a.x0,dz=b.z0-a.z0,d=Math.hypot(dx,dz)||1e-3,ux=dx/d,uz=dz/d,st=.06,wa=sizeMw(b)/(sizeMw(a)+sizeMw(b)),wb=1-wa;
   const ax=a.x0-ux*st*wa*2,az=a.z0-uz*st*wa*2,bx=b.x0+ux*st*wb*2,bz=b.z0+uz*st*wb*2,ma=ok(a,ax,az),mb=ok(b,bx,bz);
   if(ma){a.x0=ax;a.z0=az}if(mb){b.x0=bx;b.z0=bz}
   if(!ma||!mb||it>120){const sm=sizeMw(a)<sizeMw(b)?a:b;if(sm.sc0>siteScale(sm)*.45)sm.sc0*=.97}}
  for(const s of S)for(const[cx,cz,cr]of cities){const dx=s.x0-cx,dz=s.z0-cz,d=Math.hypot(dx,dz)||1e-3,need=R(s)+cr*(s.t==='bat'?1:.5);if(d>=need)continue;
   const nx=s.x0+dx/d*.05,nz=s.z0+dz/d*.05;if(ok(s,nx,nz)){s.x0=nx;s.z0=nz;any=true}}
  // town plazas: push a plot out of any plaza it touches (or shrink it a little when it can't move)
  for(const s of S)for(const P of PLAZAS){if(Math.hypot(s.x0-P.x,s.z0-P.z)>P.R+.08+reach(s,0))continue;const L=siteLayout(s,s.sc0),a=siteRot(s),c=Math.cos(a),n=Math.sin(a);let hit=false;
   for(let i=0;i<=6&&!hit;i++)for(let j=0;j<=6;j++){const u=(i/6-.5)*L.w,v=(j/6-.5)*L.d;if(Math.hypot(s.x0+u*c+v*n-P.x,s.z0-u*n+v*c-P.z)<P.R+.08){hit=true;break}}
   if(!hit)continue;any=true;const dx=s.x0-P.x,dz=s.z0-P.z,d=Math.hypot(dx,dz)||1e-3,nx=s.x0+dx/d*.05,nz=s.z0+dz/d*.05;
   if(ok(s,nx,nz)){s.x0=nx;s.z0=nz}else if(s.sc0>siteScale(s)*.45)s.sc0*=.97}
  if(!any)break}}
function buildSite(s){
 let x,z,sc;if(s.x0!==undefined){x=s.x0;z=s.z0;sc=s.sc0}else[x,z,sc]=siteSpot(s);s.sc=sc;
 s.x=x;s.z=z;
 const g=new THREE.Group();s.group=g;g.position.set(x,0,z);g.rotation.y=siteRot(s);scene.add(g);
 let foot=sc*.85,top=sc;
 const ghost=s.status==='build',em=(lx,ly,lz,sz)=>emitters.push({site:s,local:new THREE.Vector3(lx,ly,lz),sz:sz*SIZE.site});
 const L=siteLayout(s,sc);if(L)foot=Math.hypot(L.w,L.d)/2;
 if(s.t==='off'||s.t==='on'){
  const off=s.t==='off',n=off?clamp(Math.round(s.mw/100),4,26):clamp(Math.round(s.mw/70),3,14),sp=(off?1.0:.9)*SIZE.turb,k=(off?.9:.5)*SIZE.turb; // onshore tips about 1.25 times a pylon's height; offshore machines are bigger, as in life
  let rmax=0;g.rotation.y=0;
  for(let i=0,placed=0;placed<n&&i<n*4;i++){const r=.55*Math.sqrt(i+.5)*sp*1.25,a=i*2.39996,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,tt=tileAt(px,pz);
   if(!tt||tt.land===off)continue;if(!off&&(isOcc(px,pz)||onPlot0(px,pz)))continue;
   turb[s.t].push({x:px,y:off?0:tt.top,z:pz,k:k*(.92+rnd()*.16),ph:rnd()*6.3,yaw:-Math.PI/2,site:s});placed++;rmax=Math.max(rmax,r)}
  foot=rmax+.6*SIZE.turb;top=1.8*SIZE.turb;
  if(off){// offshore substation: yellow jacket legs, grey topside with windows, helideck
   for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])g.add(mesh(cyl(.025,.035,.42,8),SM.yellow,a*.13,-.1,b*.11));
   g.add(mesh(box(.42,.2,.34),SM.clad,0,.32,0),mesh(box(.425,.035,.345),SM.win,0,.42,0),mesh(box(.426,.025,.346),SACC.off,0,.49,0),mesh(box(.44,.03,.36),SM.white,0,.52,0),mesh(cyl(.12,.12,.02,24),SM.dark,.08,.55,.04),mesh(new THREE.RingGeometry(.07,.085,24).rotateX(-Math.PI/2),SM.yellow,.08,.572,.04,false));top=.7}
  else g.position.y=groundY(x,z);
 }else if(s.t==='bat'){plot(g,x,z,L.w,L.d,'bat');batPlace(s,g,L,sc);top=.35*sc
 }else if(s.t==='nuc'){
  const{w,d}=L,hw=w/2,hd=d/2,G=m=>ghost?SM.ghost:m,pwr=/Sizewell|Hinkley Point C/.test(s.name);plot(g,x,z,w,d,'nuc');
  road(g,-hw+.08,.22*sc,hw-.08,.22*sc,.06);road(g,.48*sc,-hd+.08,.48*sc,hd-.08,.06);
  if(pwr){const nd=s.mw>=2000?2:1;
   for(let i=0;i<nd;i++){const px=(nd===1?-.4:-.68+i*.68)*sc,pz=-.32*sc;pad(g,px,pz,.66*sc,.66*sc);reactor(g,px,pz,sc,G,s.name==='Sizewell B'?SM.domeW:SM.dome);striped(g,px+.26*sc,pz-.27*sc,.028*sc,.85*sc,G)}
   hall(g,(nd===1?.7:1.3)*sc,.24*sc,.3*sc,G(SM.clad),(nd===1?-.4:-.34)*sc,.04*sc,G(SM.roof),'flat',!ghost)}
  else{// AGR: twin tall reactor blocks, turbine hall in front
   for(const px of[-.62,-.12]){pad(g,px*sc,-.3*sc,.46*sc,.46*sc);g.add(mesh(rbox(.42*sc,.56*sc,.42*sc,.025*sc),G(SM.conc),px*sc,.03,-.3*sc),mesh(rbox(.34*sc,.08*sc,.34*sc,.02*sc),G(SM.conc),px*sc,.03+.56*sc,-.3*sc));
    g.add(mesh(rbox(.36*sc,.02*sc,.36*sc,.008*sc),G(SM.roof),px*sc,.03+.635*sc,-.3*sc));for(const f of[.18,.36])g.add(mesh(box(.425*sc,.025*sc,.425*sc),G(SM.win),px*sc,.03+f*sc,-.3*sc));g.add(mesh(box(.428*sc,.035*sc,.428*sc),G(SACC.nuc),px*sc,.03+.48*sc,-.3*sc))}
   hall(g,.2*sc,.36*sc,.3*sc,G(SM.cladB),-.37*sc,-.3*sc,G(SM.roof),'flat',false);stack(g,G(SM.white),-.37*sc,.03+.36*sc,-.38*sc,.02*sc,.4*sc,1);
   hall(g,1.0*sc,.22*sc,.28*sc,G(SM.clad),-.37*sc,.04*sc,G(SM.roof),'flat',!ghost)}
  // cooling-water basin, settling tanks, offices, workshop, switchyard, trees
  pond(g,.74*sc,-.42*sc,.44*sc,.56*sc);tank(g,.12*sc,.5*sc,.1*sc);tank(g,.34*sc,.5*sc,.1*sc);
  office(g,.34*sc,.16*sc,.2*sc,-.68*sc,.52*sc,SM.white,2);office(g,.24*sc,.11*sc,.16*sc,-.3*sc,.54*sc,SM.clad,1);
  office(g,.26*sc,.14*sc,.22*sc,.76*sc,.5*sc,SM.white,2);yard(g,sc,.76*sc,.06*sc,.34*sc,.3*sc,3);
  trees(g,[[-hw+.18*sc,-hd+.16*sc],[-hw+.3*sc,-hd+.14*sc],[hw-.16*sc,-hd+.14*sc],[-hw+.15*sc,.3*sc],[-hw+.15*sc,.05*sc],[.0,.72*sc],[.55*sc,.72*sc],[hw-.16*sc,.72*sc],[hw-.16*sc,-.08*sc],[-.05*sc,-hd+.14*sc]],sc);
  if(ghost){for(const[a,h]of[[.25,2.1],[-1.0,1.7]]){g.add(mesh(box(.04*sc,h*sc,.04*sc),SM.yellow,a*sc,.03,-.68*sc),mesh(box(.9*sc,.035*sc,.035*sc),SM.yellow,(a+.3)*sc,.03+h*sc,-.68*sc))}}
  top=pwr?.85*sc:.7*sc;
 }else if(s.name==='Staythorpe'){top=staythorpeSimple(g,x,z,sc,L.w,L.d,em);
 }else if(s.name==='Marchwood'){top=marchwoodSimple(g,x,z,sc,L.w,L.d,em);
 }else if(GK[s.name]){top=gkSimple(GK[s.name],g,x,z,sc,em);
 }else if(s.t==='gas'){
  // variety: four layouts (mirrored and/or turned round), one boiler and chimney per ~420 MW unit, the turbine hall as long as its units,
  // and either an air-cooled condenser on stilts or a row of fan-assisted cooling cells; hero sites keep the plain layout for their Blender model
  const{w,d}=L,hw=w/2,hd=d/2;if(s.name==='Pembroke')pembrokeGround(g,x,z,w,d);else plot(g,x,z,w,d,'gas');const hv=HERO[s.name]?0:Math.floor(hash(s.lon*3.1,s.lat*1.7)*4)%4,fx=hv&1?-1:1,X=v=>v*fx;if(hv&2)g.rotation.y+=Math.PI;
  // Allocate a steam source per Pembroke stack before the particle buffer is sized.
  // The detailed site reuses these sources for steam and red warning lights.
  const u=s.name==='Pembroke'?PEMB.units.length:clamp(Math.round(s.mw/420),1,4),hl=(.55+.2*u)*sc,x0=-.03*sc-hl/2,dx=hl/u,sh=(.86+.07*u)*sc,cells=!HERO[s.name]&&hash(s.lat*2.3,s.lon*.7)<.5;
  road(g,-hw+.08,.6*sc,hw-.08,.6*sc,.06);
  pad(g,X(-.03*sc),-.15*sc,hl+.06*sc,.8*sc);hall(g,hl,.28*sc,.34*sc,SM.cladB,X(-.03*sc),.3*sc,SM.roof,'vault');
  for(let i=0;i<u;i++){const px=X(x0+dx*(i+.5)),hwu=Math.min(dx*.55,.34*sc);
   // HRSG boiler: tall bevelled casing with a roof, ribbed by a mid band; inlet duct from the turbine hall; steel stack behind with a band in gas orange
   g.add(mesh(rbox(hwu,.4*sc,.34*sc,.02*sc),SM.clad,px,.03,-.15*sc),mesh(rbox(hwu*1.03,.03*sc,.35*sc,.01*sc),SM.roof,px,.03+.4*sc,-.15*sc),mesh(box(hwu*1.01,.02*sc,.345*sc),SM.conc2,px,.03+.22*sc,-.15*sc));
   g.add(mesh(rbox(hwu*.7,.12*sc,.1*sc),SM.steel,px,.03+.1*sc,.05*sc));
   strut(g,SM.steel,[px,.03+.34*sc,-.32*sc],[px,.03+.34*sc,-.42*sc],.07*sc);
   stack(g,SM.clad,px,.03,-.46*sc,.035*sc,sh,1,SACC.gas);em(px,sh+.06*sc,-.46*sc,.55)}
  const ax=X(.38*sc),az=-.72*sc;
  if(cells){// a row of fan-assisted cooling cells: a low concrete block with fan stacks on top
   g.add(mesh(rbox(.62*sc,.11*sc,.22*sc,.012*sc),SM.conc,ax,.03,az));blob(g,ax,az,.62*sc,.22*sc);
   for(let i=0;i<4;i++)g.add(mesh(cyl(.06*sc,.055*sc,.05*sc,16),SM.conc2,ax+(-.225+i*.15)*sc,.03+.11*sc,az),mesh(cyl(.045*sc,.045*sc,.005*sc,16),SM.dark,ax+(-.225+i*.15)*sc,.03+.16*sc,az))}
  else{// air-cooled condenser: a raised deck of fans on stilts
   g.add(mesh(rbox(.6*sc,.05*sc,.24*sc,.01*sc),SM.clad,ax,.03+.1*sc,az));
   for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]])g.add(mesh(box(.02*sc,.1*sc,.02*sc),SM.steel,ax+a*.27*sc,.03,az+b*.1*sc));
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)g.add(mesh(cyl(.045*sc,.045*sc,.012*sc,16),SM.conc2,ax+(-.21+i*.14)*sc,.03+.15*sc,az+(j-.5)*.11*sc))}
  // pipe rack, fuel-gas reception, tanks, offices, switchyard, trees
  for(let k=0;k<2;k++)strut(g,SM.steel,[X(-.68*sc),.03+(.05+k*.03)*sc,.52*sc+k*.025*sc],[X(.62*sc),.03+(.05+k*.03)*sc,.52*sc+k*.025*sc],.012*sc,true);
  for(const tx of[-.72,-.52])g.add(mesh(cyl(.08*sc,.08*sc,.12*sc,20),SM.white,X(tx*sc),.03,-.72*sc),mesh(new THREE.SphereGeometry(.08*sc,20,6,0,Math.PI*2,0,Math.PI/2).scale(1,.3,1),SM.white,X(tx*sc),.03+.12*sc,-.72*sc));
  office(g,.3*sc,.13*sc,.18*sc,X(-.66*sc),.74*sc,SM.white,2);yard(g,sc,X(.6*sc),.74*sc,.42*sc,.2*sc,3);
  trees(g,[[-hw+.14*sc,-.35*sc],[-hw+.14*sc,.1*sc],[hw-.14*sc,-.2*sc],[hw-.14*sc,.25*sc],[-.2*sc,.75*sc],[.05*sc,.76*sc],[-.1*sc,-hd+.13*sc]].map(([a,b])=>[X(a),b]),sc);
  top=sh+.1*sc;
 }else if(s.t==='bio'||s.t==='coal'){
  const coal=s.t==='coal',{w,d,n,cols,rows}=L,hw=w/2,hd=d/2;plot(g,x,z,w,d,s.t);const tm=coal?SM.ruin:SM.tower,dx=.62*sc;
  // cooling towers in a compact block at the back
  const bx0=-hw+.18*sc+dx/2;
  for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols),px=bx0+c*dx,pz=-hd+.16*sc+dx/2+r*dx,hh=coal&&i%2?.4:1,S=[sc*.62,sc*1.15*hh,sc*.62];
   for(const[geo,mt]of[[towerGeo,tm],[towerBase,coal?SM.dark:SM.tband]]){const tw=mesh(geo,mt,px,.03,pz);tw.scale.set(...S);g.add(tw)}blob(g,px,pz,S[0]*.62,S[2]*.62);
   if(!coal)em(px,sc*1.15+.03,pz,1)}
  const fz=hd-.42*sc,fw=cols*dx;// front row: buildings
  if(coal){// half-demolished: broken boiler house with its steel frame exposed, a part-stripped turbine hall, rubble heaps, demolition machines
   const bw=fw*.6,bx=bx0-dx/2+bw/2,bz=fz,seg=5,sw=bw/seg*.6;
   for(let i=0;i<seg;i++){const hh=(.2+.35*Math.abs(Math.sin(i*1.9+n)))*sc*(i<3?1:.7);g.add(mesh(rbox(sw*1.02,hh,.3*sc,.012*sc),SM.ruin,bx-bw/2+sw*(i+.5),.03,bz))}
   const fx0=bx-bw/2+sw*seg,fx1=bx+bw/2;
   for(let i=0;i<4;i++){const fxx=fx0+(fx1-fx0)*i/3;for(const dz of[-.14,.14]){const ch=.5*sc*(1-.2*(i%2));g.add(mesh(box(.016*sc,ch,.016*sc),SM.rust,fxx,.03,bz+dz*sc))}}
   for(const lv of[.18,.34,.5])strut(g,SM.rust,[fx0,.03+lv*sc,bz-.14*sc],[fx1-(lv>.4?(fx1-fx0)*.35:0),.03+lv*sc,bz-.14*sc],.014*sc),strut(g,SM.rust,[fx0,.03+lv*sc,bz+.14*sc],[fx1,.03+lv*sc,bz+.14*sc],.014*sc);
   const hx=hw-.45*sc;g.add(mesh(rbox(.5*sc,.24*sc,.3*sc,.015*sc),SM.ruin,hx,.03,bz),mesh(vault(.25*sc,.06*sc,.3*sc),SM.roof,hx-.12*sc,.03+.24*sc,bz));
   for(let i=0;i<4;i++)g.add(mesh(box(.012*sc,.012*sc,.31*sc),SM.rust,hx+.02*sc+i*.06*sc,.03+.25*sc,bz));
   stack(g,SM.ruin,hw-.3*sc,.03,-hd+.4*sc,.05*sc,.9*sc,1);
   for(let i=0;i<5;i++){const rr=(.06+rnd()*.06)*sc;g.add(mesh(cyl(rr*.25,rr,rr*.6,7),SM.rubble,(rnd()-.5)*w*.6,.03,hd-.16*sc-rnd()*.05*sc))}
   for(const[ex,ez,yaw,reach]of[[-.1*sc,hd-.18*sc,.6,.2],[fx1+.1*sc,bz+.05*sc,Math.PI*.9,.45]]){const eg=new THREE.Group();eg.position.set(ex,.03,ez);eg.rotation.y=yaw;g.add(eg);
    eg.add(mesh(rbox(.1*sc,.03*sc,.08*sc,.01*sc),SM.dark,0,0,0),mesh(rbox(.08*sc,.04*sc,.07*sc,.008*sc),SM.yellow,-.005*sc,.03*sc,0),mesh(rbox(.03*sc,.035*sc,.03*sc,.006*sc),SM.yellow,.02*sc,.07*sc,.018*sc));
    strut(eg,SM.yellow,[.02*sc,.06*sc,-.01*sc],[.12*sc,(.1+reach*.5)*sc,-.01*sc],.016*sc);strut(eg,SM.yellow,[.12*sc,(.1+reach*.5)*sc,-.01*sc],[.17*sc,(.02+reach*.25)*sc,-.01*sc],.012*sc)}
   trees(g,[[hw-.15*sc,-hd+.15*sc],[hw-.15*sc,0],[-hw+.15*sc,hd-.15*sc]],sc);
   top=1.1*sc}
  else{// boiler house (tall, glazed bands), turbine hall with a barrel roof, banded chimney, storage domes fed by a conveyor
   const bx=bx0-dx/2+fw*.3;pad(g,bx0-dx/2+fw/2,fz,fw,.42*sc);
   office(g,fw*.55,.55*sc,.3*sc,bx,fz,SM.clad,3);hall(g,fw*.38,.3*sc,.3*sc,SM.clad,bx0-dx/2+fw*.79,fz,SM.roof,'vault');
   stack(g,SM.conc,bx0-dx/2+fw+.18*sc,.03,fz-.35*sc,.05*sc,1.6*sc,3,SACC.bio);
   const dxs=hw-.35*sc,nd=Math.min(4,Math.max(2,rows*2));
   for(let i=0;i<nd;i++){const dzp=-hd+.3*sc+i*.36*sc;if(dzp>hd-.3*sc)break;g.add(mesh(cyl(.16*sc,.16*sc,.035*sc,32),SM.conc,dxs,.03,dzp),mesh(new THREE.SphereGeometry(.16*sc,32,10,0,Math.PI*2,0,Math.PI/2).scale(1,.85,1),s.name==='Drax'?SM.pellet:SM.dome,dxs,.03+.035*sc,dzp))}
   strut(g,SM.steel,[dxs,.03+.2*sc,-hd+.3*sc],[bx0-dx/2+fw*.5,.03+.5*sc,fz-.12*sc],.035*sc);
   office(g,.3*sc,.13*sc,.18*sc,-hw+.32*sc,hd-.18*sc,SM.white,2);
   trees(g,[[hw-.15*sc,hd-.15*sc],[hw-.36*sc,hd-.15*sc],[-hw+.6*sc,hd-.14*sc],[-.1*sc,hd-.14*sc]],sc);
   top=1.25*sc}
 }else if(s.t==='hyd'){
  const{w,d}=L,hw=w/2,hd=d/2,ps=s.sub==='ps';plot(g,x,z,w,d,'hyd');
  // a raised grassy terrace with rounded shoulders holds the upper reservoir; the valley floor in front is the plot itself
  const terrace=(cx,cz,tw,td,H,bs)=>{const t=new THREE.ExtrudeGeometry(rrect(tw,td,Math.min(tw,td)*.22),{depth:.01,bevelEnabled:true,bevelThickness:H,bevelSize:bs,bevelSegments:1,curveSegments:6})
    .rotateX(-Math.PI/2).translate(0,.03+H-H-.01+H,0);t.translate(0,-H,0);g.add(mesh(t,SM.bank,cx,0,cz))};
  const water=(cx,y,cz,tw,td)=>{const L=(k,m,dy)=>mesh(new THREE.ShapeGeometry(rrect(tw*k,td*k,Math.min(tw,td)*.2*k),6).rotateX(-Math.PI/2),m,cx,y+dy,cz,false);g.add(L(1,SM.shore,0),L(.94,SM.pondE,.002),L(.74,SM.pond,.004))};
  const rim=(cx,y,cz,tw,td,t,h)=>{const k=rrect(tw,td,Math.min(tw,td)*.2);k.holes.push(rrect(tw-t*2,td-t*2,Math.min(tw,td)*.2-t));g.add(mesh(new THREE.ExtrudeGeometry(k,{depth:h,bevelEnabled:false,curveSegments:6}).rotateX(-Math.PI/2),SM.conc,cx,y,cz))};
  if(!ps){
   // conventional scheme: a loch behind a concrete dam, penstocks down to the powerhouse, tailrace back to the river
   const H=.22*sc,tx=0,tz=-.36*sc,tw=1.35*sc,td=.8*sc,bs=.13*sc;terrace(tx,tz,tw,td,H,bs);
   water(tx,.03+H+.004,tz+.02*sc,tw-.1*sc,td-.06*sc);
   const dz=tz+td/2+.035*sc,dw=.95*sc;// dam: the terrace's front face
   g.add(mesh(rbox(dw,H+.012,.07*sc,.012*sc),SM.conc,tx,.03,dz),mesh(box(dw+.02*sc,.016*sc,.085*sc),SM.conc2,tx,.03+H+.012,dz));
   for(const ox of[-.32,-.11,.11,.32])g.add(mesh(rbox(.04*sc,H+.03*sc,.1*sc,.008*sc),SM.conc,tx+ox*sc,.03,dz+.01*sc));
   g.add(mesh(box(.15*sc,H*.96,.008*sc),SM.white,tx,.03+H*.02,dz+.04*sc));// spillway sheet of water
   g.add(mesh(box(.22*sc,.006,.16*sc),SM.white,tx,.033,dz+.13*sc));// churned water at the foot
   g.add(mesh(cyl(.035*sc,.035*sc,.07*sc,12),SM.conc,tx+.42*sc,.03+H,tz-.05*sc),mesh(cyl(.04*sc,.04*sc,.012*sc,12),SM.roof,tx+.42*sc,.03+H+.07*sc,tz-.05*sc));// intake tower
   const phx=-.45*sc,phz=hd-.45*sc;hall(g,.42*sc,.15*sc,.22*sc,SM.conc,phx,phz,SM.roof,'ridge');g.add(mesh(box(.426*sc,.022*sc,.224*sc),SACC.hyd,phx,.03+.13*sc,phz));
   for(const ox of[-.07,.07])strut(g,SM.steel,[phx+ox*sc,.03+H+.01,dz-.03*sc],[phx+ox*sc,.03+.09*sc,phz-.11*sc],.028*sc,true);
   g.add(mesh(box(.12*sc,.005,.2*sc),SM.pond,phx,.033,phz+.2*sc),mesh(box(.12*sc,.005,hd-phz-.28*sc),SM.pond,tx,.033,(dz+.2*sc+hd)/2));// tailraces
   yard(g,sc,.5*sc,hd-.36*sc,.44*sc,.2*sc,3);office(g,.2*sc,.1*sc,.13*sc,.22*sc,hd-.2*sc,SM.white,2);
   trees(g,[[-hw+.14*sc,-hd+.15*sc],[hw-.14*sc,-hd+.15*sc],[hw-.15*sc,.05*sc],[-hw+.15*sc,0],[-.72*sc,hd-.15*sc],[.75*sc,.15*sc]],sc);
   top=.5*sc}
  else{
   // pumped storage: the upper reservoir ringed by a concrete wall on a high terrace, the lower lake on the valley floor,
   // penstocks between them, a tunnel portal into the hidden power cavern, a surge shaft and a switchyard
   const H=.34*sc,tx=-.3*sc,tz=-.3*sc,tw=1.05*sc,td=.95*sc,bs=.16*sc;terrace(tx,tz,tw,td,H,bs);
   rim(tx,.03+H,tz,tw-.06*sc,td-.06*sc,.025*sc,.03*sc);water(tx,.03+H+.012,tz,tw-.1*sc,td-.1*sc);
   const lx=.45*sc,lz=.42*sc,lw=.8*sc,ld=.6*sc;rim(lx,.03,lz,lw,ld,.025*sc,.02*sc);water(lx,.038,lz,lw-.04*sc,ld-.04*sc);
   // penstocks down the terrace's right shoulder to an intake on the lower lake
   const ix=lx-.2*sc,iz=lz-ld/2+.02*sc;g.add(mesh(rbox(.16*sc,.06*sc,.08*sc,.01*sc),SM.conc,ix,.03,iz));
   for(const ox of[-.05,.05])strut(g,SM.steel,[tx+tw/2-.12*sc,.03+H+.02,tz+.1*sc+ox*sc],[ix+ox*sc,.03+.05*sc,iz-.02*sc],.026*sc,true);
   // tunnel portal in the terrace's front face: a concrete headwall with a dark arched mouth
   const px=tx-.2*sc,pz=tz+td/2+bs*.85;g.add(mesh(rbox(.26*sc,.17*sc,.05*sc,.01*sc),SM.conc,px,.03,pz),mesh(box(.264*sc,.024*sc,.054*sc),SACC.hyd,px,.03+.14*sc,pz));
   g.add(mesh(new THREE.CylinderGeometry(.06*sc,.06*sc,.02*sc,16,1,false,-Math.PI/2,Math.PI).rotateX(Math.PI/2).translate(0,.065*sc,0),SM.dark,px,.03,pz+.026*sc),mesh(box(.12*sc,.065*sc,.02*sc),SM.dark,px,.03,pz+.026*sc));
   g.add(mesh(cyl(.05*sc,.05*sc,.09*sc,16),SM.conc,tx+.3*sc,.03+H,tz+.3*sc),mesh(cyl(.053*sc,.053*sc,.02*sc,16),SACC.hyd,tx+.3*sc,.03+H+.06*sc,tz+.3*sc),mesh(cyl(.055*sc,.055*sc,.012*sc,16),SM.roof,tx+.3*sc,.03+H+.09*sc,tz+.3*sc));// surge shaft head
   road(g,px,pz+.04*sc,px,hd-.08,.05);
   yard(g,sc,-.55*sc,hd-.25*sc,.42*sc,.2*sc,3);office(g,.26*sc,.11*sc,.15*sc,.0,hd-.2*sc,SM.white,2);
   trees(g,[[hw-.14*sc,-hd+.16*sc],[hw-.15*sc,-.2*sc],[hw-.36*sc,-hd+.14*sc],[-hw+.13*sc,.3*sc],[hw-.13*sc,hd-.13*sc]],sc);
   top=.65*sc}
 }else if(s.t==='sol'){
  const n=clamp(Math.round(s.mw/220),6,16),cols=Math.ceil(Math.sqrt(n*1.6)),k0=SIZE.sol;g.rotation.y=0;
  // the same rows of panels, small: find the nearest ground with room for all of them, clear of towns, stations and Staythorpe's fields
  const rows=[];for(let r=0,i=0;i<n;r++)for(let c=0;c<cols&&i<n;c++,i++)for(let k=0;k<3;k++)rows.push([(c-(cols-1)/2)*.8*k0,((r-n/cols/2)*.6-.18+k*.15)*k0]);
  const free=(px,pz)=>{const t=tileAt(px,pz);return t&&t.land&&!isOcc(px,pz)&&!siteKeep(px,pz)&&!onPlot0(px,pz)},fits=(X,Z)=>rows.filter(([u,v])=>[-.35,0,.35].every(e=>free(X+u+e*k0,Z+v))).length;
  let most=fits(x,z),bx=x,bz=z;for(let i=1;i<260&&most<rows.length;i++){const q=.2*Math.sqrt(i),X=x+q*Math.cos(i*2.39996),Z=z+q*Math.sin(i*2.39996),m=fits(X,Z);if(m>most){most=m;bx=X;bz=Z}}
  x=s.x=bx;z=s.z=bz;s.rows=rows;s.drawn=most;g.position.set(x,0,z);
  g.position.y=groundY(x,z);const row=rbox(.7*k0,.018,.09*k0,.004),rail=new THREE.BoxGeometry(.7*k0,.012,.012),leg=new THREE.BoxGeometry(.01,.05,.01);
  {
   for(const[px,pz]of rows){const ty=tileAt(x+px,z+pz);if(!free(x+px,z+pz))continue;const y0=ty.top-g.position.y;
    const p=mesh(row,SM.panel,px,y0+.042,pz,false);p.rotation.order='YXZ';p.rotation.set(.5,-.2,0);g.add(p);const rl=mesh(rail,SACC.sol,px,y0+.03,pz-.01,false);rl.rotation.y=-.2;g.add(rl);   // panels tilt to face south, turned slightly west
    for(const lx of[-.3*k0,0,.3*k0])g.add(mesh(leg,SM.steel,px+lx,y0+.01,pz-.01+lx*.2,false))}}
  foot=(cols*.45+.3)*k0;top=.4;
 }else if(s.t==='ic'){
  const k=SIZE.site,w=L.w/k,d=L.d/k,hw=w/2,hd=d/2;plot(g,x,z,L.w,L.d,'ic');const n0=g.children.length;const[cx,cz]=P(...s.to);s.cx=cx;s.cz=cz;
  // converter station: two tall windowless valve halls, a control building, transformers and a switchyard
  pad(g,-.18,-.2,1.05,.55);hall(g,.48,.32,.36,SM.white,-.42,-.2,SM.steel,'flat',false);hall(g,.48,.32,.36,SM.white,.08,-.2,SM.steel,'flat',false);for(const hx of[-.42,.08])g.add(mesh(box(.486,.03,.366),SACC.ic,hx,.03+.27,-.2));
  office(g,.3,.14,.18,-.5,.36,SM.clad,2);yard(g,1,.32,.3,.42,.26,6);
  for(let i=0;i<4;i++)g.add(mesh(cyl(.008,.01,.16,8),SM.steel,.5,.03,-.42+i*.12),mesh(cyl(.02,.02,.008,10),SM.white,.5,.03+.12,-.42+i*.12));
  trees(g,[[-hw+.13,hd-.13],[-.1,hd-.13],[hw-.13,-hd+.13],[-hw+.13,-hd+.13]],1);
  for(const o of g.children.slice(n0)){o.position.set(o.position.x*k,.03+(o.position.y-.03)*k,o.position.z*k);o.scale.multiplyScalar(k)}// drawn full size above, then made smaller with its plot
  top=.55*k;
 }
 g.traverse(o=>{if(o.isMesh&&o.material!==hitMat)o.castShadow=o.receiveShadow=true});
 const hit=new THREE.Mesh(new THREE.CylinderGeometry(foot,foot,top+.6,6).translate(0,(top+.6)/2-.3,0),hitMat);hit.userData.site=s;g.add(hit);hits.push(hit);if(HERO[s.name])heroPrep(s);
 s.foot=foot;s.top=g.position.y+top;
 if(s.t!=='off')occ(x,z,foot+.3);
}
