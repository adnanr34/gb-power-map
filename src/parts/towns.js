/* ---------- cities: little toy houses with pitched roofs ---------- */
const winCanvas=document.createElement('canvas');winCanvas.width=winCanvas.height=32;{const g=winCanvas.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,32,32);for(let y=4;y<28;y+=10)for(let x=4;x<28;x+=10)if(rnd()<.7){g.fillStyle='#ffd27a';g.fillRect(x,y,5,6)}}
const winTex=new THREE.CanvasTexture(winCanvas);
const bMat=toy(0xffffff,{roughness:.5,emissive:0xffc36b,emissiveMap:winTex,emissiveIntensity:0});
const roofMat=toy(0xffffff,{roughness:.35});
const ROOFS=[0xa8483a,0x5c6670,0x8c4a36,0xb86a4a,0x6b7480,0x9a5a40],WALLS=[0xece4d4,0xe9dcc4,0xdccbb2,0xf3efe6,0xd3a283,0xe6d2b5];
// office towers: pale cladding with bands of glass, the glass lights up at night
const towCanvas=document.createElement('canvas');towCanvas.width=16;towCanvas.height=64;const towGlow=document.createElement('canvas');towGlow.width=16;towGlow.height=64;
{const g=towCanvas.getContext('2d'),e=towGlow.getContext('2d');g.fillStyle='#f4f2ec';g.fillRect(0,0,16,64);e.fillStyle='#000';e.fillRect(0,0,16,64);
 for(let y=3;y<62;y+=8){g.fillStyle='#4d6a86';g.fillRect(0,y,16,4);for(let x=0;x<16;x+=4)if(rnd()<.6){e.fillStyle='#ffd27a';e.fillRect(x,y,3,4)}}}
const tMat=toy(0xffffff,{roughness:.4,map:new THREE.CanvasTexture(towCanvas),emissive:0xffc36b,emissiveMap:new THREE.CanvasTexture(towGlow),emissiveIntensity:0});
const capMat=toy(0x6f767c,{roughness:.8}),chimMat=toy(0x8a5a48,{roughness:.9});
function buildCities(){const H=[],T=[];
 for(const c of CITIES.concat(XTOWNS)){const[name,lon,lat,w]=c;const R=SIZE.town*clamp(.5+.08*w,.56,1.3),pz=buildPlaza(name,...P(lon,lat),R),x=pz.x,z=pz.z,y0=pz.y,n=Math.round(6+w*7),sp=.26*SIZE.town,grid=hash(x,z)*Math.PI,r0=R+.1*SIZE.town,Z=SIZE.town;
  for(let i=0;i<n;i++){const r=r0+sp*.8*Math.sqrt(i+.3),a=i*2.39996,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,t=tileAt(px,pz);if(!t||!t.land)continue;
   // streets run on a loose grid, so buildings mostly share an orientation
   const rot=grid+(rnd()<.8?0:Math.PI/2)+(rnd()-.5)*.15;
   if(w>=1.5&&i<n*.22){const h=Z*(.5+rnd()*.6*Math.min(w/3,1.6))*.55;T.push([px,t.top,pz,Z*(.17+rnd()*.05),h,Z*(.15+rnd()*.04),rot])}
   else{const hw=Z*(.14+rnd()*.06),h=Z*(.22+rnd()*.12)*.6;H.push([px,t.top,pz,hw,h,Z*(.13+rnd()*.04),rot,i])}}
  occ(x,z,r0+sp*.8*Math.sqrt(n)+.2*Z);c.x=x;c.z=z;c.r=r0+sp*.8*Math.sqrt(n);c.top=Math.max(groundY(x,z)+(.55+Math.min(w,4)*.3)*Z,y0+.5*R/.5)}
 finishPlazas();
 const gable=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.58,0),new THREE.Vector2(.58,0),new THREE.Vector2(0,.5)]),{depth:1.1,bevelEnabled:false}).translate(0,0,-.55);
 const I=(g,mt,n,sh=true)=>{const im=new THREE.InstancedMesh(g,mt,n);im.castShadow=sh;im.receiveShadow=true;scene.add(im);return im};
 const body=I(rbox(1,1,1,.1),bMat,H.length),roof=I(gable,roofMat,H.length),chim=I(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),chimMat,H.length);
 HOUSES.push(body,roof,chim);
 const tow=I(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),tMat,T.length),cap=I(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),capMat,T.length),plant=I(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),capMat,T.length);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),up=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),o=new THREE.Vector3(),S=new THREE.Vector3();
 const at=(x,y,z,rot,lx,lz)=>v.set(lx,0,lz).applyQuaternion(q.setFromAxisAngle(up,rot)).add(o.set(x,y,z));
 H.forEach(([x,y,z,w,h,d,rot,k],i)=>{q.setFromAxisAngle(up,rot);m.compose(o.set(x,y,z),q,S.set(w,h,d));body.setMatrixAt(i,m);col.setHex(WALLS[k%WALLS.length]);body.setColorAt(i,col);
  m.compose(o.set(x,y+h,z),q,S.set(w,w*.75,d));roof.setMatrixAt(i,m);col.setHex(ROOFS[k%ROOFS.length]);roof.setColorAt(i,col);
  const p=at(x,y+h,z,rot,w*.28,d*.22);m.compose(p.clone(),q,S.set(w*.14,w*.42,w*.14));chim.setMatrixAt(i,m)});
 T.forEach(([x,y,z,w,h,d,rot],i)=>{q.setFromAxisAngle(up,rot);m.compose(o.set(x,y,z),q,S.set(w,h,d));tow.setMatrixAt(i,m);col.setHex(i%3?0xffffff:0xe7ece9);tow.setColorAt(i,col);
  m.compose(o.set(x,y+h,z),q,S.set(w*1.04,.012,d*1.04));cap.setMatrixAt(i,m);
  const p=at(x,y+h,z,rot,-w*.18,d*.15);m.compose(p.clone(),q,S.set(w*.32,.03,d*.3));plant.setMatrixAt(i,m)});
 TOWERS.push(tow,cap,plant);
 [body,roof,tow].forEach(im=>{if(im.instanceColor)im.instanceColor.needsUpdate=true})}

/* ---------- nature: forests are painted into the relief texture */
function buildNature(){}
