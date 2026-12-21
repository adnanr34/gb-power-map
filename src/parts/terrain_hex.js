/* ---------- hex terrain: rounded tiles like a tabletop diorama ---------- */
const S=.62,SQ3=Math.sqrt(3);
const tiles=new Map();const key=(q,r)=>q*100000+r;
const hexXZ=(q,r)=>[S*SQ3*(q+r/2),S*1.5*r];
const hexRound=(x,z)=>{const q=(SQ3/3*x-z/3)/S,r=(2/3*z)/S,s=-q-r;let rq=Math.round(q),rr=Math.round(r);const rs=Math.round(s),dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return[rq,rr]};
const tileAt=(x,z)=>{const[q,r]=hexRound(x,z);return tiles.get(key(q,r))};
const isLand=(x,z)=>{const t=tileAt(x,z);return!!(t&&t.land)};
const groundY=(x,z)=>{const t=tileAt(x,z);return t&&t.land?t.top:.02};
const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
function buildTerrain(){
 let xmin=1e9,xmax=-1e9,zmin=1e9,zmax=-1e9;
 COAST.forEach(p=>p.forEach(([x,z])=>{xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z)}));
 xmin-=12;xmax+=14;zmin-=8;zmax+=8;
 const r0=Math.floor(zmin/(1.5*S)),r1=Math.ceil(zmax/(1.5*S));
 for(let r=r0;r<=r1;r++){const q0=Math.floor(xmin/(SQ3*S)-r/2),q1=Math.ceil(xmax/(SQ3*S)-r/2);
  for(let q=q0;q<=q1;q++){const[x,z]=hexXZ(q,r);tiles.set(key(q,r),{q,r,x,z,land:onLand(x,z),d:1e9})}}
 const bfs=land=>{const qu=[];for(const t of tiles.values())t.d2=t.land!==land?0:1e9;
  for(const t of tiles.values())if(t.land===land&&NB.some(([a,b])=>{const n=tiles.get(key(t.q+a,t.r+b));return n&&n.land!==land})){t.d2=1;qu.push(t)}
  for(let i=0;i<qu.length;i++){const t=qu[i];for(const[a,b]of NB){const n=tiles.get(key(t.q+a,t.r+b));if(n&&n.land===land&&n.d2>t.d2+1){n.d2=t.d2+1;qu.push(n)}}}
  for(const t of tiles.values())if(t.land===land)t.d=t.d2};
 bfs(true);bfs(false);
 const land=[],sea=[];for(const t of tiles.values())(t.land?land:t.d<=13?sea:null)?.push(t);
 const trees=[],peaks=[],col=new THREE.Color(),m4=new THREE.Matrix4();
 const CAP_H=.18,cap=new THREE.InstancedMesh(hexCap(S*.85,CAP_H,.075),toy(0xffffff,{roughness:.75,envMapIntensity:.15}),land.length);
 const colG=new THREE.CylinderGeometry(S*.9,S*.9,1,6);colG.translate(0,.5,0);
 const column=new THREE.InstancedMesh(colG,toy(0xffffff,{roughness:.7}),land.length);
 cap.receiveShadow=cap.castShadow=column.receiveShadow=column.castShadow=true;
 land.forEach((t,i)=>{
  const[lon,lat]=LL(t.x,t.z);
  let lv=Math.round(elev(lon,lat)*1.5+.2);lv=clamp(lv,0,6);if(t.d<=1)lv=Math.min(lv,1);else if(t.d===2)lv=Math.min(lv,2);
  t.lv=lv;t.top=.3+lv*.3;
  const n=hash(t.q*.37,t.r*.71),scot=lat>55.6;
  const c=[n>.62?0xc9d77a:0x93d46a,n>.55?0x7cc45e:0x88cf63,0x6cbb57,scot?0xb9a383:0xa9c46a,scot?0xb0947a:0xb49a77,0xc8b49b,0xf4f6f8][lv];
  col.setHex(c);if(t.d===1&&lv<=1&&n<.4)col.setHex(0xf2e2a8);
  if(lv>=5)peaks.push(t);else if(lv===2&&n<.6||lv===3&&n<.3||lv===1&&n<.12)trees.push(t);
  m4.makeTranslation(t.x,t.top,t.z);cap.setMatrixAt(i,m4);cap.setColorAt(i,col);
  m4.makeScale(1,t.top-CAP_H+3,1).setPosition(t.x,-3,t.z);column.setMatrixAt(i,m4);col.setHex(lv>=4?0xa08c78:0xc6a77d);column.setColorAt(i,col);
 });
 const seaG=new THREE.CylinderGeometry(S*.97,S*.97,1,6);seaG.translate(0,.5,0);
 const seaM=new THREE.InstancedMesh(seaG,toy(0xffffff,{roughness:.8}),sea.length);seaM.receiveShadow=true;
 sea.forEach((t,i)=>{const d=Math.min(t.d,8);t.top=-.25-d*.13;col.setHex([0xbdf0e0,0xbdf0e0,0x8fe0d8,0x6dcfd6,0x55bcd3,0x45a8cc,0x3b98c4,0x3389bb,0x2e7db2][d]);
  m4.makeScale(1,t.top+3,1).setPosition(t.x,-3,t.z);seaM.setMatrixAt(i,m4);seaM.setColorAt(i,col)});
 scene.add(cap,column,seaM);
 const water=new THREE.Mesh(new THREE.PlaneGeometry(900,900),toy(0x3fb7dd,{transparent:true,opacity:.55,roughness:.1,envMapIntensity:.5}));
 water.rotation.x=-Math.PI/2;water.receiveShadow=true;scene.add(water);M.sea=water.material;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(900,900),toy(0x2c78a8,{roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.5;scene.add(floor);
 return{trees,peaks};
}
