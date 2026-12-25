
/* ---------- Low poly art style: faceted land and sea in flat pastel colours, low-poly trees, flat-shaded models ---------- */
// built the first time the style is chosen; the relief terrain and its clear water are hidden while it's on
const LP={on:false,t:0,built:false,ter:null,floor:null,sea:null,trees:[],flat:new Map(),u:{t:{value:0}}};
function lpHash(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
function lpBuild(){
 const ST=3,nx=Math.floor((HW-1)/ST),nz=Math.floor((HH-1)/ST),S=HST*ST,J=.32*S;
 // grid points, nudged a little so the facets look hand-cut rather than ruled; heights follow the relief exactly
 const V=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const edge=i===0||j===0||i===nx||j===nz;let x=HM.x0+i*S,z=HM.z0+j*S;
  if(!edge){x+=(lpHash(i,j)-.5)*J;z+=(lpHash(j+.5,i+.3)-.5)*J}let y=groundY(x,z);
  // beside ground a station has dressed, a big facet must not poke up through its fields: sit no higher than the dressed ground next to it
  if(!edge)for(let k=0;k<16;k++){const r=k<8?.5:1,px=x+Math.cos(k*.785)*S*r,pz=z+Math.sin(k*.785)*S*r;if(siteKeep(px,pz))y=Math.min(y,groundY(px,pz)-.004)}
  V.push([x,y,z])}
 const pos=[],col=[],c=new THREE.Color(),tmp=new THREE.Color();
 const SAND=0xf1dc9c,GRASS=[0xa6d35c,0x97c853,0x8bbf4c],FOREST=[0x6fae47,0x649f42],ROCK=[0xa3a39d,0x8f908c,0x9b9a94],SNOW=0xf3f5f7,
  SHALLOW=0x8fe0dc,MID=0x4cbcd6,DEEP=0x2b86c0;
 const tri=(a,b,d)=>{const ay=a[1],by=b[1],dy=d[1],y=(ay+by+dy)/3,ux=b[0]-a[0],uy=by-ay,uz=b[2]-a[2],vx=d[0]-a[0],vy=dy-ay,vz=d[2]-a[2];
  const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],L=Math.hypot(...n)||1,ny=Math.abs(n[1]/L),cx=(a[0]+b[0]+d[0])/3,cz=(a[2]+b[2]+d[2])/3,r=lpHash(cx*3.1,cz*2.7);
  const lo=Math.min(ay,by,dy);
  if(y<.05){if(y>-.25)c.setHex(SHALLOW).lerp(tmp.setHex(MID),clamp((-.05-y)/.2,0,1));else c.setHex(MID).lerp(tmp.setHex(DEEP),clamp((-.25-y)/.6,0,1))}
  else if(lo<.2)c.setHex(SAND);// beaches only where a facet touches the shore
  else if(y>1.95&&ny>.7)c.setHex(SNOW);
  else if(ny<.82||y>1.35)c.setHex(ROCK[Math.floor(r*3)]);
  else if(y>.95)c.setHex(FOREST[Math.floor(r*2)]);
  else c.setHex(GRASS[Math.floor(r*3)]);
  c.multiplyScalar(.95+r*.1);
  for(const p of[a,b,d]){pos.push(p[0],p[1],p[2]);col.push(c.r,c.g,c.b)}};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=V[j*(nx+1)+i],b=V[j*(nx+1)+i+1],d=V[(j+1)*(nx+1)+i],e=V[(j+1)*(nx+1)+i+1];
  if((i+j)&1){tri(a,d,b);tri(b,d,e)}else{tri(a,d,e);tri(a,e,b)}}
 // a shelf of small facets under a waterside station, with sides that go down below the sea
 for(const{box:[x0,x1,z0,z1],at}of SITE_FACETS){const N=5,W=[],put=(a,b,d,h)=>{c.setHex(h).multiplyScalar(.95+lpHash(a[0]*3.1,d[2]*2.7)*.1);for(const p of[a,b,d]){pos.push(...p);col.push(c.r,c.g,c.b)}};
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const[x,z]=at(x0+(x1-x0)*i/N,z0+(z1-z0)*j/N);W.push([x,groundY(x,z)-.004,z])}const q=(i,j)=>W[j*(N+1)+i],low=p=>[p[0],-.45,p[2]];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h=GRASS[(i*2+j)%3];put(q(i,j),q(i,j+1),q(i+1,j),h);put(q(i+1,j),q(i,j+1),q(i+1,j+1),h)}
  for(let i=0;i<N;i++)for(const[a,b]of[[q(i+1,0),q(i,0)],[q(i,N),q(i+1,N)],[q(0,i),q(0,i+1)],[q(N,i+1),q(N,i)]].map(([a,b])=>[b,a])){put(a,b,low(a),SAND);put(b,low(b),low(a),SAND)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 LP.ter=new THREE.Mesh(g,toy(0xffffff,{vertexColors:true,flatShading:true,roughness:.95,envMapIntensity:.08}));LP.ter.receiveShadow=LP.ter.castShadow=true;LP.ter.userData.lpKeep=1;scene.add(LP.ter);
 // open ocean beyond the relief grid
 LP.floor=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000,40,40).rotateX(-Math.PI/2),toy(0x2b86c0,{roughness:1,envMapIntensity:.05}));LP.floor.position.y=-1.25;LP.floor.userData.lpKeep=1;scene.add(LP.floor);
 // the sea surface: a faceted sheet whose points rise and fall gently, so the facets catch the light differently
 const sg=new THREE.PlaneGeometry(260,300,130,150).rotateX(-Math.PI/2).toNonIndexed(),sp=sg.attributes.position;
 for(let k=0;k<sp.count;k++){const x=sp.getX(k),z=sp.getZ(k);sp.setX(k,x+(lpHash(Math.round(x*7),Math.round(z*7))-.5)*.9);sp.setZ(k,z+(lpHash(Math.round(z*5),Math.round(x*5))-.5)*.9)}
 const sm=toy(0x46c6dc,{transparent:true,opacity:.62,flatShading:true,roughness:.35,envMapIntensity:.5});
 sm.onBeforeCompile=sh=>{sh.uniforms.uT=LP.u.t;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=.045*sin(position.x*.9+uT*.8)*cos(position.z*.7+uT*.6)+.025*sin((position.x+position.z)*1.7+uT*1.3);')};
 LP.sea=new THREE.Mesh(sg,sm);LP.sea.position.set(-5,.01,-5);LP.sea.receiveShadow=true;LP.sea.renderOrder=1;LP.sea.userData.lpKeep=1;
 LP.sea.onBeforeRender=()=>{LP.u.t.value=RM()?0:performance.now()/1e3};scene.add(LP.sea);
 lpTrees();LP.built=true}
// low-poly woods: round broadleaf trees in the lowlands, cone conifers on higher ground, kept off towns, stations and roads
function lpTrees(){const B=[],C=[],occ=(x,z)=>(HOME.g&&Math.hypot(x-HOME.x,z-HOME.z)<1.6)||siteKeep(x,z)||(typeof isOcc==='function'&&isOcc(x,z))||(typeof onPlot==='function'&&onPlot(x,z));
 for(let k=0;k<40000&&B.length+C.length<7000;k++){const x=HM.x0+lpHash(k*.731,1.3)*(HW-1)*HST,z=HM.z0+lpHash(2.1,k*.517)*(HH-1)*HST,y=groundY(x,z);
  if(y<.42||y>1.7)continue;const n=lpHash(Math.floor(x/3),Math.floor(z/3));if(n<.55)continue;// woods come in patches
  if(occ(x,z))continue;(y>1.05?C:B).push([x,y,z,.7+lpHash(x,z)*.6])}
 const trunk=new THREE.CylinderGeometry(.03,.04,.16,5).translate(0,.08,0),paint=(gm,hex)=>{const n=gm.attributes.position.count,a=new Float32Array(n*3),c=new THREE.Color(hex);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);gm.setAttribute('color',new THREE.BufferAttribute(a,3));return gm};
 const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),mat=toy(0xffffff,{vertexColors:true,flatShading:true,roughness:.9,envMapIntensity:.05});
 // one batch per leaf colour: the leaves and trunk take their colours from the model itself
 const mk=(list,cols,top)=>cols.forEach((hex,ci)=>{const L=list.filter((_,i)=>i%cols.length===ci);if(!L.length)return;
  const geo=lpMerge([paint(trunk.clone(),0x8a5a36),paint(top(),hex)]),m=new THREE.InstancedMesh(geo,mat,L.length);
  L.forEach(([x,y,z,s],i)=>{M4.compose(new THREE.Vector3(x,y,z),q.setFromEuler(e.set(0,lpHash(z,x)*6.3,0)),new THREE.Vector3(s,s,s));m.setMatrixAt(i,M4)});
  m.castShadow=true;m.userData.lpKeep=1;scene.add(m);LP.trees.push(m)});
 mk(B,[0x5fae45,0x4f9c3f,0x77bd4f],()=>new THREE.IcosahedronGeometry(.17,0).translate(0,.3,0));
 mk(C,[0x3f8a4a,0x357a40,0x4c9a52],()=>new THREE.ConeGeometry(.15,.42,6).translate(0,.34,0))}
function lpMerge(gs){let n=0;for(const g of gs)n+=g.toNonIndexed().attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
 for(let g of gs){g=g.toNonIndexed();g.computeVertexNormals();P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);C.set(g.attributes.color.array,o*3);o+=g.attributes.position.count}
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));return r}
// switch the style on or off: swap the ground and water, and facet every model's shading
function lowPoly(on){if(on===LP.on)return;if(on&&!LP.built)lpBuild();LP.on=on;
 for(const o of[LP.ter,LP.floor,LP.sea,...LP.trees])if(o)o.visible=on;
 if(M.ter)M.ter.visible=!on;scene.traverse(o=>{if(o.material===M.sea)o.visible=!on});
 lpFlat(on);renderer.shadowMap.needsUpdate=true}
// facet every model's shading (models that load later are caught by a check once a second while the style is on)
function lpFlat(on){const seen=new Set();scene.traverse(o=>{if(o.userData.lpKeep||!o.material)return;const ms=Array.isArray(o.material)?o.material:[o.material];
  for(const m of ms){if(seen.has(m)||!m.isMeshStandardMaterial)continue;seen.add(m);if(!LP.flat.has(m))LP.flat.set(m,m.flatShading);const f=on?true:LP.flat.get(m);if(m.flatShading!==f){m.flatShading=f;m.needsUpdate=true}}})}
