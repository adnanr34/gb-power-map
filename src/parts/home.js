/* ---------- "your street": a Blender neighbourhood (parts/street.js) showing the hidden half of the grid ----------
   primary substation -> underground cable -> green distribution substation -> houses, with glowing dots for the power;
   on sunny days dots also run from the rooftop panels into their own houses (rooftop solar is used at home first) */
const HOME={lon:-1.0,lat:52.36,x:0,z:0,y:0,sc:1,g:null,mats:null,dots:null,paths:[],lt:0,state:null,err:null};
function homeMats(){const B=c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
 return{lawn:SM.lawn,bank:SM.landside,pond:SM.pond,shore:SM.shore,lawn2:toy(0x8fb35e,{roughness:1,envMapIntensity:.03}),road:SM.tarmac,paint:SM.line,pave:SM.conc,trench:SM.dark,cable:B(0xffa53a),
  gravel:SM.gravel,tx:toy(0x5f6a73,{roughness:.6,metalness:.2,envMapIntensity:.2}),ins:toy(0x9b6b4b,{roughness:.5,envMapIntensity:.2}),steel:SM.steel,build:SM.conc,roof:SM.roof,
  brick:SM.brick,brick2:toy(0xa86a4e,{roughness:.95,envMapIntensity:.05}),render:toy(0xe9e1d0,{roughness:.9,envMapIntensity:.05}),trim:SM.white,win:SM.win,
  door1:toy(0x2f5d8a),door2:toy(0xa8343a),door3:toy(0x2f6b4a),pot:toy(0xb0603e,{roughness:.9}),hedge:SM.tree,leaf:SM.tree,leaf2:SM.tree2,trunk:SM.trunk,
  bin:toy(0x3d4a40,{roughness:.7}),meter:toy(0xd8d2c2,{roughness:.8}),fence:toy(0x8a6a48,{roughness:.9}),pv:SM.panel,kiosk:toy(0x3f6b48,{roughness:.6}),kiosk2:toy(0x35593d,{roughness:.6}),sign:SM.yellow,
  wood:toy(0x6b4f35,{roughness:.9}),wire:SM.dark,lamp:toy(0xe8e4d8,{roughness:.5,emissive:0xffd48a,emissiveIntensity:0}),car1:toy(0xc9473b,{roughness:.35}),car2:toy(0x2b6fb3,{roughness:.35}),car3:toy(0xe8e6df,{roughness:.35}),
  glass:SM.glass,dark:SM.dark,
  kwall:B(0xf6ead0),kf1:B(0xe9d9b8),kf2:B(0xc9b48c),ktile:B(0xfffaf0),kcup:toy(0x2f7d78,{roughness:.6,envMapIntensity:.1}),kcup2:toy(0x3f9a92,{roughness:.5,envMapIntensity:.15}),ktop:toy(0xb9824e,{roughness:.6,envMapIntensity:.1}),yellow:SM.yellow,
  kettle:toy(0xd8432f,{roughness:.25,metalness:.1,envMapIntensity:.5}),klight:B(0x5a2a22),charger:toy(0x2fa36b,{roughness:.5}),hp:SM.white,kscreen:B(0x4aa3c7),kscreen2:B(0xa9dcc0)}}
// paths for the power dots, in Blender units of the model (x, y, z), as in tools/blender/street.py
const HOUSE_X=[...Array(7)].map((_,i)=>-205+i*118);
function homePaths(){const v=(x,y,z)=>new THREE.Vector3(x*.001,z*.001,-y*.001),P=[];
 P.push({k:'main',n:16,pts:[v(-560,120,100),v(-560,0,40),v(-520,-40,8),v(715,-40,8)]});
 for(const x of HOUSE_X)P.push({k:'house',n:2,pts:[v(x-52,-40,8),v(x-52,-24,7),v(x-52,37,16)]});
 for(const i of[1,4]){const x=HOUSE_X[i];P.push({k:'sun',n:3,pts:[v(x,55,172),v(x-30,34,150),v(x-52,36,22)]})}
 for(const p of P){const L=[0];for(let i=1;i<p.pts.length;i++)L.push(L[i-1]+p.pts[i].distanceTo(p.pts[i-1]));p.L=L;p.len=L[L.length-1]}return P}
function homeAt(p,f,out){f=((f%1)+1)%1;const d=f*p.len;let i=1;while(i<p.L.length-1&&p.L[i]<d)i++;const a=p.L[i-1],b=p.L[i];return out.lerpVectors(p.pts[i-1],p.pts[i],(d-a)/((b-a)||1))}
// a quiet, flat spot in lowland England, clear of stations and towns (the flattest of a grid of candidates)
function homeSpot(){let best=null;
 for(let lon=-2.5;lon<=1.5;lon+=.25)for(let lat=51.7;lat<=53.3;lat+=.2){const[x,z]=P(lon,lat);let clr=1e9;
  for(const s of SITES)clr=Math.min(clr,Math.hypot(s.x-x,s.z-z)-(s.t==='sol'||s.t==='on'?2.6:2.2));
  for(const n of nodeList)clr=Math.min(clr,Math.hypot(n.x-x,n.z-z)-1);
  for(const l of lines){if(!l.a||!l.b)continue;const ax=l.b.x-l.a.x,az=l.b.z-l.a.z,u=clamp(((x-l.a.x)*ax+(z-l.a.z)*az)/(ax*ax+az*az||1),0,1);clr=Math.min(clr,Math.hypot(l.a.x+ax*u-x,l.a.z+az*u-z)-1)}
  for(const c of CITIES){const[cx,cz]=P(c[1],c[2]);clr=Math.min(clr,Math.hypot(cx-x,cz-z)-(1.4+Math.sqrt(c[3])*.9))}
  if(clr<.75)continue;const h=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)h.push(groundY(x+a*.8,z+b*.8));
  if(Math.min(...h)<.02)continue;const rough=Math.max(...h)-Math.min(...h),sc=Math.min(clr,3)*.1-rough;
  if(!best||sc>best.sc)best={lon,lat,x,z,y:h.filter((_,k)=>[6,7,8,11,12,13,16,17,18].includes(k)).reduce((a,v)=>a+v,0)/9,sc}}
 return best||{lon:-1,lat:52.36,x:P(-1,52.36)[0],z:P(-1,52.36)[1],y:groundY(...P(-1,52.36)),sc:0}}
// level the ground under the neighbourhood, blending into the land around it
function homeLevel(b){if(!TERG)return;const Q=TERG.attributes.position,R0=1.45,R1=2.2,ci=(b.x-HM.x0)/HST,cj=(b.z-HM.z0)/HST,m=Math.ceil(R1/HST)+1;
 for(let j=Math.floor(cj-m);j<=cj+m;j++)for(let i=Math.floor(ci-m);i<=ci+m;i++){if(i<0||j<0||i>=HW||j>=HH)continue;const k=j*HW+i;if(HB[k]<96)continue;
  const d=Math.hypot(HM.x0+i*HST-b.x,HM.z0+j*HST-b.z);if(d>=R1)continue;const e=clamp((d-R0)/(R1-R0),0,1);HY[k]+=(b.y-HY[k])*(1-e*e*(3-2*e));Q.setY(k,HY[k])}
 Q.needsUpdate=true}
function buildHome(){const b=homeSpot();homeLevel(b);Object.assign(HOME,{lon:b.lon,lat:b.lat,x:b.x,z:b.z,y:b.y+.012});
 const g=new THREE.Group();g.position.set(HOME.x,HOME.y,HOME.z);g.scale.setScalar(HOME.sc);scene.add(g);HOME.g=g;HOME.paths=homePaths();
 const n=HOME.paths.reduce((a,p)=>a+p.n,0),dm=new THREE.MeshBasicMaterial({color:0xffd24a,toneMapped:false}),dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.0075,8,6),dm,n);
 dots.frustumCulled=false;dots.visible=false;g.add(dots);HOME.dots=dots;
 // simple stand-in until the Blender model is unpacked: a lawn, a road and a terrace
 const S=[['lawn',new THREE.BoxGeometry(1.5,.01,1).translate(0,-.005,0)],['road',new THREE.BoxGeometry(1.5,.002,.11).translate(0,.001,.12)],
  ['brick',new THREE.BoxGeometry(.826,.15,.15).translate(HOUSE_X[3]*.001,.075,-.115)],['roof',new THREE.BoxGeometry(.83,.03,.16).translate(HOUSE_X[3]*.001,.165,-.115)]];
 homeMesh(S);homeUpgrade();
 HOME.lbl=addLabel('Your street (example)','street',new THREE.Vector3(HOME.x,HOME.y+.35,HOME.z),70,z=>state.labels==='off'?0:z<45?1:0);
 HOME.lbl.el.title='See how power reaches this street';HOME.lbl.el.onclick=()=>tourStart(...TOUR.street)}
function homeMesh(G){const g=HOME.g,mats=HOME.mats||(HOME.mats=homeMats());for(const c of g.children.slice())if(c.isMesh&&c!==HOME.dots){g.remove(c);c.geometry.dispose()}
 for(const[mk,geo]of G){const m=new THREE.Mesh(geo,mats[mk]||SM.clad);m.castShadow=!/^(lawn|lawn2|road|paint|pave|trench|cable|gravel|bank|pond|shore)$/.test(mk);m.receiveShadow=true;g.add(m)}if(CEL.on)celFlag()}
/* things in the kitchen that use electricity, besides the kettle, compared with it (kept apart from the journey so "Inside your home" can use them too).
   at: where each is, in the model's units (as in tools/blender/street.py). A kettle is 3,000 watts, and a boil about two minutes: 0.1 kWh.
   Figures: Household Electricity Survey 2010-11 (Intertek report R66141 for DEFRA, DECC and the Energy Saving Trust): a fridge-freezer averages 427 kWh a year,
   half of washes use under 0.5 kWh, an LCD television averages 199 kWh a year. The phone is our own estimate: a 19 Wh battery, and losses on the way in */
const APPL={
 fridge:{n:'Fridge-freezer',s:'Fridge',at:[HOUSE_X[3]-41.5,77,40],ic:'<path d="M7 2h10v20H7zM7 9h10M10 5v2M10 12v4"/>',t:'It never stops, but it sips: about <b>50 watts</b> on average. A boiling kettle pulls 60 times that, though only for a couple of minutes.'},
 wash:{n:'Washing machine',s:'Washer',at:[HOUSE_X[3]+3,79,11],ic:'<path d="M4 2h16v20H4zM4 7h16M7 4.5h3"/><circle cx="12" cy="14.5" r="4.5"/>',t:'A typical wash uses about as much electricity as boiling the kettle <b>five times</b>.'},
 tv:{n:'TV',s:'TV',at:[HOUSE_X[3]+31,99,54],ic:'<path d="M2 4h20v13H2zM8 21h8M12 17v4"/>',t:'A typical flat-screen TV uses about as much in a <b>day</b> as boiling the kettle five times.'},
 phone:{n:'Phone charger',s:'Phone',at:[HOUSE_X[3]-20,97,31],ic:'<path d="M7 2h10v20H7zM11 19h2M13 6l-3 5h4l-3 5"/>',t:'Hardly anything. One boil of the kettle would charge a phone about <b>four times</b> (our estimate).'}};
const APPL_SRC='One boil is two minutes (three or four mugs). Figures: a government survey of homes in England, 2010–11.';
async function homeUpgrade(){if(typeof STREET_GZ==='undefined')return;HOME.state='loading';
 try{const raw=Uint8Array.from(atob(STREET_GZ),c=>c.charCodeAt(0)),{G}=await lmGet(null,raw);homeMesh(G.street);homeKitchen(G);HOME.state='detailed'}
 catch(e){HOME.state='simple';HOME.err=String(e.message||e)}}
// the kitchen behind the middle house's front. The front is hinged at its left edge, and swings open for the journey (HOME.open, 0 to 1)
function homeKitchen(G){const mk=(L,x)=>{const g=new THREE.Group();for(const[k,geo]of L)g.add(new THREE.Mesh(geo,HOME.mats[k]||SM.clad));g.position.x=x;HOME.g.add(g);return g};
 HOME.kit=mk(G.kitchen,0);HOME.front=mk(G.front,(HOUSE_X[3]-59)*.001);HOME.front.position.z=-.04;for(const c of HOME.front.children)c.geometry.translate(0,0,.04);HOME.kit.visible=false;
 // the kettle stands on its base, and turns about its foot when it wobbles
 HOME.ket=mk(G.kettle,0);HOME.ket.position.set((HOUSE_X[3]+12)*.001,.0272,-.089);HOME.kit.add(HOME.ket)}
function homeOpen(dt){const to=typeof TOUR!=='undefined'&&tKit()?1:0;if(!HOME.front)return;HOME.open=wxReduce?to:clamp((HOME.open||0)+Math.sign(to-(HOME.open||0))*dt*1.1,0,1);if(!to&&HOME.open<.02)HOME.open=0;
 const e=HOME.open*HOME.open*(3-2*HOME.open);HOME.front.rotation.y=-e*2;HOME.kit.visible=HOME.open>0}
// dots move while the camera is close; solar dots only while the sun is up
const _hv=new THREE.Vector3(),_hm=new THREE.Matrix4();
function homeTick(time,anim){const d=HOME.dots;if(!d)return;homeOpen(Math.min(.05,time-(HOME.t||time)));HOME.t=time;HOME.mats&&(HOME.mats.lamp.emissiveIntensity=SM.win.emissiveIntensity*1.6);
 const near=camera.position.distanceTo(controls.target)<14&&Math.hypot(controls.target.x-HOME.x,controls.target.z-HOME.z)<6;d.visible=near;if(!near)return;
 const sun=typeof sunK==='function'?sunK(VIEW?new Date(VIEW.at):new Date()):1,t=anim?time:0,ds=clamp(camera.position.distanceTo(controls.target)*.7,.28,1);let i=0;
 for(const p of HOME.paths){const on=p.k!=='sun'||sun>.08,sp=p.k==='main'?.06:p.k==='sun'?.35:.45;
  for(let j=0;j<p.n;j++){if(on){homeAt(p,j/p.n+t*sp,_hv);_hm.makeScale(ds,ds,ds).setPosition(_hv)}else _hm.makeScale(0,0,0);d.setMatrixAt(i++,_hm)}}
 d.instanceMatrix.needsUpdate=true}
