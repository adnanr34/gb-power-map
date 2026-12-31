/* ---------- city centres: a round raised plaza per town with miniature landmarks; houses ring the outside ----------
   Every landmark is built in a plaza frame of radius .5 (scaled to the town's size), then all of them are merged per
   material, so the whole set costs a dozen draw calls. Shapes are simplified miniatures, not to scale. */
const LMM={stone:toy(0xe8dcc4,{roughness:.8}),sand:toy(0xc0745a,{roughness:.85}),gran:toy(0xb3b6b6,{roughness:.8}),slate:toy(0x5b6570,{roughness:.6}),
 glass:toy(0x86aecb,{roughness:.18,metalness:.25,envMapIntensity:.7}),dglass:toy(0x3f5870,{roughness:.2,metalness:.3,envMapIntensity:.7}),
 copper:toy(0x6fae98,{roughness:.55}),gold:toy(0xd8b04a,{roughness:.35,metalness:.4}),white:toy(0xf4f2ec,{roughness:.5}),red:toy(0xc9473b,{roughness:.6}),
 blue:toy(0x5c8fc2,{roughness:.5}),steel:toy(0x9aa1a6,{roughness:.45,metalness:.35}),dark:toy(0x3b4148,{roughness:.7}),rust:toy(0x8a4b30,{roughness:.8}),
 yellow:toy(0xe8b830,{roughness:.55}),lead:toy(0x8c939a,{roughness:.5}),brick:toy(0xa45a44,{roughness:.9}),rock:toy(0x8b857b,{roughness:1}),
 water:toy(0x26709b,{roughness:.3,envMapIntensity:.3}),lawn:toy(0x9dbb69,{roughness:.95}),path:toy(0xd8cfbd,{roughness:.95}),side:toy(0x80956a,{roughness:1,envMapIntensity:.03}),conc:toy(0x9a958b,{roughness:.95}),
 tree:toy(0x5f9a4a,{roughness:.9}),tree2:toy(0x7aa84c,{roughness:.9}),trunk:toy(0x6b4a33,{roughness:.9})};
const LM={y0:0,bins:{},F:new THREE.Matrix4(),L:new THREE.Matrix4(),s:1,S:new THREE.Matrix4()};
// add a geometry (already shaped) in the current landmark frame
function lmA(mk,geo,x=0,y=0,z=0,ry=0){const g=(geo.index?geo.toNonIndexed():geo.clone());if(ry)g.rotateY(ry);g.translate(x,y,z);g.applyMatrix4(LM.L);g.applyMatrix4(LM.F);(LM.bins[mk]||(LM.bins[mk]=[])).push(g)}
// landmarks stand on the lawn (y0 = .03 in the plaza frame); the plinth and plaza furniture use y0 = 0
const lmAt=(x,z,ry=0)=>LM.L.makeRotationY(ry).multiply(LM.S.makeScale(LM.s,LM.s,LM.s)).setPosition(x,LM.y0,z);
// primitives, standing on y=0
// blocks bigger than a window get chamfered edges, so they catch the light like real masonry instead of reading as plain boxes
// thin boxes (thousands of window panes and sills) are stretched copies of one box, which is much quicker than making each afresh
const LBOX=new THREE.BoxGeometry(2,2,2).toNonIndexed();
const lB=(w,h,d)=>{const m=Math.min(w,h,d);if(m<.014){const g=new THREE.BufferGeometry(),A=LBOX.attributes,p=new Float32Array(A.position.array);for(let i=0;i<p.length;i+=3){p[i]*=w/2;p[i+1]*=h/2;p[i+2]*=d/2}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',A.normal.clone());g.setAttribute('uv',A.uv.clone());return g.translate(0,h/2,0)}
  const c=Math.min(.0045,m*.14),x=w/2-c,z=d/2-c,sh=new THREE.Shape([new THREE.Vector2(-x,-z),new THREE.Vector2(x,-z),new THREE.Vector2(x,z),new THREE.Vector2(-x,z)]);
  return new THREE.ExtrudeGeometry(sh,{depth:h-2*c,bevelEnabled:true,bevelThickness:c,bevelSize:c,bevelSegments:1,curveSegments:1}).rotateX(-Math.PI/2).translate(0,c,0)},
 lC=(r1,r2,h,n=20)=>new THREE.CylinderGeometry(r1,r2,h,n).translate(0,h/2,0);
const lPyr=(w,h)=>new THREE.ConeGeometry(w*.7071,h,4).rotateY(Math.PI/4).translate(0,h/2,0),lCone=(r,h,n=12)=>new THREE.ConeGeometry(r,h,n).translate(0,h/2,0);
const lDome=(r,n=16)=>new THREE.SphereGeometry(r,n,8,0,Math.PI*2,0,Math.PI/2);
const lGable=(w,d,h)=>new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,h)]),{depth:Math.max(d-.003,.001),bevelEnabled:true,bevelThickness:.0015,bevelSize:.0022,bevelSegments:1}).translate(0,0,-d/2+.0015);
const lLathe=(pts,n=20)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),n);
function lSeg(mk,a,b,t){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),g=new THREE.BoxGeometry(t,L,t);
 g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L))));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);lmA(mk,g)}
const crenel=(mk,w,d,y,t=.012)=>{const n=Math.max(2,Math.round(w/(t*2.2))),m=Math.max(2,Math.round(d/(t*2.2)));for(let i=0;i<n;i++)for(const s of[-1,1])lmA(mk,lB(t,t,t),-w/2+(i+.5)*w/n,y,s*(d/2-t/2));for(let i=0;i<m;i++)for(const s of[-1,1])lmA(mk,lB(t,t,t),s*(w/2-t/2),y,-d/2+(i+.5)*d/m)};

// ---- landmark kit (each takes plaza-frame position and a turn) ----
const K={
 tree(x,z,s=1){lmAt(x,z);const lf=rnd()<.5?'tree':'tree2';lmA('trunk',lC(.004*s,.005*s,.02*s,5));if(LM.city){LM.L.multiply(LM.S.makeScale(s,s,s));lmPut('treeBig',{LEAF:lf});lmAt(x,z)}lmA(lf,new THREE.SphereGeometry(.022*s,7,5).scale(1,1.15,1),0,.035*s,0)},
 trees(pts,s){for(const[x,z]of pts)if(!LM.rich||Math.hypot(x,z)<.39)K.tree(x,z,s)},
 river(pts,w){const s0=LM.s;LM.s=1;pts=pts.map(([x,z])=>{const d=Math.hypot(x,z),m=.47-w/2;return d>m?[x*m/d,z*m/d]:[x,z]});for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b);lmAt((a+c)/2,(b+d)/2,Math.atan2(c-a,d-b));lmA('water',lB(w,.004,L),0,.001,0)}
  // round joints where the river bends, so the segments meet without a notch
  for(let i=1;i<pts.length-1;i++){lmAt(pts[i][0],pts[i][1]);lmA('water',lC(w/2,w/2,.004,16),0,.001,0)}LM.s=s0},
 clockTower(x,z,r,h=.42,mat='stone'){lmAt(x,z,r);const w=.06;lmA(mat,lB(w,h,w));lmA(mat,lB(w*1.25,.075,w*1.25),0,h,0);
  for(const a of[0,1,2,3])lmA('white',new THREE.CircleGeometry(w*.42,14).translate(0,0,w*.63).rotateY(a*Math.PI/2),0,h+.037,0);
  lmA(mat,lB(w*1.05,.05,w*1.05),0,h+.075,0);lmA('slate',lPyr(w*1.15,.13),0,h+.125,0);lmA('gold',lC(.003,.003,.03,4),0,h+.25,0)},
 gothicHall(x,z,r,len=.3,d=.09,h=.08,mat='stone'){lmAt(x,z,r);lmA(mat,lB(len,h,d));lmA('slate',lGable(d,len,.04).rotateY(Math.PI/2),0,h,0);
  const n=Math.round(len/.03);for(let i=0;i<=n;i++)for(const s of[-1,1])lmA(mat,lC(.004,.004,.035,5),-len/2+i*len/n,h-.01,s*d/2)},
 victoria(x,z,r,mat='stone'){lmAt(x,z,r);lmA(mat,lB(.085,.3,.085));crenel(mat,.085,.085,.3);for(const a of[[-1,-1],[1,-1],[-1,1],[1,1]])lmA(mat,lC(.007,.007,.34,6),a[0]*.04,0,a[1]*.04)},
 church(x,z,r,kind='spire',len=.2,mat='stone'){lmAt(x,z,r);const d=.07,h=.07;lmA(mat,lB(len,h,d));lmA('slate',lGable(d,len,.045).rotateY(Math.PI/2),0,h,0);
  lmA(mat,lB(d*.9,h*.9,len*.45),len*.08,0,0);lmA('slate',lGable(d*.9,len*.45,.04),len*.08,h*.9,0);
  if(kind==='spire'){lmA(mat,lB(.06,.16,.06),len*.08,0,0);lmA('slate',lPyr(.06,.2),len*.08,.16,0)}
  if(kind==='tall'){lmA(mat,lB(.06,.2,.06),-len/2,0,0);lmA(mat,lPyr(.06,.33),-len/2,.2,0)}
  if(kind==='central'){lmA(mat,lB(.075,.2,.075),len*.08,0,0);crenel(mat,.075,.075,.2);for(const a of[[-1,-1],[1,-1],[-1,1],[1,1]])lmA(mat,lC(.005,.005,.24,6),len*.08+a[0]*.035,0,a[1]*.035)}
  if(kind==='twin'||kind==='central'){for(const s of[-1,1]){lmA(mat,lB(.045,.15,.045),-len/2,0,s*.03);crenel(mat,.045,.045,.15,.008)}}
  if(kind==='norman')for(const s of[-1,1]){lmA(mat,lB(.06,.14,.06),len*.08,0,s*.13*len/.2*.6);crenel(mat,.06,.06,.14,.01)}},
 dome(x,z,r,rd=.08,mat='stone',dm='lead',portico=true){lmAt(x,z,r);if(portico){lmA(mat,lB(.26,.08,.16));lmA('slate',lGable(.16,.26,.03).rotateY(Math.PI/2),0,.08,0)}
  const y=portico?.08:0;lmA(mat,lC(rd*1.05,rd*1.05,.07,20),0,y,0);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;lmA('white',lC(.004,.004,.07,4),Math.cos(a)*rd*1.1,y,Math.sin(a)*rd*1.1)}
  lmA(mat,lC(rd*.92,rd*.92,.03,20),0,y+.07,0);lmA(dm,lDome(rd*.9,18),0,y+.1,0);lmA(mat,lC(.012,.012,.04,8),0,y+.1+rd*.88,0);lmA('gold',lCone(.012,.03,8),0,y+.14+rd*.88,0)},
 shard(x,z,r,h=.55){lmAt(x,z,r);lmA('glass',new THREE.ConeGeometry(.07,h,4).rotateY(Math.PI/4+.2).translate(0,h/2,0));lmA('glass',new THREE.ConeGeometry(.02,.08,4).rotateY(.6).translate(.006,h-.01,0))},
 gherkin(x,z,r,h=.3){lmAt(x,z,r);const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([.045*Math.sin(Math.PI*(.18+.82*t))*(1-.25*t)+.002,t*h])}P.push([0,h]);lmA('dglass',lLathe(P,18))},
 wheel(x,z,r,R=.13){lmAt(x,z,r);const hy=R+.03;lmA('white',new THREE.TorusGeometry(R,.005,5,40),0,hy,0);lmA('white',new THREE.TorusGeometry(R*.96,.003,4,40),0,hy,0);
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;lSeg('steel',[0,hy,0],[Math.cos(a)*R,hy+Math.sin(a)*R,0],.002);lmA('glass',new THREE.SphereGeometry(.009,6,4).scale(1.4,1,1),Math.cos(a)*R,hy+Math.sin(a)*R,0)}
  for(const s of[-1,1])lSeg('white',[s*.06,0,-.05],[0,hy,0],.008);lmA('white',lC(.012,.012,.02,8).rotateX(Math.PI/2),0,hy,-.01)},
 towerBridge(x,z,r,len=.36){lmAt(x,z,r);for(const s of[-1,1]){const tz=s*len*.22;lmA('stone',lB(.06,.17,.05),0,0,tz);lmA('slate',lPyr(.045,.05),0,.17,tz);
   for(const a of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA('stone',lC(.007,.007,.19,6),a[0]*.028,0,tz+a[1]*.023);lmA('slate',lCone(.009,.025,6),a[0]*.028,.19,tz+a[1]*.023)}
   lSeg('blue',[0,.11,tz+s*.025],[0,.04,s*len/2],.008)}
  for(const s of[-1,1])lmA('blue',lB(.012,.014,len*.44-.05),s*.018,.15,0);lmA('dark',lB(.05,.01,len),0,.04,0)},
 castle(x,z,r,s=1,mat='gran',rock=0){lmAt(x,z,r);let y=0;if(rock){y=rock;lmA('rock',lLathe([[.17*s,0],[.165*s,rock*.4],[.14*s,rock*.8],[.12*s,rock],[0,rock]],9))}
  const W=.2*s,D=.15*s;for(const[a,b,L,o]of[[0,-1,W,0],[0,1,W,0],[-1,0,D,1],[1,0,D,1]]){lmA(mat,lB(o?.014:L,.05,o?L:.014),a*W/2,y,b*D/2);crenel(mat,o?.016:L,o?L:.016,y+.05,.01)}
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA(mat,lC(.02*s,.022*s,.08,10),a*W/2,y,b*D/2);lmA('slate',lCone(.024*s,.04,10),a*W/2,y+.08,b*D/2)}
  lmA(mat,lB(.08*s,.12,.07*s),-.02*s,y,-.01*s);crenel(mat,.08*s,.07*s,y+.12,.01);lmA('red',lB(.002,.03,.018),-.02*s,y+.14,0)},
 keep(x,z,r,mat='stone'){lmAt(x,z,r);lmA('lawn',lLathe([[.13,0],[.1,.04],[.08,.05],[0,.05]],12));lmA(mat,lB(.11,.11,.11),0,.05,0);crenel(mat,.11,.11,.16,.012);for(let i=0;i<3;i++)lmA('dark',lB(.015,.025,.002),-.03+i*.03,.1,.056)},
 liver(x,z,r){lmAt(x,z,r);lmA('stone',lB(.22,.12,.11));for(let i=0;i<5;i++)lmA('dark',lB(.21,.006,.112),0,.025+i*.02,0);
  for(const s of[-1,1]){const tx=s*.075;lmA('stone',lB(.05,.08,.05),tx,.12,0);lmA('white',new THREE.CircleGeometry(.015,12),tx,.16,.026);lmA('stone',lC(.02,.022,.035,10),tx,.2,0);lmA('copper',lDome(.022,10),tx,.235,0);lmA('copper',new THREE.SphereGeometry(.008,6,4),tx,.262,0)}},
 archBridge(x,z,r,len=.34,col='copper'){lmAt(x,z,r);lmA('dark',lB(.05,.008,len),0,.05,0);for(const s of[-1,1]){lmA('stone',lB(.06,.1,.04),0,0,s*len*.46);lmA('stone',lB(.05,.03,.035),0,.1,s*len*.46)}
  for(const sx of[-1,1]){const a=new THREE.TorusGeometry(len*.42,.007,5,24,Math.PI).rotateY(Math.PI/2);lmA(col,a,sx*.022,.02,0);for(let i=1;i<8;i++){const t=i/8,zz=(t-.5)*len*.84,yy=.02+Math.sqrt(Math.max(0,(len*.42)**2-zz*zz));if(yy>.06)lSeg('steel',[sx*.022,yy,zz],[sx*.022,.055,zz],.002)}}},
 angel(x,z,r){lmAt(x,z,r);lmA('lawn',lLathe([[.06,0],[.03,.025],[0,.03]],10));lmA('rust',lB(.018,.11,.012),0,.03,0);lmA('rust',new THREE.SphereGeometry(.01,6,5),0,.15,0);lmA('rust',lB(.2,.022,.008).rotateZ(0),0,.1,0)},
 transporter(x,z,r,len=.32,h=.22){lmAt(x,z,r);for(const s of[-1,1]){const tz=s*len/2;for(const sx of[-1,1]){lSeg('blue',[sx*.04,0,tz+s*.02],[sx*.015,h,tz],.008);lSeg('blue',[sx*.04,0,tz-s*.025],[sx*.015,h,tz],.008)}}
  lmA('blue',lB(.04,.025,len+.06),0,h,0);lSeg('steel',[0,h,0],[0,.06,0],.002);lmA('red',lB(.05,.012,.05),0,.05,0)},
 slim(x,z,r,h=.34,w=.05,mat='glass',cant=false){lmAt(x,z,r);lmA(mat,lB(w,h,w*.7));for(let y=.04;y<h;y+=.04)lmA('white',lB(w*1.01,.003,w*.71),0,y,0);if(cant)lmA(mat,lB(w*1.4,.03,w*.95),w*.18,h*.62,0)},
 libraryB(x,z,r){lmAt(x,z,r);lmA('dark',lB(.16,.05,.13));lmA('gold',lB(.14,.06,.11),0,.05,0);lmA('glass',lB(.12,.05,.1),0,.11,0);lmA('gold',lC(.035,.035,.04,14),.02,.16,0)},
 blob(x,z,r){lmAt(x,z,r);lmA('blue',new THREE.SphereGeometry(.09,16,10).scale(1.4,.55,1).translate(0,.04,0));for(let i=0;i<10;i++){const a=i*.9;lmA('white',new THREE.CircleGeometry(.008,8),Math.cos(a)*.11,.045+(i%3)*.012,Math.sin(a)*.08,-a+Math.PI/2)}},
 armadillo(x,z,r){lmAt(x,z,r);for(let i=0;i<4;i++){const R=.08-i*.012,L=.07-i*.008;lmA('steel',new THREE.CylinderGeometry(R,R,L,16,1,true,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2),0,0,-.09+i*.055)}},
 crane(x,z,r,h=.2,col='dark',len=.24){lmAt(x,z,r);lmA(col,lB(.025,h,.025));lmA(col,lB(len,.02,.025),len*.25,h,0);lmA(col,lB(.04,.03,.03),-len*.22,h-.03,0);lSeg('steel',[len*.6,h,0],[len*.6,h*.45,0],.002)},
 gantry(x,z,r,h=.2,col='yellow'){lmAt(x,z,r);for(const s of[-1,1])lmA(col,lB(.022,h,.03),s*.08,0,0);lmA(col,lB(.22,.03,.035),0,h,0);lmA('white',lB(.07,.01,.036),0,h+.008,0)},
 needle(x,z,r,h=.5){lmAt(x,z,r);lmA('steel',new THREE.CylinderGeometry(.002,.012,h,8).translate(0,h/2,0))},
 scott(x,z,r,h=.3){lmAt(x,z,r);const b=.04;for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])lSeg('dark',[a*b,0,c*b],[a*b*.6,h*.3,c*b*.6],.012);lmA('dark',lPyr(.07,h*.75),0,h*.25,0);lmA('white',lC(.008,.01,.03,6),0,0,0)},
 stadium(x,z,r,R=.13){lmAt(x,z,r);lmA('white',new THREE.CylinderGeometry(R,R*.95,.06,28,1,true).translate(0,.03,0));lmA('lawn',new THREE.CircleGeometry(R*.75,24).rotateX(-Math.PI/2),0,.032,0);
  lmA('white',new THREE.RingGeometry(R*.75,R,28).rotateX(-Math.PI/2).rotateY(0),0,.045,0);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;lmA('white',lC(.004,.004,.13,5),Math.cos(a)*R*1.05,0,Math.sin(a)*R*1.05)}},
 lighthouse(x,z,r,h=.2){lmAt(x,z,r);const n=6;for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n;lmA(i%2?'white':'red',new THREE.CylinderGeometry(.03-.012*t2,.03-.012*t,h/n,12).translate(0,h*(t+.5/n),0))}
  lmA('glass',lC(.016,.016,.025,10),0,h,0);lmA('red',lCone(.02,.025,10),0,h+.025,0)},
 pavilion(x,z,r){lmAt(x,z,r);lmA('white',lB(.24,.05,.08));for(const[ox,s]of[[0,1.4],[-.08,1],[.08,1],[-.11,.7],[.11,.7]]){lmA('white',lC(.018*s,.018*s,.02,10),ox,.05,0);lmA('white',new THREE.SphereGeometry(.022*s,10,6).scale(1,1.15,1),ox,.08+.01*s,0);lmA('white',lCone(.006*s,.025*s,6),ox,.1+.02*s,0)}},
 i360(x,z,r,h=.42){lmAt(x,z,r);lmA('white',lC(.008,.009,h,10));lmA('glass',lC(.035,.035,.018,18),0,h*.35,0)},
 pier(x,z,r,len=.3){lmAt(x,z,r);lmA('white',lB(.035,.008,len),0,.03,len/2);for(let i=0;i<6;i++)lmA('dark',lB(.004,.03,.004),0,0,i*len/6);lmA('white',lB(.06,.03,.05),0,.038,len);lmA('white',lDome(.02,10),0,.068,len)},
 ship(x,z,r,len=.22,kind='liner'){lmAt(x,z,r);const s=new THREE.Shape([new THREE.Vector2(-len/2,-.03),new THREE.Vector2(len*.35,-.03),new THREE.Vector2(len/2,0),new THREE.Vector2(len*.35,.03),new THREE.Vector2(-len/2,.03)]);
  lmA('dark',new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false}).rotateX(-Math.PI/2),0,.03,0);
  if(kind==='liner'){lmA('white',lB(len*.65,.04,.05),-len*.05,.065,0);lmA('white',lB(len*.45,.03,.04),-len*.08,.105,0);lmA('red',lC(.012,.012,.04,8),-len*.12,.135,0)}
  else{for(const ox of[-.25,0,.25])lmA('rust',lC(.003,.003,.16,4),ox*len,.065,0);lmA('white',lB(len*.2,.02,.04),-len*.3,.065,0)}},
 kiln(x,z,r,s=1){lmAt(x,z,r);lmA('brick',lLathe([[.035*s,0],[.04*s,.04*s],[.033*s,.09*s],[.014*s,.13*s],[.016*s,.16*s],[0,.16*s]],12))},
 kingsChapel(x,z,r){lmAt(x,z,r);lmA('stone',lB(.26,.12,.07));for(let i=0;i<=8;i++)for(const s of[-1,1])lmA('stone',lC(.004,.004,.14,5),-.13+i*.0325,0,s*.036);
  for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA('stone',lC(.01,.01,.17,8),a*.13,0,c*.036);lmA('stone',lCone(.011,.04,8),a*.13,.17,c*.036)};lmA('slate',lB(.255,.008,.065),0,.12,0)},
 rocket(x,z,r){lmAt(x,z,r);lmA('glass',lC(.04,.04,.14,16));lmA('white',lC(.014,.014,.22,10),0,0,0);lmA('white',lCone(.014,.05,10),0,.22,0);lmA('dark',lB(.2,.05,.12),.13,0,0)},
 deep(x,z,r){lmAt(x,z,r);lmA('steel',new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.12,0),new THREE.Vector2(.14,0),new THREE.Vector2(-.08,.14)]),{depth:.09,bevelEnabled:false}).translate(0,0,-.045));lmA('dglass',lB(.03,.12,.092),-.1,0,0)},
 suspension(x,z,r,len=.44,h=.2,col='conc'){lmAt(x,z,r);lmA('dark',lB(.04,.008,len),0,.05,0);
  for(const s of[-1,1]){const tz=s*len*.3;for(const sx of[-1,1])lmA(col,lB(.012,h,.014),sx*.024,0,tz);lmA(col,lB(.06,.012,.014),0,h*.8,tz)}
  for(const sx of[-1,1]){const P=[];for(let i=0;i<=8;i++){const t=i/8,zz=(t-.5)*len*.6;P.push([sx*.024,h-.11*(1-((t-.5)*2)**2)-.002,zz])}
   P.unshift([sx*.024,.055,-len/2]);P.push([sx*.024,.055,len/2]);for(let i=0;i<P.length-1;i++)lSeg('steel',P[i],P[i+1],.003)}},
 titanic(x,z,r){lmAt(x,z,r);for(let i=0;i<4;i++){const a=i*Math.PI/2;const s=new THREE.Shape([new THREE.Vector2(-.04,0),new THREE.Vector2(.04,0),new THREE.Vector2(.07,.15),new THREE.Vector2(-.05,.15)]);
  lmA('steel',new THREE.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false}).translate(0,0,.02),0,0,0,a)}},
 cows(x,z,r){lmAt(x,z,r);for(let i=0;i<3;i++){const ox=(i-1)*.05,oz=(i%2)*.03;lmA('white',lB(.035,.018,.016),ox,.012,oz);lmA('dark',lB(.012,.012,.012),ox+.022,.022,oz);for(const a of[[-1,-1],[1,-1],[-1,1],[1,1]])lmA('dark',lB(.004,.012,.004),ox+a[0]*.013,0,oz+a[1]*.005);lmA('dark',lB(.012,.008,.017),ox-.006,.022,oz)}},
 walls(x,z,r,R=.3){lmAt(x,z,r);const n=14;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;lSeg('gran',[Math.cos(a)*R,.02,Math.sin(a)*R],[Math.cos(b)*R,.02,Math.sin(b)*R],.025);if(i%3===0)lmA('gran',lC(.022,.024,.05,8),Math.cos(a)*R,0,Math.sin(a)*R)}},
 sBridge(x,z,r,len=.3){lmAt(x,z,r);const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([Math.sin(t*Math.PI*2)*.04,.045,(t-.5)*len])}for(let i=0;i<10;i++)lSeg('white',P[i],P[i+1],.018);for(const s of[-1,1])lSeg('white',[0,.04,s*len*.25],[0,.14,s*len*.12],.005)},
 footArch(x,z,r,len=.2){lmAt(x,z,r);lmA('white',new THREE.TorusGeometry(len*.6,.006,5,18,Math.PI*.5).rotateZ(Math.PI*.25).rotateY(Math.PI/2).translate(0,-len*.6*Math.cos(Math.PI*.25)+.04,0))},
 hall(x,z,r,len=.22,mat='stone',clock=true){lmAt(x,z,r);lmA(mat,lB(len,.08,.1));for(let i=0;i<7;i++)lmA('white',lC(.005,.005,.06,6),-len*.4+i*len*.8/6,.005,.054);lmA('slate',lGable(.1,len,.03).rotateY(Math.PI/2),0,.08,0);
  if(clock){lmA(mat,lB(.05,.18,.05),0,0,-.01);lmA('white',new THREE.CircleGeometry(.014,12),0,.15,.016);lmA('lead',lDome(.028,12),0,.18,-.01);lmA('gold',lCone(.005,.03,6),0,.205,-.01)}},
 vda(x,z,r){lmAt(x,z,r);for(let i=0;i<5;i++)lmA('conc',lB(.2-i*.015,.024,.12-i*.008),Math.sin(i*1.3)*.015,i*.024,0,i*.08)},
 market(x,z,r){lmAt(x,z,r);lmA('stone',lB(.14,.05,.09));lmA('red',lGable(.1,.15,.04).rotateY(Math.PI/2),0,.05,0);lmA('stone',lB(.03,.04,.03),0,.08,0);lmA('lead',lPyr(.035,.04),0,.12,0)},
 modern(x,z,r,w=.12,h=.09){lmAt(x,z,r);lmA('dglass',lB(w,h,w*.7));lmA('white',lB(w*1.04,.008,w*.74),0,h,0)},
 bus(x,z,r){lmAt(x,z,r);lmA('conc',lB(.3,.05,.08));for(let i=0;i<10;i++)for(const s of[-1,1])lmA('white',lB(.02,.008,.012),-.135+i*.03,.045,s*.045)}
};
// ---- detail helpers: windows that glow at night, clock faces, pinnacles, buttresses, flags ----
LMM.win=toy(0x34506a,{roughness:.25,metalness:.2,envMapIntensity:.6,emissive:0xffc36b,emissiveIntensity:0});
LMM.lamp=toy(0xfff4d6,{roughness:.4,emissive:0xffd890,emissiveIntensity:0});
LMM.flower=toy(0xd8506a,{roughness:.9});LMM.flower2=toy(0xf0c040,{roughness:.9});
// the four faces of a w×d block: centre offset, turn, and length along the face
const FACES=(w,d)=>[{x:0,z:d/2,r:0,len:w},{x:0,z:-d/2,r:Math.PI,len:w},{x:w/2,z:0,r:Math.PI/2,len:d},{x:-w/2,z:0,r:-Math.PI/2,len:d}];
// rows of windows on a block's faces: 'arch' (gothic lancets), 'rect' or 'band' (a continuous strip of glass)
function wins(w,d,y0,y1,rows,o={}){const{kind='rect',sp=.022,ww=.008,faces=4,ox=0,oz=0}=o,H=(y1-y0)/rows,wh=H*.55;
 for(const f of FACES(w,d).slice(0,faces)){const n=Math.max(1,Math.floor(f.len/sp)),st=f.len/n;
  for(let r=0;r<rows;r++){const y=y0+r*H+H*.22;
   if(kind==='band'){lmA('win',lB(f.len*.94,wh,.003).translate(0,0,.0015),ox+f.x,y,oz+f.z,f.r);continue}
   // a stone string course under each floor of windows, and a sill under each window
   if(kind==='rect'||kind==='arch')lmA('white',lB(f.len*.985,.0016,.0024).translate(0,-H*.22+.0003,.0012),ox+f.x,y,oz+f.z,f.r);
   for(let i=0;i<n;i++){const u=-f.len/2+(i+.5)*st;lmA('win',lB(ww,wh,.003).translate(u,0,.0015),ox+f.x,y,oz+f.z,f.r);
    lmA('white',lB(ww*1.5,.0014,.0042).translate(u,-.0007,.0021),ox+f.x,y,oz+f.z,f.r);
    if(kind==='rect')lmA('white',lB(ww*1.3,.0018,.0034).translate(u,wh,.0017),ox+f.x,y,oz+f.z,f.r);
    if(kind==='arch')lmA('win',new THREE.CircleGeometry(ww/2,5,0,Math.PI).translate(u,wh,.0031),ox+f.x,y,oz+f.z,f.r)}}}}
// clock faces with a gold rim and hands, on four sides at height y, standing out from the centre by dist
function clockF(r,y,dist,ox=0,oz=0){for(let a=0;a<4;a++){const t=a*Math.PI/2;
 lmA('white',new THREE.CircleGeometry(r,16).translate(0,0,dist+.001),ox,y,oz,t);lmA('gold',new THREE.RingGeometry(r,r*1.16,16).translate(0,0,dist+.0012),ox,y,oz,t);
 lmA('dark',lB(.0022,r*.55,.001).rotateZ(-.9).translate(0,0,dist+.002),ox,y,oz,t);lmA('dark',lB(.0016,r*.85,.001).rotateZ(2.5).translate(0,0,dist+.002),ox,y,oz,t)}}
const pin=(mk,x,y,z,h,r=.004)=>{lmA(mk,lC(r,r,h*.7,6),x,y,z);lmA(mk,lCone(r*1.3,h*.3,6),x,y+h*.7,z)};
function pinsRound(mk,w,d,y,h,n){const P=[];for(let i=0;i<=n;i++)for(const s of[-1,1])P.push([-w/2+i*w/n,s*d/2]);for(const[x,z]of P)pin(mk,x,y,z,h)}
function butts(mk,len,d,h,n){for(let i=0;i<=n;i++)for(const s of[-1,1]){const x=-len/2+i*len/n;lmA(mk,lB(.008,h*.85,.014),x,0,s*(d/2+.006));lmA(mk,lB(.008,h*.4,.022),x,0,s*(d/2+.01))}}
const flag=(x,y,z,col='red')=>{lmA('dark',lC(.0015,.0015,.05,4),x,y,z);lmA(col,lB(.022,.013,.002),x+.011,y+.035,z)};
const door=(w,h,z,x=0,y=0,ry=0)=>{lmA('dark',lB(w,h,.003).translate(x,0,z+.0015),0,y,0,ry);lmA('dark',new THREE.CircleGeometry(w/2,6,0,Math.PI).translate(x,h,z+.0031),0,y,0,ry)};
const colonnade=(len,y,z,h,n,mk='white')=>{for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;lmA(mk,lC(.0042,.005,h,10),x,y,z);lmA(mk,lB(.011,.003,.011),x,y,z);lmA(mk,lC(.0058,.0044,.004,10),x,y+h-.004,z)}};

Object.assign(K,{
 clockTower(x,z,r,h=.42,mat='stone'){lmAt(x,z,r);const w=.06;lmA(mat,lB(w,h,w));
  for(const f of FACES(w,w))for(const u of[-.42,0,.42])lmA(mat,lB(.005,h-.03,.004).translate(u*w,0,.002),f.x,.02,f.z,f.r);
  wins(w,w,.04,h-.03,7,{kind:'arch',sp:.028,ww:.007});lmA(mat,lB(w*1.08,.02,w*1.08));
  lmA(mat,lB(w*1.32,.012,w*1.32),0,h,0);lmA(mat,lB(w*1.22,.076,w*1.22),0,h+.012,0);clockF(w*.44,h+.05,w*.62);
  lmA('gold',lB(w*1.3,.006,w*1.3),0,h+.088,0);lmA(mat,lB(w*1.04,.055,w*1.04),0,h+.094,0);
  for(const f of FACES(w*1.04,w*1.04))for(const u of[-.22,.22])lmA('dark',lB(.011,.034,.003).translate(u*w,0,.0015),f.x,h+.104,f.z,f.r);
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])pin(mat,a*w*.58,h+.088,b*w*.58,.075,.005);
  lmA('dark',lPyr(w*1.1,.14),0,h+.149,0);for(const f of FACES(w*.7,w*.7)){lmA('dark',lPyr(.016,.022).translate(0,0,.004),f.x,h+.175,f.z,f.r);lmA('gold',lC(.0012,.0012,.008,4).translate(0,0,.004),f.x,h+.197,f.z,f.r)}
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])lSeg('gold',[a*w*.55,h+.149,b*w*.55],[0,h+.289,0],.0018);for(const yy of[.03,.07])lmA('gold',lB(w*1.1*(1-yy/.14)+.002,.002,w*1.1*(1-yy/.14)+.002),0,h+.149+yy,0);
  lmA('gold',lB(w*1.12,.004,w*1.12),0,h+.149,0);lmA('gold',lC(.0028,.0028,.035,4),0,h+.288,0);lmA('gold',new THREE.SphereGeometry(.005,6,4),0,h+.326,0)},
 gothicHall(x,z,r,len=.3,d=.09,h=.08,mat='stone'){lmAt(x,z,r);lmA(mat,lB(len,h,d));lmA(mat,lB(len*1.02,.012,d*1.04));
  wins(len,d,.014,h-.008,3,{kind:'arch',sp:.016,ww:.006,faces:2});butts(mat,len,d,h,Math.round(len/.03));
  lmA('slate',lGable(d,len,.04).rotateY(Math.PI/2),0,h,0);lmA('gold',lB(len,.004,.004),0,h+.04,0);
  const n=Math.round(len/.03);for(let i=0;i<=n;i++)for(const s of[-1,1])pin(mat,-len/2+i*len/n,h-.01,s*d/2,.04);
  // central lobby spire and a lantern
  lmA(mat,lLathe([[.022,0],[.022,.03],[.016,.05],[.003,.1],[0,.1]],8),len*.05,h,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;pin(mat,len*.05+Math.cos(a)*.022,h+.02,Math.sin(a)*.022,.03,.003)}
  for(const s of[-1,1]){lmA(mat,lB(.04,.04,.03),s*len*.3,h,0);lmA('lead',lPyr(.04,.03),s*len*.3,h+.04,0)}},
 victoria(x,z,r,mat='stone'){lmAt(x,z,r);const w=.085,h=.3;lmA(mat,lB(w,h,w));lmA(mat,lB(w*1.08,.02,w*1.08));
  wins(w,w,.03,h-.02,8,{kind:'arch',sp:.02,ww:.007});door(.022,.03,w/2);
  crenel(mat,w,w,h);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA(mat,lC(.008,.008,h+.03,6),a*w/2,0,b*w/2);lmA('gold',lCone(.01,.03,6),a*w/2,h+.03,b*w/2)}
  lmA('lead',lPyr(w*.6,.03),0,h,0);flag(0,h+.03,0,'red')},
 church(x,z,r,kind='spire',len=.2,mat='stone'){lmAt(x,z,r);const d=.07,h=.07;lmA(mat,lB(len,h,d));lmA(mat,lB(len*1.02,.01,d*1.04));
  wins(len,d,.012,h-.006,2,{kind:'arch',sp:.02,ww:.007,faces:2});butts(mat,len,d,h,Math.round(len/.03));
  lmA('slate',lGable(d,len,.045).rotateY(Math.PI/2),0,h,0);
  // transept with its own lancets, and a rose window on the west front
  const tx=len*.08;lmA(mat,lB(d*.9,h*.9,len*.45),tx,0,0);lmA('slate',lGable(d*.9,len*.45,.04),tx,h*.9,0);wins(d*.9,len*.45,.012,h*.8,2,{kind:'arch',sp:.025,ww:.007,faces:2,ox:tx});
  lmA('win',new THREE.CircleGeometry(.016,12).rotateY(-Math.PI/2).translate(-len/2-.002,h*.62,0));lmA(mat,new THREE.RingGeometry(.016,.02,12).rotateY(-Math.PI/2).translate(-len/2-.0022,h*.62,0));
  door(.016,.025,-len/2,0,0,-Math.PI/2);for(let i=-2;i<=2;i++)pin(mat,-len/2,h+.0,i*d/4.2,.035,.003);
  const tower=(px,pz,tw,th,top)=>{lmA(mat,lB(tw,th,tw),px,0,pz);lmA(mat,lB(tw*1.1,.012,tw*1.1),px,0,pz);wins(tw,tw,th*.45,th-.01,2,{kind:'arch',sp:tw*.48,ww:.008,ox:px,oz:pz});
   for(const f of FACES(tw,tw))for(const u of[-.5,.5])lmA(mat,lB(.006,th*.9,.006).translate(u*tw,0,.002),px+f.x,0,pz+f.z,f.r);
   if(top==='spire'){for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])pin(mat,px+a*tw/2,th,pz+b*tw/2,.04);lmA('slate',lPyr(tw*.92,th*1.2),px,th,pz);for(const f of FACES(tw*.55,tw*.55))lmA('slate',lPyr(.012,.02).translate(0,0,.004),px+f.x,th+.02,pz+f.z,f.r);lmA('gold',lC(.002,.002,.02,4),px,th*2.2,pz)}
   else if(top==='needle'){for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])pin(mat,px+a*tw/2,th,pz+b*tw/2,.05);lmA(mat,new THREE.ConeGeometry(tw*.5,th*1.6,8).translate(0,th*.8,0),px,th,pz);for(let i=1;i<5;i++)lmA(mat,new THREE.TorusGeometry(tw*.5*(1-i/5)+.001,.0015,3,8).rotateX(Math.PI/2),px,th+th*1.6*i/5,pz)}
   else{crenel(mat,tw,tw,th,.009);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])pin(mat,px+a*tw/2,th,pz+b*tw/2,.045,.0045)}};
  if(kind==='spire')tower(tx,0,.06,.16,'spire');
  if(kind==='tall')tower(-len/2+.03,0,.06,.2,'needle');
  if(kind==='central')tower(tx,0,.075,.2,'battle');
  if(kind==='twin'||kind==='central')for(const s of[-1,1])tower(-len/2+.02,s*.03,.045,.15,'battle');
  if(kind==='norman')for(const s of[-1,1])tower(tx,s*.13*len/.2*.6,.06,.14,'battle')},
 dome(x,z,r,rd=.08,mat='stone',dm='lead',portico=true){lmAt(x,z,r);let y=0;
  if(portico){lmA(mat,lB(.26,.08,.16));lmA(mat,lB(.27,.008,.17),0,.04,0);wins(.26,.16,.012,.075,2,{kind:'arch',sp:.024,ww:.008});
   // west front: a two-storey portico with a pediment between two baroque towers
   
   for(let i=0;i<6;i++)for(const yy of[0,.042])lmA('white',lC(.004,.0045,.04,6),-.135,yy,-.04+i*.016);lmA('white',lB(.01,.004,.1),-.135,.04,0);
   lmA(mat,new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.055,0),new THREE.Vector2(.055,0),new THREE.Vector2(0,.022)]),{depth:.012,bevelEnabled:false}).rotateY(Math.PI/2).translate(-.141,.084,0));
   for(const s of[-1,1]){const px=-.12,pz=s*.065;lmA(mat,lB(.04,.13,.04),px,0,pz);wins(.04,.04,.09,.125,1,{kind:'arch',sp:.02,ww:.008,ox:px,oz:pz});lmA(mat,lC(.017,.017,.03,8),px,.13,pz);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;lmA('white',lC(.002,.002,.03,4),px+Math.cos(a)*.019,.13,pz+Math.sin(a)*.019)}lmA(dm,lDome(.016,8),px,.16,pz);lmA('gold',lCone(.005,.02,6),px,.175,pz)}
   y=.08}
  lmA(mat,lC(rd*1.12,rd*1.12,.012,24),0,y,0);lmA(mat,lC(rd*1.02,rd*1.02,.07,24),0,y,0);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;lmA('white',lC(.0035,.0035,.064,5),Math.cos(a)*rd*1.09,y+.006,Math.sin(a)*rd*1.09)}
  lmA(mat,lC(rd*1.12,rd*1.12,.008,24),0,y+.07,0);for(let i=0;i<24;i++){const a=i/24*Math.PI*2;lmA(mat,lB(.003,.007,.003),Math.cos(a)*rd*1.1,y+.078,Math.sin(a)*rd*1.1)}
  lmA(mat,lC(rd*.92,rd*.92,.03,24),0,y+.078,0);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;lmA('win',lB(.006,.016,.002).translate(0,0,rd*.92+.001),0,y+.083,0,a)}
  lmA(dm,lDome(rd*.9,24),0,y+.108,0);for(let i=0;i<12;i++){const a=i/12*Math.PI;lmA('white',new THREE.TorusGeometry(rd*.905,.0014,3,18,Math.PI).rotateY(a),0,y+.108,0)}
  lmA(mat,lC(.012,.014,.04,8),0,y+.108+rd*.86,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;lmA('white',lC(.0018,.0018,.03,4),Math.cos(a)*.014,y+.11+rd*.86,Math.sin(a)*.014)}
  lmA(dm,lDome(.012,8),0,y+.148+rd*.86,0);lmA('gold',new THREE.SphereGeometry(.006,8,6),0,y+.166+rd*.86,0);lmA('gold',lB(.002,.02,.002),0,y+.17+rd*.86,0);lmA('gold',lB(.01,.002,.002),0,y+.182+rd*.86,0)},
 shard(x,z,r,h=.55){lmAt(x,z,r);const t0=Math.PI/4+.2;
  // eight leaning glass shards that stop at different heights, leaving the top split open
  for(let i=0;i<4;i++){const a=t0+i*Math.PI/2,hh=h*(.93+.07*((i*37)%3)/2);lmA('glass',new THREE.ConeGeometry(.072,hh,3,1,false,a-.39,.78).translate(0,hh/2,0))}
  lmA('glass',new THREE.ConeGeometry(.07,h*.9,4).rotateY(t0).translate(0,h*.45,0));
  for(let y=.04;y<h*.85;y+=.035){const k=1-y/h;lmA('white',new THREE.CylinderGeometry(.0712*k*.995+.0012,.0712*k+.0012,.0036,4,1,true).rotateY(t0).translate(0,y,0))}
  for(let i=0;i<4;i++){const a=t0+i*Math.PI/2;lmA('steel',lB(.002,.09,.002),Math.cos(a)*.006,h*.86,Math.sin(a)*.006)}lmA('dglass',lB(.09,.035,.07),.0,0,0)},
 gherkin(x,z,r,h=.3){lmAt(x,z,r);const P=[],rad=t=>.045*Math.sin(Math.PI*(.18+.82*t))*(1-.25*t)+.002;for(let i=0;i<=12;i++){const t=i/12;P.push([rad(t),t*h])}P.push([0,h]);lmA('glass',lLathe(P,20));
  // dark glass spirals winding up the tower, and the black lens at the top
  for(let s=0;s<6;s++)for(let i=0;i<14;i++){const t1=i/14,t2=(i+1)/14,a1=s/6*Math.PI*2+t1*4.4,a2=s/6*Math.PI*2+t2*4.4,r1=rad(t1)+.0012,r2=rad(t2)+.0012;lSeg('dglass',[Math.cos(a1)*r1,t1*h*.93,Math.sin(a1)*r1],[Math.cos(a2)*r2,t2*h*.93,Math.sin(a2)*r2],.006)}
  lmA('dark',new THREE.SphereGeometry(rad(.94)+.001,12,4,0,Math.PI*2,0,Math.PI/2).scale(1,.6,1),0,h*.94,0)},
 wheel(x,z,r,R=.13){lmAt(x,z,r);const hy=R+.03;
  // rim: two rings tied by a zig-zag truss
  for(const s of[-1,1]){lmA('white',new THREE.TorusGeometry(R,.0035,4,48),0,hy,s*.006);lmA('white',new THREE.TorusGeometry(R*.93,.0025,4,48),0,hy,s*.004)}
  for(let i=0;i<48;i++){const a=i/48*Math.PI*2,b=(i+.5)/48*Math.PI*2;lSeg('white',[Math.cos(a)*R,hy+Math.sin(a)*R,(i%2?.006:-.006)],[Math.cos(b)*R*.93,hy+Math.sin(b)*R*.93,0],.0015)}
  // cable spokes to both ends of the hub, and 32 egg-shaped capsules outside the rim
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2,cx=Math.cos(a),cy=Math.sin(a);for(const s of[-1,1])lSeg('steel',[0,hy,s*.014],[cx*R*.93,hy+cy*R*.93,0],.001);
   lmA('glass',new THREE.SphereGeometry(.0075,8,5).scale(1.5,1,1).rotateY(Math.PI/2),cx*(R+.011),hy+cy*(R+.011),0);lmA('white',new THREE.TorusGeometry(.0075,.0012,3,8).rotateY(Math.PI/2),cx*(R+.011),hy+cy*(R+.011),0)}
  lmA('white',lC(.009,.009,.03,10).rotateX(Math.PI/2).translate(0,0,.015),0,hy,0);
  // A-frame legs on one side with back-stay cables, and a boarding platform at the base
  for(const s of[-1,1]){lSeg('white',[s*.065,0,-.075],[0,hy,-.012],.007);lSeg('white',[s*.065,0,-.075],[s*.03,hy*.5,-.045],.004)}lSeg('white',[-.032,hy*.5,-.044],[.032,hy*.5,-.044],.004);
  for(const s of[-1,1])lSeg('steel',[0,hy,-.012],[s*.03,0,-.16],.0012);lmA('white',lB(.08,.012,.04),0,.0,.0);lmA('glass',lB(.06,.012,.02),0,.012,0)},
 towerBridge(x,z,r,len=.36){lmAt(x,z,r);
  for(const s of[-1,1]){const tz=s*len*.22,tw=.06,td=.05;lmA('stone',lB(tw+.012,.03,td+.012),0,0,tz);lmA('stone',lB(tw,.17,td),0,0,tz);wins(tw,td,.06,.16,3,{kind:'arch',sp:.02,ww:.007,ox:0,oz:tz});
   lmA('dark',lB(.03,.035,td+.002),0,.03,tz);lmA('slate',lPyr(.045,.05),0,.17,tz);lmA('gold',lC(.002,.002,.02,4),0,.22,tz);
   for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA('stone',lC(.008,.008,.19,8),a*.03,0,tz+b*.025);lmA('slate',lCone(.0095,.028,8),a*.03,.19,tz+b*.025);lmA('gold',lC(.0012,.0012,.012,3),a*.03,.218,tz+b*.025)}
   // suspension chains to the shore abutments, with hangers down to the deck
   for(const sx of[-1,1]){const P0=[sx*.024,.12,tz+s*.026],P1=[sx*.024,.055,tz+s*len*.18],P2=[sx*.024,.08,s*len/2];lSeg('blue',P0,P1,.006);lSeg('blue',P1,P2,.006);for(let k=1;k<4;k++){const f=k/4,yy=P0[1]+(P1[1]-P0[1])*f,zz=P0[2]+(P1[2]-P0[2])*f;lSeg('steel',[sx*.024,yy,zz],[sx*.024,.048,zz],.0012)}}
   lmA('stone',lB(.04,.08,.03),0,0,s*len/2);lmA('slate',lPyr(.035,.025),0,.08,s*len/2)}
  // upper walkways: blue lattice girders
  for(const sx of[-1,1]){const zz=len*.22-.025;lmA('blue',lB(.008,.004,zz*2),sx*.018,.142,0);lmA('blue',lB(.008,.004,zz*2),sx*.018,.162,0);for(let i=0;i<10;i++){const a=-zz+i*zz*2/10,b=a+zz*2/10;lSeg('blue',[sx*.018,.144,a],[sx*.018,.162,b],.0018)}}
  lmA('dark',lB(.05,.01,len),0,.04,0);for(const sx of[-1,1])lmA('blue',lB(.003,.008,len),sx*.025,.05,0);for(let i=0;i<12;i++)lmA('white',lB(.002,.0015,.012),0,.0505,-len/2+(i+.5)*len/12)},
 castle(x,z,r,s=1,mat='gran',rock=0){lmAt(x,z,r);let y=0;
  if(rock){y=rock;const P=[];for(let i=0;i<=6;i++){const t=i/6;P.push([(.17-.05*t*t)*s*(1+.06*Math.sin(i*2.3)),rock*t])}P.push([0,rock]);lmA('rock',lLathe(P,11));
   for(let i=0;i<7;i++){const a=i*.9,rr=(.14+.03*Math.sin(i))*s;lmA('rock',new THREE.DodecahedronGeometry(.03*s,0).scale(1,.7,1),Math.cos(a)*rr,rock*(.3+.12*(i%3)),Math.sin(a)*rr)}
   for(let i=0;i<5;i++){const a=i*1.3+.5;K.tree(Math.cos(a)*.17*s,Math.sin(a)*.17*s,.8);lmAt(x,z,r)}}
  const W=.2*s,D=.15*s;for(const[a,b,L,o]of[[0,-1,W,0],[0,1,W,0],[-1,0,D,1],[1,0,D,1]]){lmA(mat,lB(o?.014:L,.05,o?L:.014),a*W/2,y,b*D/2);crenel(mat,o?.016:L,o?L:.016,y+.05,.009)}
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const px=a*W/2,pz=b*D/2;lmA(mat,lC(.02*s,.023*s,.085,12),px,y,pz);for(let i=0;i<8;i++){const t=i/8*Math.PI*2;lmA(mat,lB(.008,.01,.008),px+Math.cos(t)*.02*s,y+.085,pz+Math.sin(t)*.02*s)}
   for(let k=0;k<3;k++)lmA('dark',lB(.004,.012,.002).translate(0,0,.0225*s),px,y+.02+k*.022,pz,Math.atan2(a,b))}
  // gatehouse with a dark arch and portcullis, a great hall with a steep roof, and the keep with a flag
  lmA(mat,lB(.05*s,.075,.03),0,y,D/2+.002);door(.018*s,.025,D/2+.017,0,y);crenel(mat,.05*s,.03,y+.075,.008);for(const sx of[-1,1])lmA(mat,lC(.011,.011,.09,8),sx*.027*s,y,D/2+.008);
  lmA(mat,lB(.09*s,.05,.045*s),.05*s,y,.02*s);lmA('slate',lGable(.045*s,.09*s,.035).rotateY(Math.PI/2),.05*s,y+.05,.02*s);wins(.09*s,.045*s,y+.012,y+.045,1,{kind:'arch',sp:.016,ww:.006,faces:2,ox:.05*s,oz:.02*s});
  lmA(mat,lB(.08*s,.12,.07*s),-.04*s,y,-.02*s);wins(.08*s,.07*s,y+.03,y+.115,3,{kind:'arch',sp:.025,ww:.006,ox:-.04*s,oz:-.02*s});crenel(mat,.08*s,.07*s,y+.12,.009);
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])lmA(mat,lC(.008,.008,.14,6),-.04*s+a*.04*s,y,-.02*s+b*.035*s);flag(-.04*s,y+.13,-.02*s,'blue')},
 keep(x,z,r,mat='stone'){lmAt(x,z,r);lmA('lawn',lLathe([[.13,0],[.1,.04],[.08,.05],[0,.05]],14));lmA('path',lB(.02,.002,.08).rotateX(-.45),0,.02,.08);
  lmA(mat,lB(.11,.11,.11),0,.05,0);for(const f of FACES(.11,.11))for(const u of[-.5,-.17,.17,.5])lmA(mat,lB(.008,.11,.005).translate(u*.11,0,.002),f.x,.05,f.z,f.r);
  wins(.11,.11,.075,.155,2,{kind:'arch',sp:.035,ww:.007});crenel(mat,.11,.11,.16,.011);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])lmA(mat,lB(.02,.13,.02),a*.05,.05,b*.05);flag(0,.17,0,'red')},
 liver(x,z,r){lmAt(x,z,r);const w=.22,d=.11,h=.12;lmA('stone',lB(w,h,d));lmA('stone',lB(w*1.02,.015,d*1.02));wins(w,d,.018,h-.01,6,{sp:.014,ww:.006});
  for(const f of FACES(w,d).slice(0,2))for(const u of[-.4,-.2,0,.2,.4])lmA('stone',lB(.006,h,.006).translate(u*w,0,.002),f.x,0,f.z,f.r);door(.02,.03,d/2,0,0);
  lmA('stone',lB(w*.6,.02,d*.7),0,h,0);
  for(const s of[-1,1]){const tx=s*.075;lmA('stone',lB(.05,.08,.05),tx,h,0);wins(.05,.05,h+.005,h+.03,1,{kind:'arch',sp:.016,ww:.007,ox:tx});clockF(.015,h+.052,.026,tx,0);
   lmA('stone',lB(.054,.008,.054),tx,h+.08,0);lmA('stone',lC(.02,.022,.035,12),tx,h+.088,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;lmA('white',lC(.002,.002,.033,4),tx+Math.cos(a)*.023,h+.088,Math.sin(a)*.023)}
   lmA('copper',lDome(.022,12),tx,h+.123,0);lmA('copper',lC(.004,.004,.012,6),tx,h+.143,0);
   // the Liver Birds: a body and spread wings
   lmA('copper',new THREE.SphereGeometry(.006,6,4).scale(1,1.4,1),tx,h+.16,0);for(const sw of[-1,1])lmA('copper',lB(.016,.003,.006).rotateZ(sw*.5),tx+sw*.008,h+.163,0)}},
 hall(x,z,r,len=.22,mat='stone',clock=true){lmAt(x,z,r);const d=.1,h=.08;lmA(mat,lB(len,h,d));lmA(mat,lB(len*1.02,.012,d*1.03));wins(len,d,.014,h-.006,2,{sp:.016,ww:.007});
  lmA(mat,lB(len*.4,.012,.03),0,0,d/2+.012);for(let i=0;i<3;i++)lmA(mat,lB(len*.4,.004,.012-i*.004),0,.012+i*.004,d/2+.022);
  colonnade(len*.36,.016,d/2+.018,.055,6);lmA(mat,lB(len*.4,.008,.022),0,.07,d/2+.012);lmA(mat,new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-len*.2,0),new THREE.Vector2(len*.2,0),new THREE.Vector2(0,.022)]),{depth:.02,bevelEnabled:false}).translate(0,.078,d/2+.002));
  lmA('slate',lGable(d,len,.03).rotateY(Math.PI/2),0,h,0);for(let i=0;i<9;i++)lmA(mat,lB(.006,.008,.004),-len/2+(i+.5)*len/9,h,d/2);
  if(clock){lmA(mat,lB(.05,.18,.05),0,0,-.01);wins(.05,.05,h+.01,.135,2,{kind:'arch',sp:.025,ww:.007,oz:-.01});clockF(.013,.152,.026,0,-.01);
   lmA(mat,lB(.056,.008,.056),0,.17,-.01);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;lmA('white',lC(.002,.002,.022,4),Math.cos(a)*.02,.178,-.01+Math.sin(a)*.02)}lmA(mat,lC(.021,.021,.006,10),0,.2,-.01);
   lmA('lead',lDome(.022,12),0,.206,-.01);lmA('gold',lCone(.005,.03,6),0,.226,-.01)}},
 stadium(x,z,r,R=.13){lmAt(x,z,r);
  // stepped stands round a pitch with markings, a white roof ring hung from four masts
  lmA('lawn',new THREE.CircleGeometry(R*.62,28).rotateX(-Math.PI/2),0,.003,0);lmA('white',new THREE.RingGeometry(R*.3,R*.31,24).rotateX(-Math.PI/2),0,.004,0);lmA('white',lB(.002,.001,R*1.1),0,.003,0);
  for(let i=0;i<4;i++){const r1=R*(.62+i*.1);lmA(i%2?'red':'white',new THREE.CylinderGeometry(r1+.1*R,r1,.012,32,1,true).translate(0,.006+i*.012,0));lmA('dark',new THREE.RingGeometry(r1,r1+.1*R,32).rotateX(-Math.PI/2),0,.012+i*.012,0)}
  lmA('white',new THREE.CylinderGeometry(R,R*.98,.06,32,1,true).translate(0,.03,0));
  lmA('white',new THREE.RingGeometry(R*.8,R*1.02,32).rotateX(-Math.PI/2),0,.064,0);lmA('glass',new THREE.RingGeometry(R*.72,R*.8,32).rotateX(-Math.PI/2),0,.0645,0);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,mx=Math.cos(a)*R*1.08,mz=Math.sin(a)*R*1.08;lmA('white',lC(.004,.005,.15,6),mx,0,mz);for(const dd of[-.5,.5])lSeg('steel',[mx,.15,mz],[Math.cos(a+dd)*R*.9,.064,Math.sin(a+dd)*R*.9],.0012)}},
 lighthouse(x,z,r,h=.2){lmAt(x,z,r);lmA('white',lB(.07,.025,.05),.04,0,0);lmA('slate',lGable(.05,.07,.02).rotateY(Math.PI/2),.04,.025,0);
  const n=6;for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n;lmA(i%2?'white':'red',new THREE.CylinderGeometry(.03-.012*t2,.03-.012*t,h/n,14).translate(0,h*(t+.5/n),0))}
  for(let k=0;k<3;k++)lmA('win',lB(.006,.01,.003).translate(0,0,.026-.004*k),0,.04+k*.05,0,k*1.3);door(.01,.018,.03,0,0);
  lmA('dark',lC(.024,.024,.004,14),0,h,0);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;lmA('dark',lC(.0008,.0008,.012,3),Math.cos(a)*.023,h+.004,Math.sin(a)*.023)}
  lmA('lamp',lC(.014,.014,.022,10),0,h+.004,0);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;lmA('dark',lB(.0015,.022,.0015),Math.cos(a)*.0145,h+.004,Math.sin(a)*.0145)}lmA('red',lDome(.017,10),0,h+.026,0);lmA('dark',lC(.001,.001,.015,3),0,h+.04,0)},
 pavilion(x,z,r){lmAt(x,z,r);const w=.24,d=.08;lmA('white',lB(w,.05,d));lmA('stone',lB(w*1.02,.008,d*1.04));
  for(const f of FACES(w,d).slice(0,2)){const n=11;for(let i=0;i<n;i++){const u=-w/2+(i+.5)*w/n;lmA('win',lB(.008,.022,.003).translate(u,0,.0015),f.x,.012,f.z,f.r);lmA('win',new THREE.CircleGeometry(.004,5,0,Math.PI).translate(u,.022,.0031),f.x,.012,f.z,f.r)}}
  for(const[ox,s]of[[0,1.5],[-.075,1],[.075,1],[-.11,.7],[.11,.7]]){lmA('white',lC(.018*s,.018*s,.022,12),ox,.05,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;lmA('win',lB(.003,.01,.001).translate(0,0,.018*s+.001),ox,.055,0,a)}
   lmA('white',lLathe([[.019*s,0],[.025*s,.012*s],[.022*s,.026*s],[.01*s,.038*s],[.002*s,.05*s],[0,.05*s]],12),ox,.072,0);lmA('gold',lC(.0012,.0012,.012*s,3),ox,.072+.05*s,0)}
  for(const sx of[-1,1])for(const sz of[-1,1]){lmA('white',lC(.004,.004,.08,6),sx*.12,0,sz*.035);lmA('white',lLathe([[.006,0],[.008,.006],[.003,.014],[0,.016]],8),sx*.12,.08,sz*.035)}},
 slim(x,z,r,h=.34,w=.05,mat='glass',cant=false){lmAt(x,z,r);lmA(mat,lB(w,h,w*.7));for(let y=.03;y<h;y+=.03)lmA('white',lB(w*1.01,.0025,w*.71),0,y,0);
  for(const f of FACES(w,w*.7))for(const u of[-.3,0,.3])lmA('white',lB(.0018,h,.002).translate(u*f.len,0,.001),f.x,0,f.z,f.r);
  wins(w,w*.7,.015,h-.01,Math.round(h/.06),{kind:'band'});if(cant){lmA(mat,lB(w*1.4,.03,w*.95),w*.18,h*.62,0);wins(w*1.4,w*.95,h*.62+.005,h*.62+.025,1,{kind:'band',ox:w*.18})}
  lmA('white',lB(w*1.04,.012,w*.74),0,h,0);lmA('steel',lC(.0015,.0015,.05,4),w*.2,h+.012,0)},
 kingsChapel(x,z,r){lmAt(x,z,r);const L=.26,d=.07,h=.12;lmA('stone',lB(L,h,d));lmA('stone',lB(L*1.02,.012,d*1.06));
  for(let i=0;i<=8;i++)for(const s of[-1,1]){const px=-L/2+i*L/8;lmA('stone',lB(.008,h*.95,.012),px,0,s*(d/2+.004));pin('stone',px,h-.01,s*(d/2+.004),.045,.0035)}
  for(let i=0;i<8;i++)for(const s of[-1,1]){const px=-L/2+(i+.5)*L/8;lmA('win',lB(.018,.075,.003).translate(0,0,.0015),px,.025,s*d/2,s>0?0:Math.PI);lmA('win',new THREE.CircleGeometry(.009,6,0,Math.PI).translate(0,.075,.0031),px,.025,s*d/2,s>0?0:Math.PI)}
  for(const sx of[-1,1]){lmA('win',lB(.003,.07,.035).translate(0,0,0),sx*(L/2+.0015),.03,0);lmA('win',new THREE.CircleGeometry(.0175,8,0,Math.PI).rotateY(sx*Math.PI/2).translate(sx*(L/2+.003),.1,0))}
  for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA('stone',lC(.011,.011,.17,8),a*L/2,0,c*d/2);lmA('stone',lCone(.012,.045,8),a*L/2,.17,c*d/2);for(let k=0;k<3;k++)lmA('stone',lC(.0125,.0125,.004,8),a*L/2,.05+k*.04,c*d/2)}
  lmA('slate',lB(L*.99,.008,d*.95),0,h,0);for(let i=0;i<30;i++)lmA('stone',lB(.004,.006,.004),-L/2+(i+.5)*L/30,h,d/2-.002)},
 libraryB(x,z,r){lmAt(x,z,r);lmA('dark',lB(.16,.05,.13));wins(.16,.13,.008,.045,1,{kind:'band'});lmA('gold',lB(.14,.06,.11),0,.05,0);
  // the filigree: rings of gold over the glass
  for(const f of FACES(.14,.11))for(let i=0;i<6;i++)for(let j=0;j<2;j++)lmA('dark',new THREE.TorusGeometry(.007,.0012,3,10).translate(-f.len/2+(i+.5)*f.len/6,.015+j*.03,.0015),f.x,.05,f.z,f.r);
  lmA('glass',lB(.12,.05,.1),0,.11,0);for(const f of FACES(.12,.1))for(let i=0;i<5;i++)lmA('steel',new THREE.TorusGeometry(.008,.0012,3,10).translate(-f.len/2+(i+.5)*f.len/5,.025,.0015),f.x,.11,f.z,f.r);
  lmA('gold',lC(.035,.035,.04,16),.02,.16,0);lmA('dark',lC(.036,.036,.004,16),.02,.2,0);lmA('lawn',lB(.07,.002,.05),-.03,.16,-.02)},
 market(x,z,r){lmAt(x,z,r);lmA('stone',lB(.14,.05,.09));for(const f of FACES(.14,.09).slice(0,2))for(let i=0;i<5;i++)door(.013,.02,.045,-.056+i*.028,0,f.r);
  wins(.14,.09,.03,.048,1,{kind:'arch',sp:.02,ww:.006});lmA('red',lGable(.1,.15,.04).rotateY(Math.PI/2),0,.05,0);lmA('stone',lB(.03,.04,.03),0,.08,0);clockF(.009,.1,.016);lmA('lead',lPyr(.035,.04),0,.12,0);lmA('gold',lC(.0012,.0012,.02,3),0,.16,0)},
 modern(x,z,r,w=.12,h=.09){lmAt(x,z,r);lmA('dglass',lB(w,h,w*.7));wins(w,w*.7,.005,h-.004,Math.max(2,Math.round(h/.025)),{kind:'band'});for(const f of FACES(w,w*.7))for(let i=1;i<6;i++)lmA('white',lB(.002,h,.002).translate(-f.len/2+i*f.len/6,0,.002),f.x,0,f.z,f.r);
  lmA('white',lB(w*1.04,.008,w*.74),0,h,0);lmA('steel',lB(w*.3,.015,w*.2),w*.2,h+.008,0)},
 kiln(x,z,r,s=1){lmAt(x,z,r);lmA('brick',lLathe([[.035*s,0],[.04*s,.04*s],[.033*s,.09*s],[.014*s,.13*s],[.016*s,.16*s],[0,.16*s]],14));
  for(let k=0;k<3;k++)lmA('dark',new THREE.TorusGeometry(.0385*s-.002*k,.0012,3,14).rotateX(Math.PI/2),0,(.02+k*.025)*s,0);door(.012*s,.02*s,.036*s);lmA('dark',lC(.012*s,.012*s,.004,10),0,.16*s,0)},
 scott(x,z,r,h=.3){lmAt(x,z,r);const b=.04;lmA('dark',lB(.1,.015,.1));
  for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]]){lmA('dark',lB(.016,h*.28,.016),a*b,.015,c*b);pin('dark',a*b,.015+h*.28,c*b,.05,.006)}
  for(const f of FACES(b*2,b*2))lmA('dark',new THREE.CircleGeometry(b*.8,8,0,Math.PI).translate(0,.015+h*.2,.0),f.x,0,f.z,f.r);lmA('white',lC(.008,.01,.035,8),0,.015,0);
  // three tiers of arches and pinnacles tapering to the top
  for(let k=0;k<3;k++){const yy=.015+h*(.28+k*.16),ww=b*2*(.8-k*.2);lmA('dark',lB(ww,h*.16,ww),0,yy,0);for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])pin('dark',a*ww/2,yy+h*.16,c*ww/2,.03,.003);for(const f of FACES(ww,ww))lmA('win',lB(ww*.3,h*.1,.002).translate(0,0,.0012),f.x,yy+h*.03,f.z,f.r)}
  lmA('dark',lPyr(b*.8,h*.3),0,.015+h*.76,0);lmA('dark',lC(.0015,.0015,.02,3),0,.015+h*1.06,0)}
});
// plaza furniture: lamp posts round the walk, benches and flower beds by the walk
function plazaKit(){LM.s=1;for(let i=0;i<20;i++){const a=i/20*Math.PI*2;lmAt(Math.cos(a)*.45,Math.sin(a)*.45);lmA('dark',lC(.0018,.0022,.03,5),0,.03,0);lmA('lamp',new THREE.SphereGeometry(.004,6,4),0,.062,0);
  if(i%2){lmAt(Math.cos(a+.08)*.415,Math.sin(a+.08)*.415,-a);lmA('trunk',lB(.016,.003,.006),0,.036,0);lmA('trunk',lB(.016,.006,.0015),0,.039,.003)}}
 for(let i=0;i<10;i++){const a=(i+.5)/10*Math.PI*2;lmAt(Math.cos(a)*.48,Math.sin(a)*.48);lmA(i%2?'flower':'flower2',lC(.008,.008,.004,8),0,.03,0)}}
// Glasgow riverside: the Armadillo (SEC Clyde Auditorium), and the Gallery of Modern Art with the coned Duke of Wellington
LMM.alu=toy(0xb7bec5,{roughness:.26,metalness:.55,envMapIntensity:.95,emissive:0x9fb6d6,emissiveIntensity:0});
LMM.glz=toy(0x8cc6e4,{roughness:.12,metalness:.15,envMapIntensity:1,emissive:0xffc36b,emissiveIntensity:0});LMM.etfe=toy(0xe9eef0,{roughness:.32,metalness:.1,envMapIntensity:.9,emissive:0x5b3dff,emissiveIntensity:0});LMM.bronze=toy(0x48463f,{roughness:.45,metalness:.35});LMM.orange=toy(0xf26a1b,{roughness:.5});
// one Armadillo shell: a pointed hull-like arch run along z, its front edge raked forward at the top like a ship's bow
function hullShell(W,H,L,rake,n=18,fl=1){const pos=[],idx=[],prof=[];
 for(let i=0;i<=n;i++){const xp=-1+2*i/n;prof.push([xp*W/2,H*Math.pow(Math.max(0,1-Math.pow(Math.abs(xp),1.2)),.5)])}
 for(let j=0;j<2;j++)for(const[x,y]of prof){const sc=j?fl:1;pos.push(x*sc,y*sc,j?L/2+rake*y/H:-L/2)}
 for(let i=0;i<n;i++){const a=i,b=i+1,c=n+1+i,d=n+2+i;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return{g,prof}}
// a flat fill of a shell's front opening (glazing), leaning with the rake
function hullFace(prof,H,z,rake,sc){const sh=new THREE.Shape(prof.map(([x,y])=>new THREE.Vector2(x*sc,y*sc)));const g=new THREE.ShapeGeometry(sh),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,z+rake*p.getY(i)/H);g.computeVertexNormals();return g}
Object.assign(K,{
 armadillo(x,z,r){lmAt(x,z,r);const N=6,st=.03,L=.042,WH=i=>{const t=i/(N-1);return[.14-.08*t,.105-.073*Math.pow(t,.9)]};
  for(let i=0;i<N;i++){const[W,H]=WH(i),zc=-.08+i*st,rk=.02;
   const FL=1.09,{g,prof}=hullShell(W,H,L,rk,18,FL);lmA('alu',g,0,0,zc);
   // glazed band under each shell's flared lip, where the next, lower shell steps down: pale glass with thin white frames
   const zg=L/2-.001;lmA('glz',hullFace(prof,H,zg,rk,FL*.985),0,0,zc);
   if(i<N-1){const[W2,H2]=WH(i+1),wr=W2/W*1.02,hr=H2/H*1.02,fz=y=>zc+zg+.0008+rk*y/H;
    for(let k=1;k<prof.length-1;k+=2){const[a,b]=prof[k];lSeg('white',[a*FL*.985,b*FL*.985,fz(b)],[a*wr,b*hr,fz(b)],.0011)}
    for(let k=0;k<prof.length-1;k++){const[a,b]=prof[k],[c,d]=prof[k+1],m=(FL*.985+wr)/2,n=(FL*.985+hr)/2;lSeg('white',[a*m,b*n,fz(b)],[c*m,d*n,fz(d)],.0009)}}
   // dark seam along each shell's leading edge
   for(let k=0;k<prof.length-1;k++){const[a,b]=prof[k],[c,d]=prof[k+1];lSeg('dark',[a*FL,b*FL,zc+L/2+rk*b/H],[c*FL,d*FL,zc+L/2+rk*d/H],.0016)}
   if(i===0)lmA('alu',hullFace(prof,H,0,0,1).rotateY(Math.PI),0,0,zc-L/2)}
  // the glazed entrance front: the lowest shell's opening is a raked glass curtain wall with a grid of mullions and transoms,
  // and a curved glass foyer with a white canopy projects at ground level
  {const[W,H]=WH(N-1),FL=1.09,zc=-.08+(N-1)*st,rk=.02,hw=W/2*FL*.985,top=xp=>H*FL*.985*Math.pow(Math.max(0,1-Math.pow(Math.abs(xp),1.2)),.5),
   fz=y=>zc+L/2-.001+.0009+rk*y/H;
   for(let k=-3;k<=3;k++){const x=k/4*hw,yt=top(k/4);lSeg('white',[x,0,fz(0)],[x,yt,fz(yt)],.0011)}
   for(let k=1;k<=3;k++){const y=H*FL*.985*k/4,xp=Math.pow(1-Math.pow(y/(H*FL*.985),2),1/1.2)*.97;lSeg('white',[-xp*hw,y,fz(y)],[xp*hw,y,fz(y)],.001)}
   // curved glass foyer: glazed walls and roof, white roof edge and mullions, three doors, a paved forecourt
   const zb=fz(0)-.004,R=.046,h=.022;
   lmA('glz',new THREE.CylinderGeometry(R,R,h,24,1,true,-Math.PI/2,Math.PI).translate(0,h/2,0),0,0,zb);
   lmA('glz',new THREE.CircleGeometry(R,24,Math.PI,Math.PI).rotateX(-Math.PI/2).translate(0,h,0),0,0,zb);
   lmA('white',new THREE.TorusGeometry(R,.0018,4,24,Math.PI).rotateX(Math.PI/2).translate(0,h,0),0,0,zb);
   lmA('white',lB(2*R,.0035,.004),0,h-.0018,0);
   for(let k=0;k<=10;k++){const a=-Math.PI/2+k*Math.PI/10;lmA('white',lB(.0016,h,.0016),Math.sin(a)*R*1.01,0,zb+Math.cos(a)*R*1.01)}
   for(let k=1;k<5;k++){const a=-Math.PI/2+k*Math.PI/5;lSeg('white',[0,h+.0005,zb],[Math.sin(a)*R,h+.0005,zb+Math.cos(a)*R],.0011)}
   lmA('white',new THREE.TorusGeometry(R*1.005,.001,3,24,Math.PI).rotateX(Math.PI/2).translate(0,h*.5,0),0,0,zb);
   for(const a of[-.4,0,.4])lmA('dark',lB(.009,.014,.002).translate(0,0,R*1.015),0,0,zb,a);
   lmA('path',lB(.13,.002,.07),0,0,zb+.035)}},
 goma(x,z,r){lmAt(x,z,r);const w=.18,d=.09,h=.07;lmA('stone',lB(w,h,d));lmA('stone',lB(w*1.03,.008,d*1.04),0,h,0);lmA('slate',lB(w*.96,.006,d*.9),0,h+.008,0);
  wins(w,d,.012,h-.008,2,{sp:.018,ww:.007});
  // Corinthian portico on a raised step, entablature and pediment
  lmA('stone',lB(.12,.01,.04),0,0,d/2+.02);colonnade(.11,.01,d/2+.032,.052,8,'stone');
  lmA('stone',lB(.124,.01,.042),0,.062,d/2+.02);lmA('stone',lGable(.124,.042,.022),0,.072,d/2+.02);door(.014,.025,d/2,0,.01);
  // lantern on the roof
  lmA('stone',lC(.014,.014,.022,10),0,h+.01,-.015);lmA('lead',lDome(.015,10),0,h+.032,-.015);lmA('gold',lC(.0015,.0015,.012,4),0,h+.045,-.015)},
 // the Duke of Wellington on horseback, with his traffic cone (drawn larger than life so it reads); rounded forms rather than blocks
 wellington(x,z,r,sc=1.6){lmAt(x,z,r);const S=v=>v*sc;
  const ell=(mk,a,b,c,px,py,pz,rx=0)=>lmA(mk,new THREE.SphereGeometry(1,12,8).scale(S(a),S(b),S(c)).rotateX(rx),S(px),S(py),S(pz));
  // a limb from point p along a tilted axis: rx tips the top towards +z, rz towards -x
  const limb=(mk,r1,r2,h,px,py,pz,rx=0,rz=0)=>{const g=new THREE.CylinderGeometry(S(r1),S(r2),S(h),8).translate(0,S(h)/2,0).rotateX(rx).rotateZ(rz);lmA(mk,g,S(px),S(py),S(pz))};
  // plinth: base, die with a moulding, cornice
  lmA('stone',lB(S(.031),S(.006),S(.041)));lmA('stone',lB(S(.023),S(.026),S(.033)),0,S(.006),0);lmA('stone',lB(S(.025),S(.002),S(.035)),0,S(.008),0);lmA('stone',lB(S(.027),S(.004),S(.038)),0,S(.032),0);
  const y=.036;
  // horse: barrel, chest and rump, neck, head, ears, legs (one foreleg lifted), tail
  ell('bronze',.0043,.0047,.0105,0,y+.0165,0);ell('bronze',.0046,.005,.005,0,y+.017,.0075);ell('bronze',.0049,.0052,.0055,0,y+.017,-.0075);
  limb('bronze',.0021,.0034,.0125,0,y+.018,.0105,.62);ell('bronze',.0021,.0023,.0052,0,y+.0275,.0195,.95);
  for(const s of[-1,1])lmA('bronze',lCone(S(.0008),S(.003),5),S(s*.0011),S(y+.0305),S(.0165));
  for(const s of[-1,1]){limb('bronze',.0011,.0015,.013,s*.0026,y,-.0078);}
  limb('bronze',.0011,.0015,.0125,-.0026,y+.0005,.0075);limb('bronze',.0011,.0015,.009,.0026,y+.0075,.0072,-.75);limb('bronze',.0009,.0011,.006,.0026,y+.006,.0105,.2);
  limb('bronze',.0006,.0018,.011,0,y+.0185,-.0125,-2.5);
  // rider: legs either side, body, shoulders, arm forward to the reins, head
  for(const s of[-1,1])limb('bronze',.0011,.0017,.0105,s*.0046,y+.0105,.0012,-.25,-s*.12);
  limb('bronze',.0027,.0031,.012,0,y+.021,-.0005,-.08);ell('bronze',.0037,.0018,.0024,0,y+.0325,-.0012);
  limb('bronze',.0008,.001,.009,.003,y+.031,0,1.2);ell('bronze',.0024,.0028,.0025,0,y+.0365,-.0008);
  // the cone: orange with a white reflective band, set slightly askew
  lmA('orange',lCone(S(.003),S(.0095),14).rotateZ(.14),0,S(y+.0385),S(-.0008));lmA('white',lC(S(.0024),S(.002),S(.0016),14).rotateZ(.14),S(.0003),S(y+.043),S(-.0008))},
 // the OVO Hydro: a squat drum of pale, translucent panels with a low domed roof, a glazed ground floor and an entrance canopy; glows at night
 hydro(x,z,r,R=.055){lmAt(x,z,r);const n=32,H=.05;
  lmA('glz',lC(R*.96,R*.96,.011,n));lmA('white',lC(R*1.02,R*1.02,.0025,n),0,.011,0);
  const prof=[[R,.0125],[R*1.035,.022],[R*1.045,.033],[R*1.02,.043],[R*.95,H],[R*.78,H+.007],[R*.5,H+.0115],[0,H+.013]];
  lmA('etfe',lLathe(prof,n));
  // panel seams: ribs following the profile, and rings round the drum
  for(let i=0;i<n;i+=2){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<5;k++){const[r1,y1]=prof[k],[r2,y2]=prof[k+1];lSeg('steel',[c*r1*1.004,y1,s*r1*1.004],[c*r2*1.004,y2,s*r2*1.004],.0011)}}
  for(const k of[1,2,3])lmA('steel',new THREE.TorusGeometry(prof[k][0]*1.004,.0009,3,n).rotateX(Math.PI/2),0,prof[k][1],0);
  lmA('steel',new THREE.TorusGeometry(R*.95,.0012,3,n).rotateX(Math.PI/2),0,H,0);
  // entrance canopy on the river side
  lmA('white',lB(.045,.003,.02),0,.011,R+.006);for(const s of[-1,1])lmA('white',lC(.0012,.0012,.011,6),s*.019,0,R+.014);lmA('path',lB(.06,.002,.035),0,0,R+.015)}

});
// weathered sandstone (the Scott Monument's blackened stone) and an open pointed-arch panel for gothic tracery
LMM.soot=toy(0x6e675d,{roughness:.9});
function archPanel(w,h,d,spring=.55){const sh=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(w/2,h),new THREE.Vector2(-w/2,h)]);
 const a=w*.36,e=h*.02,s=h*spring,t=h*.88,hole=new THREE.Path();hole.moveTo(-a,e);hole.lineTo(a,e);hole.lineTo(a,s);hole.quadraticCurveTo(a,s+(t-s)*.75,0,t);hole.quadraticCurveTo(-a,s+(t-s)*.75,-a,s);hole.lineTo(-a,e);sh.holes.push(hole);
 return new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:5}).translate(0,0,-d/2)}
Object.assign(K,{
 // the Scott Monument: four clustered piers with pinnacles and open arches round the seated statue, flying buttresses, and open tiers tapering to a needle
 scott(x,z,r,h=.3){lmAt(x,z,r);const b=.042,P=[[-1,-1],[1,-1],[-1,1],[1,1]];
  lmA('soot',lB(.11,.008,.11));lmA('soot',lB(.1,.007,.1),0,.008,0);const y0=.015,hp=h*.3;
  for(const[a,c]of P){lmA('soot',lB(.016,hp,.016),a*b,y0,c*b);for(const[u,v]of[[.009,0],[0,.009]])lmA('soot',lB(.006,hp*.92,.006),a*(b+u),y0,c*(b+v));pin('soot',a*b,y0+hp,c*b,.055,.0055);
   for(const[u,v]of[[1,0],[0,1]])pin('soot',a*b+a*u*.012,y0+hp,c*b+c*v*.012,.025,.0028)}
  for(const f of FACES(b*2,b*2)){lmA('soot',archPanel(b*2-.014,hp,.006).translate(0,0,0),f.x,y0,f.z,f.r);lmA('soot',lGable(b*2-.01,.006,.03).translate(0,0,0),f.x,y0+hp,f.z,f.r)}
  lmA('white',lB(.014,.012,.014),0,y0,0);lmA('white',lC(.006,.0075,.022,10),0,y0+.012,0);lmA('white',new THREE.SphereGeometry(.0045,8,6),0,y0+.038,0);
  // tiers
  let yy=y0+hp,ww=b*1.5;
  for(let k=0;k<3;k++){const th=h*(.16-k*.025);lmA('soot',lB(ww+.006,.005,ww+.006),0,yy,0);
   for(const f of FACES(ww,ww))lmA('soot',archPanel(ww,th,.005,.5),f.x,yy+.005,f.z,f.r);
   lmA('win',lB(ww*.7,th*.8,ww*.7),0,yy+.005,0);
   for(const[a,c]of P){pin('soot',a*ww/2,yy+.005,c*ww/2,th+.03,.0035);if(k===0)lSeg('soot',[a*b,y0+hp*.95,c*b],[a*ww/2,yy+th*.7,c*ww/2],.004)}
   yy+=th+.005;ww*=.72}
  lmA('soot',lPyr(ww*1.3,h*.2),0,yy,0);lmA('soot',lC(.0012,.0012,.03,5),0,yy+h*.2,0)},
 // Selfridges: a swelling blue form covered in silver discs
 blob(x,z,r){lmAt(x,z,r);const A=.12,B=.068,C=.085,cy=.05;
  lmA('blue',new THREE.SphereGeometry(1,28,16,0,Math.PI*2,0,Math.PI*.62).scale(A,B,C).translate(0,cy,0));
  lmA('blue',lC(A*.79,A*.79,cy-B*Math.cos(Math.PI*.62)*.0+.0001,28).scale(1,1,C/A));
  const q=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1),n=new THREE.Vector3();let k=0;
  for(let i=0;i<9;i++){const th=.18+i*.135;const m=Math.max(4,Math.round(26*Math.sin(th)));for(let j=0;j<m;j++){const ph=(j+(i%2)*.5)/m*Math.PI*2;
   const sx=Math.sin(th)*Math.cos(ph),sy=Math.cos(th),sz=Math.sin(th)*Math.sin(ph);n.set(sx/A,sy/B,sz/C).normalize();q.setFromUnitVectors(Z,n);
   lmA('steel',new THREE.CircleGeometry(.0058,8).applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)),sx*A*1.004,cy+sy*B*1.004,sz*C*1.004);k++}}
  lmA('dglass',lB(.05,.018,.004),0,0,C*.8)}
});
/* ---------- detailed town centres (pilot: London and Glasgow) ----------
   A ring road with kerbs, centre dashes, pavements, lamps and moving cars; curved paths, hedges, bushes, flower beds,
   mixed trees and people; stone embankments, bridges and boats on the rivers. Everything else is shared with the other plazas. */
const RICH=new Set(['London','Glasgow']),CARS=[];
LMM.road=toy(0x4a4e55,{roughness:.92});LMM.skin=toy(0xe2b48e,{roughness:.8});
const carMat=toy(0xffffff,{vertexColors:true,roughness:.35,metalness:.15});
// one small car: body (tinted per car), dark glass cabin and wheels, with vertex colours so a single instanced mesh draws them all
const carGeo=(()=>{const parts=[[new THREE.BoxGeometry(.0105,.0042,.021).translate(0,.0036,0),1],[new THREE.BoxGeometry(.0094,.0034,.011).translate(0,.0072,-.0012),.22],[new THREE.BoxGeometry(.0098,.0006,.0105).translate(0,.0092,-.0012),1]];
 for(const sx of[-1,1])for(const sz of[-1,1])parts.push([new THREE.CylinderGeometry(.0021,.0021,.0016,8).rotateZ(Math.PI/2).translate(sx*.0048,.0021,sz*.0068),.12]);
 const pos=[],nor=[],col=[];for(const[g0,c]of parts){const g=g0.toNonIndexed();pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(c,c,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g})();
const RR={r0:.432,r1:.474,lane:[.443,.463]};
function roadRing(){LM.s=1;LM.y0=0;lmAt(0,0);const{r0,r1}=RR;
 lmA('road',new THREE.RingGeometry(r0,r1,72).rotateX(-Math.PI/2).translate(0,.0325,0));
 lmA('path',new THREE.RingGeometry(r1,.497,72).rotateX(-Math.PI/2).translate(0,.0338,0));lmA('path',new THREE.RingGeometry(.416,r0,72).rotateX(-Math.PI/2).translate(0,.0338,0));
 for(const r of[r0,r1])lmA('white',new THREE.RingGeometry(r-.0016,r+.0004,72).rotateX(-Math.PI/2).translate(0,.0342,0));
 for(let i=0;i<56;i++){const a=i/56*Math.PI*2;lmAt(Math.cos(a)*.453,Math.sin(a)*.453,-a);lmA('white',lB(.0014,.0005,.009),0,.0328,0)}
 // street lamps on both pavements
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2+(i%2)*.06,r=i%2?.424:.487;lmAt(Math.cos(a)*r,Math.sin(a)*r,-a);
  lmA('dark',lC(.0013,.0018,.03,6),0,.034,0);lmA('dark',lB(.001,.001,.008).translate(0,0,(i%2?1:-1)*.004),0,.064,0);lmA('lamp',new THREE.SphereGeometry(.0028,6,4),0,.063,(i%2?1:-1)*.008)}}
function addCars(n=18){const m=new THREE.InstancedMesh(carGeo,carMat,n),pal=[0xc0392b,0x2e6fb5,0xf2f2ee,0xb8bdc2,0xe8b830,0x3a8f5a,0x2b2e33,0xd46a2a];
 m.matrixAutoUpdate=false;m.matrix.copy(LM.F);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;const cars=[];
 for(let i=0;i<n;i++){const lane=i%2,dir=lane?1:-1;cars.push({a:i/n*Math.PI*2+rnd()*.15,lane,dir,v:.035+rnd()*.02});m.setColorAt(i,new THREE.Color(pal[i%pal.length]))}
 scene.add(m);lmMesh.push(m);CARS.push({m,cars});if(LM.city)LM.city.cars=m;carTick(0)}
const CQ={q:new THREE.Quaternion(),p:new THREE.Vector3(),s:new THREE.Vector3(1,1,1),m:new THREE.Matrix4(),Y:new THREE.Vector3(0,1,0)};
let carT=0;function carTick(t){const dt=carT?Math.min((t-carT)/1e3,.1):0;carT=t;
 for(const C of CARS){for(let i=0;i<C.cars.length;i++){const c=C.cars[i],r=RR.lane[c.lane];c.a+=c.dir*c.v*dt/r;
   CQ.p.set(Math.cos(c.a)*r,.0325,Math.sin(c.a)*r);CQ.q.setFromAxisAngle(CQ.Y,-c.a+(c.dir>0?0:Math.PI));C.m.setMatrixAt(i,CQ.m.compose(CQ.p,CQ.q,CQ.s))}
  C.m.instanceMatrix.needsUpdate=true}}
// everything that fills a detailed plaza between and around the landmarks; rep holds the landmark footprints and rivers
function richDetails(rep){LM.s=1;LM.y0=0;const lms=rep.filter(e=>e[0][0]!=='~'),pools=rep.filter(e=>e[0]==='~pool'),inPool=(x,z,m)=>pools.some(([,px,pz,rx,rz])=>((x-px)/(rx+m))**2+((z-pz)/(rz+m))**2<1),rivers=rep.filter(e=>e[0]==='~river').map(([,pts,w])=>[pts.map(([x,z])=>{const d=Math.hypot(x,z),m=.47-w/2;return d>m?[x*m/d,z*m/d]:[x,z]}),w]);
 const rDist=(x,z,pts)=>{let best=1e9;for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[c,d]=pts[k+1],dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz))}return best};
 const inRiver=(x,z,m)=>rivers.some(([pts,w])=>rDist(x,z,pts)<w/2+m)||inPool(x,z,m);
 const free=(x,z,m)=>Math.hypot(x,z)<.405-m&&!inRiver(x,z,m)&&!lms.some(L=>x>L[1]-m&&x<L[3]+m&&z>L[2]-m&&z<L[4]+m);
 // rivers: stone embankment walls (stopping short of the road), bridge parapets where the road crosses, and boats
 for(const[pts,w]of rivers){for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[c,d]=pts[k+1],L=Math.hypot(c-a,d-b),n=Math.ceil(L/.02),ang=Math.atan2(c-a,d-b);
   for(let j=0;j<n;j++){const t=(j+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t;if(Math.hypot(x,z)>.412)continue;for(const s of[-1,1]){const ox=x+Math.cos(ang)*s*(w/2+.002),oz=z-Math.sin(ang)*s*(w/2+.002);if(inPool(ox,oz,-.003))continue;lmAt(x,z,ang);lmA('gran',lB(.0045,.011,L/n+.0006),s*(w/2+.002),.028,0)}}}
  if(pts===rivers[0][0])for(const[,px,pz,rx,rz]of pools){const N=72;for(let j=0;j<N;j++){const t=(j+.5)/N*Math.PI*2,ex=rx+.002,ez=rz+.002,x=px+Math.cos(t)*ex,z=pz+Math.sin(t)*ez;
   if(Math.hypot(x,z)>.412||rivers.some(([p2,w2])=>rDist(x,z,p2)<w2/2))continue;lmAt(x,z,Math.atan2(-ex*Math.sin(t),ez*Math.cos(t)));lmA('gran',lB(.0045,.011,Math.PI*2*Math.max(ex,ez)/N+.001),0,.028,0)}}

  for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[c,d]=pts[k+1];for(let j=0;j<40;j++){const t1=j/40,t2=(j+1)/40,r1=Math.hypot(a+(c-a)*t1,b+(d-b)*t1),r2=Math.hypot(a+(c-a)*t2,b+(d-b)*t2);
   if((r1-.453)*(r2-.453)<=0){const x=a+(c-a)*t1,z=b+(d-b)*t1,ang=Math.atan2(z,x);for(const r of[RR.r0-.002,RR.r1+.002]){lmAt(Math.cos(ang)*r,Math.sin(ang)*r,-ang);lmA('white',lB(.0028,.007,w+.03),0,.032,0)}}}}
  let boats=0;for(let k=0;k<pts.length-1&&boats<3;k++){const[a,b]=pts[k],[c,d]=pts[k+1],ang=Math.atan2(c-a,d-b);for(const t of[.3,.72]){const x=a+(c-a)*t,z=b+(d-b)*t;if(Math.hypot(x,z)>.36||boats>=3)continue;
   lmAt(x+Math.cos(ang)*w*.18*(boats%2?1:-1),z-Math.sin(ang)*w*.18*(boats%2?1:-1),ang);const hull=new THREE.Shape([new THREE.Vector2(-.0065,-.016),new THREE.Vector2(.0065,-.016),new THREE.Vector2(.0065,.006),new THREE.Vector2(0,.019),new THREE.Vector2(-.0065,.006)]);
   lmPut('boat',{ACCENT:boats%2?'red':'blue'});lmA('white',new THREE.ExtrudeGeometry(hull,{depth:.005,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,.034,0),0,0,0);lmA('dark',lB(.0132,.0012,.035).translate(0,0,.0015),0,.029,0);lmA(boats%2?'red':'blue',lB(.0095,.005,.014),0,.034,-.004);lmA('win',lB(.0097,.002,.012),0,.0362,-.004);lmA('white',lB(.01,.001,.015),0,.039,-.004);boats++}}}
 // curved paths from the inner pavement towards the middle, with a round paved square where they meet
 const gb=LM.bins;if(LM.city)LM.bins=LM.city.glob;
 const pathPts=[],starts=[];lmAt(0,0);lmA('path',lC(.05,.05,.0012,24),0,.03,0);lmA('path',lC(.054,.054,.0008,24),0,.03,0);
 for(let i=0;i<6;i++){let a=i/6*Math.PI*2+.25;if(inRiver(Math.cos(a)*.41,Math.sin(a)*.41,.02))a+=.35;starts.push(a);
  const S=[Math.cos(a)*.418,Math.sin(a)*.418],C=[Math.cos(a+.45)*.27,Math.sin(a+.45)*.27],E=[Math.cos(a+.7)*.05,Math.sin(a+.7)*.05];let prev=S;
  for(let j=1;j<=16;j++){const t=j/16,u=1-t,P=[u*u*S[0]+2*u*t*C[0]+t*t*E[0],u*u*S[1]+2*u*t*C[1]+t*t*E[1]],mx=(prev[0]+P[0])/2,mz=(prev[1]+P[1])/2;
   if(!inRiver(mx,mz,.004)){const L=Math.hypot(P[0]-prev[0],P[1]-prev[1]);lmAt(mx,mz,Math.atan2(P[0]-prev[0],P[1]-prev[1]));lmA('path',lB(.02,.0012,L+.002),0,.03,0);lmAt(P[0],P[1]);lmA('path',lC(.01,.01,.0012,10),0,.03,0);pathPts.push([mx,mz,Math.atan2(P[0]-prev[0],P[1]-prev[1])])}prev=P}}
 // a low hedge just inside the pavement, broken for the paths and rivers
 for(let i=0;i<90;i++){const a=(i+.5)/90*Math.PI*2,x=Math.cos(a)*.407,z=Math.sin(a)*.407;if(starts.some(s=>Math.abs(Math.atan2(Math.sin(a-s),Math.cos(a-s)))<.07)||inRiver(x,z,.01)||lms.some(L=>x>L[1]-.005&&x<L[3]+.005&&z>L[2]-.005&&z<L[4]+.005))continue;
  lmAt(x,z,-a);lmA('tree',lB(.006,.008,.0292),0,.03,0)}
 LM.bins=gb;
 // benches and people along the paths
 pathPts.forEach(([x,z,ang],i)=>{if(i%5===2&&free(x+Math.cos(ang)*.016,z-Math.sin(ang)*.016,.004)){lmAt(x+Math.cos(ang)*.016,z-Math.sin(ang)*.016,ang+Math.PI/2);lmPut('bench');lmA('trunk',lB(.014,.0025,.005),0,.033,0);lmA('trunk',lB(.014,.005,.0012),0,.035,.0022)}});
 const cl=['red','blue','yellow','white','dark','orange','copper'];
 for(let i=0;i<70;i++){let x,z;if(i<46){const p=pathPts[Math.floor(rnd()*pathPts.length)];if(!p)continue;x=p[0]+(rnd()-.5)*.012;z=p[1]+(rnd()-.5)*.012;if(!free(x,z,.002)&&Math.hypot(x,z)<.4)continue}
  else{const a=rnd()*Math.PI*2,r=i%2?.424:.486;x=Math.cos(a)*r;z=Math.sin(a)*r;if(inRiver(x,z,.004))continue}
  lmAt(x,z,rnd()*6.28);lmPut('person'+(i%3),{SHIRT:cl[i%cl.length]});lmA(cl[i%cl.length],lC(.0017,.0021,.0072,6),0,.031,0);lmA('dark',lC(.0011,.0013,.0035,5),0,.031,0);lmA('skin',new THREE.SphereGeometry(.0017,6,5),0,.0402,0)}
 // bushes, flower beds and a mix of round and conical trees in the free lawn
 for(let i=0;i<140;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.39,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(pathPts.some(p=>Math.hypot(p[0]-x,p[1]-z)<.018))continue;
  if(i%4===0){if(!free(x,z,.02))continue;lmAt(x,z,rnd()*6.28);if(i%8===0){lmPut('treeCone');lmA('trunk',lC(.0022,.003,.012,6),0,.03,0);lmA('tree',lCone(.012,.034,9),0,.038,0);lmA('tree',lCone(.009,.022,9),0,.056,0)}else{const lf=rnd()<.5?'tree':'tree2';lmPut('treeRound',{LEAF:lf});lmA('trunk',lC(.0025,.0032,.016,6),0,.03,0);lmA(lf,new THREE.SphereGeometry(.014,8,6).scale(1,1.1,1),0,.056,0);lmA('tree2',new THREE.SphereGeometry(.009,7,5),.006,.064,.004)}}
  else if(i%4===1){if(!free(x,z,.012))continue;lmAt(x,z,rnd()*6.28);lmPut('bed');lmA('path',lC(.011,.012,.002,12),0,.03,0);lmA('lawn',lC(.0095,.0095,.0028,12),0,.03,0);for(let j=0;j<5;j++){const b=j/5*Math.PI*2;lmA(j%2?'flower':'flower2',new THREE.SphereGeometry(.0028,5,4),Math.cos(b)*.0055,.0345,Math.sin(b)*.0055)}}
  else{if(!free(x,z,.008))continue;lmAt(x,z,rnd()*6.28);lmPut('bush',{LEAF:i%3?'tree':'tree2'});lmA(i%3?'tree':'tree2',new THREE.SphereGeometry(.0075,7,5).scale(1.2,.8,1),0,.034,0)}}
 lmAt(0,0);addCars()}
// Westminster's honey-coloured limestone
LMM.honey=toy(0xd2b783,{roughness:.8});
Object.assign(K,{
 // the Finnieston Crane: a lattice tower with a long cantilever truss jib, machinery house, counterweight and hook
 fcrane(x,z,r,h=.22,len=.26){lmAt(x,z,r);const t=.0022,P=[[-1,-1],[1,-1],[-1,1],[1,1]],b0=.017,b1=.011,bays=5;
  lmA('conc',lB(.05,.006,.05));
  for(const[a,c]of P)lSeg('dark',[a*b0,.006,c*b0],[a*b1,h,c*b1],t*1.4);
  for(let i=0;i<=bays;i++){const y=.006+(h-.006)*i/bays,bb=b0+(b1-b0)*i/bays;for(let f=0;f<4;f++){const[a,c]=P[[0,1,3,2][f]],[a2,c2]=P[[0,1,3,2][(f+1)%4]];lSeg('dark',[a*bb,y,c*bb],[a2*bb,y,c2*bb],t);
   if(i<bays){const y2=.006+(h-.006)*(i+1)/bays,b2=b0+(b1-b0)*(i+1)/bays;lSeg('dark',[a*bb,y,c*bb],[a2*b2,y2,c2*b2],t*.8)}}}
  // jib: top and bottom chords on both sides with zig-zag bracing, from the counterweight end to the tip
  const x0=-len*.3,x1=len*.7,yb=h+.004,yt=h+.026,n=14;
  for(const s of[-1,1]){lSeg('dark',[x0,yb,s*.009],[x1,yb,s*.009],t*1.3);lSeg('dark',[x0,yt,s*.009],[x1-.02,yt-.004,s*.009],t*1.3);
   for(let i=0;i<n;i++){const xa=x0+(x1-x0)*i/n,xb=x0+(x1-x0)*(i+1)/n,ya=i%2?yb:yt-.004*(i/n),yc=i%2?yt-.004*((i+1)/n):yb;lSeg('dark',[xa,ya,s*.009],[xb,yc,s*.009],t*.8)}}
  for(let i=0;i<=n;i+=2){const xa=x0+(x1-x0)*i/n;lSeg('dark',[xa,yb,-.009],[xa,yb,.009],t*.8);lSeg('dark',[xa,yt-.004*(i/n),-.009],[xa,yt-.004*(i/n),.009],t*.8)}
  lmA('dark',lB(.034,.022,.026),-.004,yt,0);lmA('dark',lGable(.026,.034,.008).rotateY(Math.PI/2),-.004,yt+.022,0);for(let i=0;i<3;i++)lmA('win',lB(.006,.006,.002).translate(0,0,.0135),-.014+i*.01,yt+.009,0);
  lmA('dark',lB(.03,.024,.024),x0+.014,yb-.022,0);
  lSeg('steel',[x1*.82,yb,0],[x1*.82,h*.55,0],.0012);lmA('dark',lB(.006,.006,.006),x1*.82,h*.55-.006,0)}
});
// ---- detailed town centres made in Blender (tools/blender/*.py), one packed file per city in lm/ ----
// London and Glasgow are first drawn with the hand-coded shapes, kept as their own meshes. Each landmark, the river, the ring
// road and every person, tree, bench and boat also records where it stands; when the camera nears the city, lmCity() fetches
// the city's file and swaps the hand-coded meshes for the Blender models in the same places. If anything fails, nothing changes.
const LMC={};
LMM.dial=toy(0xf4f0e2,{roughness:.35,emissive:0xffe7a6,emissiveIntensity:0});
function lmPut(key,remap){if(LM.city)LM.city.q.push({key,remap:remap||{},M:LM.F.clone().multiply(LM.L)})}
const CARCOL={BODY:1,glass:.22,dark:.12,white:1,lamp:1,red:.75,steel:.6};
// fetch one packed model file (gzip, header JSON, then high and low bytes of 16-bit words) and rebuild its geometry
async function lmGet(url,raw,later){if(typeof DecompressionStream==='undefined')throw new Error('no gzip');
 let body;if(raw)body=new Blob([raw]).stream();else{const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);body=r.body}
 const u=new Uint8Array(await new Response(body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const hl=u[0]|u[1]<<8|u[2]<<16|u[3]<<24,H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl))),base=4+hl,N=(u.length-base)/2,w=k=>u[base+k]<<8|u[base+N+k];
 const part=key=>{const o=H[key];let k=o.o;return o.p.map(([mk,nv,ni])=>{const pos=new Float32Array(nv*3);
   for(let ax=0;ax<3;ax++){const mn=o.bb[ax],sp=o.bb[ax+3]-mn;for(let i=0;i<nv;i++)pos[i*3+ax]=mn+w(k++)/16383*sp}
   const idx=new Uint16Array(ni);let q=0;for(let i=0;i<ni;i++){q=(q+w(k++))&65535;idx[i]=q}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();return[mk,g.toNonIndexed()]})};
 // `later`: the caller unpacks the models it wants, one at a time, with part()
 const G={};if(!later)for(const key in H)G[key]=part(key);return{H,G,part}}
async function lmCity(name){const C=LMC[name];if(!C||C.state)return;C.state='loading';
 // download first, then queue: a slow connection mustn't hold up the models that are ready to build
 let fresh=[],car=null,file;try{file=await lmGet('lm/'+name.toLowerCase()+'.bin',null,true)}catch(e){C.state='simple';C.err=String(e&&e.message||e);return}
 const ok=await stepJob(C,async()=>{const{H,part}=file,G={};
  const miss=C.q.filter(q=>!H[q.key]).map(q=>q.key);if(miss.length)throw new Error('missing '+[...new Set(miss)]);
  const bins={};for(const q of C.q){if(!G[q.key]){await stepRest();G[q.key]=part(q.key)}for(const[mk,g]of G[q.key]){const k=q.remap[mk]||mk;(bins[LMM[k]?k:'stone']||(bins[LMM[k]?k:'stone']=[])).push(g.clone().applyMatrix4(q.M));await stepRest()}}
  for(const mk in bins){const m=new THREE.Mesh(packNormals(merge(bins[mk])),LMM[mk]);m.castShadow=m.receiveShadow=true;m.geometry.computeBoundingSphere();fresh.push(m);await stepRest()}
  if(H.car&&C.cars){const pos=[],nor=[],col=[];for(const[mk,g]of part('car')){const c=CARCOL[mk]??.5;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(c,c,c)}
   car=new THREE.BufferGeometry();car.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));car.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));car.setAttribute('color',new THREE.Float32BufferAttribute(col,3))}
  await stepWarm(fresh)});
 if(!ok){C.state='simple';C.err=HEROS.err;return}
 // everything is ready: fade it in over the simple city, which then hides until the camera is far away again (lmNear)
 for(const m of fresh){scene.add(m);lmMesh.push(m)}renderer.shadowMap.needsUpdate=true;await stepFade(fresh);
 for(const m of C.meshes)m.visible=false;C.plain=C.meshes;C.meshes=fresh;
 if(car)C.cars.geometry=car;renderer.shadowMap.needsUpdate=true;C.state='detailed'}
// fetch a detailed city once the camera comes within reach of it, and show the simple one from far away
function lmNear(){for(const n in LMC){const C=LMC[n],d=camera.position.distanceTo(new THREE.Vector3(C.x,C.y,C.z)),reach=C.R+24;if(!C.state&&d<reach)lmCity(n);
 // from far away the simple city comes back, as on first opening, so that places already visited don't add up. The gap stops it flickering
 if(C.plain){const near=C.meshes[0].visible,show=d<reach+(near?10:4);if(show!==near){for(const m of C.meshes)m.visible=show;for(const m of C.plain)m.visible=!show;renderer.shadowMap.needsUpdate=true}}}}
// hero power stations: their own buildings stay in one small group per site, swapped for a detailed Blender model when the camera comes close
const HERO={'Drax':'drax','Sizewell B':'sizewell','Hinkley Point C':'hinkley','Pembroke':'pembroke','Dinorwig':'dinorwig','Staythorpe':'staythorpe','Marchwood':'marchwood','Shoreham':'shoreham','Great Yarmouth':'yarmouth','Coryton':'coryton','Langage':'langage','Seabank':'seabank','Didcot B':'didcot','Saltend':'saltend','Little Barford':'barford','Peterhead':'peterhead','Grain':'grain',"Connah's Quay":'connah','Severn Power':'severn','Keadby 1 & 2':'keadby','South Humber, Immingham & Killingholme':'humber','West Burton & Cottam':'westburton','Spalding & Sutton Bridge':'spalding','Damhead Creek & Medway':'damhead','Rye House & Enfield':'ryehouse','Rocksavage & Carrington':'rocksavage'},HEROS={state:null,err:null,meshes:[],avi:{}};
// the hero sites' own buildings join the normal per-type merge; we only note where they sit in it, so they can be flattened away later
const HEROSET=new Map(),HERORANGES=[];
function heroPrep(s){s.hero={key:HERO[s.name]};for(const c of s.group.children.slice(s.group.userData.n0||0))c.traverse(o=>{if(o.isMesh&&o.material!==hitMat)HEROSET.set(o,s)})}
// the downloaded models, fetched once, when the first station that needs them is built
let heroBin=null;const heroFile=()=>heroBin=heroBin||lmGet('lm/stations.bin',null,true);
// one station, built out of sight in small steps while its plain model stays on show
async function heroBuild(s){const k=s.hero.key,D=DRAWN[k],M4=new THREE.Matrix4(),em=[];let parts=[];
 if(D)em.push(...(D.em||D.stacks).map(([x,z,h=1000])=>[x/1000,h/1000,z/1000]));// drawn by script, so it isn't in the file
 else{const f=await heroFile();if(!f.H[k])throw new Error('missing '+k);await stepRest();em.push(...(f.H[k].em||[]));parts=f.part(k)}
 s.group.updateMatrixWorld(true);M4.copy(s.group.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0,.031,0)).multiply(new THREE.Matrix4().makeScale(s.sc,s.sc,s.sc));
 if(k==='pembroke')await preparePembroke(s,parts);if(D)await D.prepare(s,parts);
 const B={},made=[];/* 'fuel' parts take the station's colour from the key */
 for(const[mk,geo]of parts){await stepRest();const kk=SM[mk]||mk==='fuel'?mk:'clad';(B[kk]=B[kk]||[]).push(geo.clone().applyMatrix4(M4))}
 for(const mk in B){await stepRest();const m=new THREE.Mesh(packNormals(merge(B[mk])),mk==='fuel'?SACC[s.t]:SM[mk]);m.geometry.computeBoundingSphere();m.castShadow=m.receiveShadow=true;m.userData.of=s.name;m.visible=false;TG[s.t].add(m);made.push(m)}
 HEROS.meshes.push(...made);
 const p=sitePlaces.find(p=>p.s===s);if(!D){const o=await heroBlob(s,parts);o.visible=false;TG[s.t].add(o);BLOB.soft[s.name]=o;made.push(o)}
 await stepWarm(p?[...p.groups,...made]:made);return()=>heroShow(s,em,p,made)}
// the changeover: the detailed model fades in over the plain one, which then goes, and its steam and warning lights move to its own chimneys
async function heroShow(s,em,p,made){
 for(const m of made)m.visible=true;if(p){for(const g of p.groups)g.visible=true;p.ready=true;updateSites()}renderer.shadowMap.needsUpdate=true;
 await stepFade(p?[...p.groups,...made]:made);
 // the plain buildings share a mesh with others of their kind: flatten this station's away, and send only that stretch to the graphics chip again
 for(const[m,st,n,o]of HERORANGES)if(o===s){const a=m.geometry.attributes.position,u=a.updateRange,x0=st*3,x1=(st+n)*3;a.array.fill(0,x0,x1);if(u.count<0){u.offset=x0;u.count=n*3}else{const e=Math.max(u.offset+u.count,x1);u.offset=Math.min(u.offset,x0);u.count=e-u.offset}a.needsUpdate=true}
 const none=new THREE.Matrix4().makeScale(0,0,0);for(const[im,i,o]of BLOB.hero)if(o===s){im.setMatrixAt(i,none);im.instanceMatrix.needsUpdate=true}
 let i=0;const A=HEROS.avi[s.t]=HEROS.avi[s.t]||[];
 for(const e of emitters){if(e.site!==s||!em.length)continue;const q=em[i++%em.length];e.local.set(q[0]*s.sc,q[1]*s.sc+.031,q[2]*s.sc);e.pos=s.group.localToWorld(e.local.clone());A.push([e.pos.x,e.pos.y+.08,e.pos.z,0xff2a1a,.2,(e.pos.x*.37)%1])}
 // a tall chimney without steam still carries its red light
 for(const[a,b,,,H]of GK[s.name]&&GK[s.name].tall||[]){const v=s.group.localToWorld(new THREE.Vector3(a*s.sc/1000,H*s.sc/1000+.031,b*s.sc/1000));A.push([v.x,v.y+.08,v.z,0xff2a1a,.2,.6])}
 nightPoints(s.t+'_hero',A);
 s.hero.state='detailed';renderer.shadowMap.needsUpdate=true}
function heroWant(s){return s.hero.done=s.hero.done||(async()=>{let show;
 if(!DRAWN[s.hero.key])try{await heroFile()}catch(e){HEROS.err=String(e&&e.message||e);s.hero.state='simple';return}
 if(await stepJob(s,async()=>{show=await heroBuild(s)}))await show();else s.hero.state='simple'})()}
// every station, for the journey, which visits them; HEROS.state says when they are all there
async function heroLoad(){if(HEROS.state)return;HEROS.state='loading';await Promise.all(SITES.filter(s=>s.hero).map(heroWant));HEROS.state='detailed'}
// otherwise a station is built as the camera comes towards it, or as soon as the map sets off for it
function heroNear(){const c=camera.position,f=tween&&!tween.path&&tween.tp;for(const s of HEROS.all=HEROS.all||SITES.filter(s=>s.hero))if(!s.hero.done&&(Math.hypot(c.x-s.x,c.z-s.z)<46&&c.y<52||f&&Math.hypot(f.x-s.x,f.z-s.z)<34&&f.y<40))heroWant(s)}
Object.assign(K,{
 bigBen(x,z,r,mat='stone'){K.clockTower(x,z,r,.42,mat)},
 tbridge(x,z,r){K.towerBridge(x,z,r)},
 // a wider stretch of river (the Pool of London at Tower Bridge)
 pool(x,z,rx,rz){const s0=LM.s;LM.s=1;lmAt(x,z);lmA('water',lC(1,1,.004,40).scale(rx,1,rz),0,.001,0);LM.s=s0}
});

// each place: a list of [kit item, x, z, turn, ...extra]; the plaza frame has radius .5, north is -z
const LANDMARKS={
 'London':[['river',[[-.48,.06],[-.2,.1],[.05,.0],[.25,.04],[.48,.02]],.07],['pool',.3,.034,.15,.078],['bigBen',-.3,-.07,0,'honey'],['gothicHall',-.2,-.04,.15,.2,.07,.07,'honey'],['victoria',-.09,-.035,0,'honey'],['wheel',-.2,.23,.3],
  ['dome',-.01,-.2,0,.07],['gherkin',.19,-.23,0],['shard',.1,.14,0],['tbridge',.3,.034,0],['slim',.3,-.2,0,.26,.05,'glass'],['slim',.22,-.3,0,.22,.04,'dglass'],['trees',[[-.38,.2],[-.32,.28],[-.1,.25],[.0,.3],[-.25,-.25],[.36,.2],[.42,-.12]],1]],
 'Birmingham':[['libraryB',-.15,.0,0],['blob',.17,.12,0],['hall',.06,-.25,0,.22],['slim',.27,-.1,0,.3,.05,'glass'],['river',[[-.45,.34],[.45,.31]],.04],['trees',[[-.3,.1],[-.25,.2],[.0,.12],[.3,.28]],1]],
 'Manchester':[['hall',-.1,-.08,0,.24],['slim',.15,.05,0,.42,.05,'glass',true],['slim',.05,-.25,0,.25,.045,'dglass'],['river',[[-.45,.22],[-.1,.27],[.45,.2]],.045],['trees',[[-.3,.12],[-.2,.18],[.32,-.2],[0,.12]],1]],
 'Leeds':[['hall',0,-.05,0,.26],['church',-.15,.24,0,'spire',.18],['slim',.22,.12,0,.24,.045],['trees',[[-.25,-.15],[.25,-.15],[.05,.2]],1]],
 'Sheffield':[['hall',-.05,-.1,0,.22],['church',.15,.12,.2,'spire',.16],['kiln',-.2,.15,0,.8],['trees',[[.25,-.1],[-.25,.0],[0,.2]],1]],
 'Liverpool':[['liver',-.05,.05,0],['river',[[-.48,.22],[.48,.2]],.09],['church',.15,-.18,0,'central',.26,'sand'],['dome',-.2,-.18,0,.05,'stone','lead',false],['ship',.25,.21,1.5,.18],['trees',[[-.3,-.05],[.3,-.02],[.0,-.32]],1]],
 'Newcastle':[['river',[[-.48,.12],[.48,.1]],.08],['archBridge',-.05,.11,0],['archBridge',.18,.11,0,.26,'white'],['keep',-.25,-.16,0],['angel',-.22,.27,0],['church',.12,-.2,0,'spire',.16],['trees',[[-.3,.3],[.0,.3],[.32,-.15]],1]],
 'Middlesbrough':[['river',[[-.48,-.02],[.48,.0]],.09],['transporter',0,0,0],['crane',-.3,.22,0,.15],['modern',.22,.2,0],['trees',[[-.25,-.2],[.25,-.2],[0,.28]],1]],
 'Glasgow':[['river',[[-.48,.2],[.0,.23],[.48,.2]],.08],['armadillo',.1,.07,Math.PI/2],['fcrane',-.3,.1,-Math.PI/2,.22,.26],['slim',.14,.37,0,.28,.035,'steel'],['hydro',-.15,.065,-Math.PI/2],['goma',-.18,-.23,0],['wellington',-.2,-.06,0,1.5],['church',.08,-.31,0,'spire',.2,'gran'],['hall',.2,-.15,0,.19,'sand'],['trees',[[-.04,-.1],[-.36,-.06],[.37,.02],[-.18,.36],[.33,.32]],1]],
 'Edinburgh':[['castle',-.15,-.02,.2,.95,'gran',.12],['scott',.25,.16,0,.32],['church',.23,-.23,0,'central',.16,'gran'],['trees',[[0,.25],[-.3,.25],[.35,-.05],[.08,.18]],1]],
 'Aberdeen':[['gothicHall',0,-.02,0,.26,.09,.1,'gran'],['church',-.15,.18,.2,'spire',.16,'gran'],['ship',.2,.22,0,.18],['river',[[.0,.32],[.48,.28]],.08],['trees',[[-.3,-.1],[.25,-.2]],1]],
 'Dundee':[['river',[[-.48,.2],[.48,.18]],.1],['vda',.0,.05,.3],['ship',.22,.19,1.6,.18,'discovery'],['church',-.23,-.2,0,'tall',.14],['trees',[[.25,-.2],[-.3,.05]],1]],
 'Inverness':[['river',[[.07,-.48],[.07,.48]],.06],['castle',-.17,0,0,.65,'sand',.05],['church',.24,-.1,1.57,'twin',.16,'sand'],['trees',[[-.25,.25],[.25,.2],[-.2,-.28]],1]],
 'Bristol':[['suspension',.05,.0,0],['river',[[.05,-.48],[.05,.48]],.06],['church',-.25,.1,0,'central',.22],['ship',.22,.25,0,.16,'discovery'],['trees',[[-.25,-.2],[.28,-.2],[-.3,.3]],1]],
 'Cardiff':[['stadium',.08,.12,0],['castle',-.24,-.06,0,.9,'stone'],['hall',.15,-.2,0,.2,'white'],['river',[[.38,-.3],[.38,.3]],.05],['trees',[[-.25,.2],[-.05,.3],[.0,-.3]],1]],
 'Swansea':[['hall',0,-.05,0,.22,'white'],['lighthouse',.25,.2,0,.16],['ship',-.18,.22,0,.16,'discovery'],['trees',[[-.25,-.15],[.25,-.18]],1]],
 'Plymouth':[['lighthouse',0,0,0,.24],['ship',.2,.22,.3,.2],['church',-.2,-.12,0,'tall',.14],['trees',[[-.25,.18],[.25,-.18],[0,-.25]],1]],
 'Southampton':[['hall',-.08,-.1,0,.24,'white'],['ship',.1,.2,0,.3],['church',.2,-.15,0,'spire',.14],['trees',[[-.3,.15],[.3,.0]],1]],
 'Brighton':[['pavilion',-.05,-.12,0],['i360',.2,.0,0],['pier',.0,.14,0,.22],['trees',[[-.25,.0],[.2,-.22],[-.28,-.25]],1]],
 'Nottingham':[['castle',-.18,.14,0,.7,'sand',.1],['dome',.19,-.22,0,.06,'stone','lead',true],['trees',[[0,.25],[.25,.22],[-.05,-.25]],1]],
 'Leicester':[['church',-.12,-.05,0,'spire',.2],['rocket',.08,.16,0],['hall',.14,-.23,0,.16],['trees',[[-.25,.2],[.0,.25],[-.3,-.2]],1]],
 'Norwich':[['church',-.1,-.17,0,'tall',.26],['keep',.19,.06,0],['market',-.16,.18,0],['trees',[[.05,.32],[-.33,.0],[.25,-.25]],1]],
 'Cambridge':[['kingsChapel',0,-.05,0],['river',[[-.3,-.48],[-.25,.48]],.05],['church',.2,.16,0,'twin',.14],['trees',[[-.12,.18],[.05,.22],[.25,-.18],[-.12,-.25]],1]],
 'Oxford':[['dome',0,0,0,.08,'stone','lead',false],['church',-.25,-.2,0,'tall',.15],['church',.25,-.18,1.2,'spire',.14],['gothicHall',.12,.25,0,.2,.07,.07],['trees',[[-.2,.18],[-.3,.05],[.3,.05]],1]],
 'Hull':[['river',[[-.48,.25],[.48,.25]],.1],['deep',.05,.12,0],['suspension',-.22,.15,0,.3,.16],['church',.15,-.18,0,'central',.18],['trees',[[-.15,-.15],[.3,-.05]],1]],
 'Stoke':[['kiln',-.15,-.05,0],['kiln',-.02,-.1,0,1.1],['kiln',.12,-.02,0,.9],['kiln',-.05,.12,0],['hall',.2,.2,0,.16,'brick'],['trees',[[-.25,.2],[.25,-.2]],1]],
 'Exeter':[['church',0,0,0,'norman',.28],['trees',[[-.2,.18],[.2,.18],[-.22,-.15],[.22,-.15],[0,.25]],1]],
 'Ipswich':[['church',-.12,-.1,0,'tall',.16],['modern',.15,.08,0,.16,.07],['market',-.12,.15,0],['river',[[.0,.35],[.48,.3]],.06],['trees',[[.25,-.2],[-.3,.05]],1]],
 'Canterbury':[['church',0,0,0,'central',.3],['trees',[[-.22,.2],[.2,.2],[-.25,-.18],[.25,-.18],[0,.27]],1]],
 'Reading':[['church',-.12,-.05,0,'spire',.16],['keep',.18,.06,0,'rock'],['modern',.12,-.2,0,.14,.1],['river',[[-.48,.3],[.48,.28]],.05],['trees',[[-.25,.2],[.0,.2]],1]],
 'Milton Keynes':[['cows',0,.12,0],['modern',-.08,-.12,0,.2,.06],['church',.2,-.1,0,'none',.14],['trees',[[-.25,.15],[.25,.2],[.0,.3],[-.3,-.05],[.3,.05]],1]],
 'Preston':[['church',-.1,-.05,0,'tall',.18],['bus',.12,.15,0],['hall',.15,-.15,0,.16],['trees',[[-.25,.2],[-.28,-.2]],1]],
 'Carlisle':[['castle',0,-.02,0,1,'sand'],['church',.23,.22,0,'central',.16,'sand'],['trees',[[-.25,.2],[0,.28]],1]],
 'Belfast':[['river',[[-.1,-.48],[.1,.48]],.07],['titanic',.2,.1,0],['gantry',.25,-.18,0],['gantry',.12,-.3,0],['hall',-.23,-.08,0,.22,'white'],['trees',[[-.25,.22],[-.3,-.25],[.35,.3]],1]],
 'Derry/Londonderry':[['walls',-.09,0,0,.2],['hall',-.09,0,0,.14,'sand'],['river',[[.28,-.48],[.3,.48]],.08],['sBridge',.29,.05,0],['trees',[[.0,.3],[-.32,.25]],1]],
 'Dublin':[['river',[[-.48,.05],[.48,.05]],.07],['needle',-.02,-.12,0,.5],['footArch',.12,.08,0],['dome',.2,-.18,0,.05,'stone','copper',true],['church',-.25,-.2,0,'tall',.14],['trees',[[-.2,.22],[.05,.25],[.3,.25]],1]]
};
const LM_GENERIC=[['church',-.08,-.05,0,'spire',.16],['market',.15,.12,0],['trees',[[-.22,.18],[.22,-.15],[0,.25]],1]];
const lmMesh=[],PLAZAS=[],LM_REPORT={};
// build one plaza: returns its top height (for the label)
function buildPlaza(name,cx,cz,R){
 // coastal towns: slide the plaza inland until nearly all of it is on dry land, back from the cliff
 const ox=cx,oz=cz;for(let it=0;it<12;it++){let dx=0,dz=0,dry=0,wet=0;const low=Math.max(.08,groundY(cx,cz)-.3);for(let a=0;a<16;a++){const u=Math.cos(a*.3927)*R*.9,v=Math.sin(a*.3927)*R*.9;if(groundY(cx+u,cz+v)>low){dx+=u;dz+=v;dry++}else wet++}
  if(wet<2||!dry)break;cx+=dx/dry*.5;cz+=dz/dry*.5;const d=Math.hypot(cx-ox,cz-oz);const far=1.6*R;if(d>far){cx=ox+(cx-ox)/d*far;cz=oz+(cz-oz)/d*far;break}}
 PLAZAS.push({x:cx,z:cz,R});const k=R/.5,rot=hash(cx,cz)*Math.PI*.5-Math.PI*.25;
 let hi=groundY(cx,cz),lo=hi;for(let a=0;a<16;a++)for(const f of[.5,1]){const y=groundY(cx+Math.cos(a*.3927)*R*f,cz+Math.sin(a*.3927)*R*f);hi=Math.max(hi,y);lo=Math.min(lo,y)}
 const y0=Math.max(hi+.01,.12),dep=(y0-Math.min(lo,y0)+.5)/k;
 Object.assign(PLAZAS[PLAZAS.length-1],{rot,y:y0});
 LM.s=1;LM.F.compose(new THREE.Vector3(cx,y0,cz),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),rot),new THREE.Vector3(k,k,k));lmAt(0,0);
 // plinth: a thin stone edge over grassy sides (so it sits in the land rather than on a drum), lawn top, a paved ring walk and a kerb
 lmA('conc',new THREE.CylinderGeometry(.5,.5,.014,48,1,true).translate(0,.023,0));lmA('side',new THREE.CylinderGeometry(.497,.497+Math.min(.16,dep*.35),dep,48,1,true).translate(0,.017-dep/2,0));lmA('lawn',new THREE.CircleGeometry(.5,40).rotateX(-Math.PI/2).translate(0,.03,0));
 const rich=RICH.has(name);LM.rich=rich;
 lmA('path',new THREE.RingGeometry(.5-.012,.5,40).rotateX(-Math.PI/2).translate(0,.034,0));
 if(rich){LM.city={name,bins:{},q:[],meshes:[],x:cx,y:y0,z:cz,R,glob:LM.bins};LM.bins=LM.city.bins;roadRing();lmAt(0,0);lmPut('road')}else{lmA('path',new THREE.RingGeometry(.43,.47,40).rotateX(-Math.PI/2).translate(0,.032,0));plazaKit()}
 // landmarks in small towns are drawn larger so they still stand above the houses
 LM.s=clamp(1.75-.7*R,1,1.3);LM.y0=.03;
 const inv=new THREE.Matrix4().copy(LM.F).invert(),rep=[];
 const seen={};for(const it of(LANDMARKS[name]||LM_GENERIC)){const[f,...a]=it;const before={};for(const k in LM.bins)before[k]=LM.bins[k].length;K[f](...a);
  if(LM.city&&f!=='trees'&&f!=='pool'){if(f==='river'){const s0=LM.s;LM.s=1;lmAt(0,0);LM.s=s0;lmPut('river')}else{seen[f]=(seen[f]||0)+1;lmAt(a[0],a[1],a[2]);lmPut(seen[f]>1?f+seen[f]:f)}}
  // footprint of this landmark in the plaza frame (used by the layout check in testing)
  if(f==='river')rep.push(['~river',a[0],a[1]]);else if(f==='pool')rep.push(['~pool',...a]);else if(f!=='trees'&&f!=='tree'){const bb=new THREE.Box3(),v=new THREE.Vector3();if(LM.qbb){for(const c of LM.qbb)bb.expandByPoint(v.copy(c).applyMatrix4(inv));LM.qbb=null}for(const k in LM.bins)for(let i=before[k]||0;i<LM.bins[k].length;i++){const p=LM.bins[k][i].attributes.position;for(let j=0;j<p.count;j+=3){v.fromBufferAttribute(p,j).applyMatrix4(inv);bb.expandByPoint(v)}}rep.push([f,+bb.min.x.toFixed(3),+bb.min.z.toFixed(3),+bb.max.x.toFixed(3),+bb.max.z.toFixed(3),+bb.max.y.toFixed(3)])}}
 LM_REPORT[name]=rep;LM.y0=0;if(rich){richDetails(rep);LM.rich=false;LMC[name]=LM.city;LM.bins=LM.city.glob;LM.city=null}
 return{y:y0,x:cx,z:cz}}
// the zoom limit eases from 4.5 down to 1.4 when the view is centred on or near a town plaza, or 1.7 at a station, so the miniatures can be seen close up;
// it rises slowly again away from them, so the camera drifts back out rather than jumping
function zoomTick(){if(!PLAZAS.length)return;carTick(performance.now());lmNear();heroNear();updateSites();const t=controls.target;let e=1e9;for(const p of PLAZAS)e=Math.min(e,Math.hypot(t.x-p.x,t.z-p.z)-p.R);for(const s of SITES)if(s.group&&s.t!=='sol'&&s.t!=='on'&&s.t!=='off')e=Math.min(e,Math.max(.6,Math.hypot(t.x-s.x,t.z-s.z)-s.foot));// stations: a little further off than a town
 if(typeof HOME!=='undefined'&&HOME.g)e=Math.min(e,Math.hypot(t.x-HOME.x,t.z-HOME.z)-1.3);
 // the limit never moves the camera during the journey, and closing it leaves the view alone: the limit waits until the visitor zooms out
 const r=camera.position.distanceTo(t),u=clamp((e-.3)/1.5,0,1);let want=tKit()||(MACH.g&&FX.V&&FX.V.mach)||(TOUR.i>=0&&FX.V&&FX.V.near)?.2:1.4+3.1*u*u*(3-2*u);const md=controls.minDistance;if(TOUR.i>=0)want=Math.min(want,r);else if(TOUR.hold){if(r>=want)TOUR.hold=false;else want=r}controls.minDistance=want<md?want:md+(want-md)*.06;
 // Keep close views unchanged. At regional distances increase depth precision
 // so the sea surface does not show through low ground in horizontal stripes.
 const nr=clamp(r*.08,.06,.5+9.5*clamp((r-75)/65,0,1));
 if(Math.abs(nr-camera.near)>.01){camera.near=nr;camera.updateProjectionMatrix()}}
// substations that sit in a town centre move to the plaza's edge, so their lines and yards stay off it
function plazaNodes(){for(const n of nodeList)for(const p of PLAZAS){const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz);if(d<p.R+.35){const a=d>1e-3?Math.atan2(dz,dx):hash(n.x,n.z)*6.283;n.x=p.x+Math.cos(a)*(p.R+.4);n.z=p.z+Math.sin(a)*(p.R+.4)}}}
function finishPlazas(){for(const mk in LM.bins){const m=new THREE.Mesh(packNormals(merge(LM.bins[mk])),LMM[mk]);m.castShadow=m.receiveShadow=true;scene.add(m);lmMesh.push(m)}LM.bins={};
 for(const n in LMC){const C=LMC[n];for(const mk in C.bins){const m=new THREE.Mesh(packNormals(merge(C.bins[mk])),LMM[mk]);m.castShadow=m.receiveShadow=true;scene.add(m);lmMesh.push(m);C.meshes.push(m)}C.bins=null}}
