/* ---------- Staythorpe: four gas units beside the River Trent in Nottinghamshire ----------
 Drawn by script with the shared tools in sitekit.js. Lengths are in thousandths of the station's scale (the 1000-high
 chimneys stand for 75 m), x runs east along the row of units and +z faces south, towards the river.
 From the Environment Agency permit (EPR/VP3538XX/V005): four units, each with its own 75 m chimney and its own bank of low
 cooling towers built to avoid visible plumes; make-up water from the Trent; the Lincoln to Nottingham railway along the north.
 Where each building stands, the fields and the small fittings are illustrative, not surveyed.
   staythorpeSimple   levels the land when the map is built, and draws the simple model used from far away
   staythorpePaint    paints the yard, fields, railway bed, river banks and soft contact shadows
   staythorpeRiver    the moving water
   staythorpeShell, staythorpeBuildings, staythorpeEquipment   the shapes, in order of how close the camera must be */
const STAY={
 units:[-560,-230,100,430],stack:-620,
 // solid shapes that shade the ground and their neighbours: x, z, width, depth, height
 solids:[...[-560,-230,100,430].flatMap(x=>[[x,-70,250,240,215],[x,-380,172,232,390],[x,-620,92,92,300],[x+4,112,58,56,60],[x,330,236,104,66]]),
  [-585,565,230,84,78],[-505,612,74,92,78],[-110,568,110,82,58],[35,568,104,104,40],[165,568,104,104,40],[770,560,120,66,48],[750,-20,150,64,54]],
 yard:[[-800,-640],[-660,-728],[0,-742],[620,-738],[935,-700],[985,-400],[975,100],[968,430],[890,570],[700,655],[300,672],[-300,668],[-690,662],[-806,590],[-822,200],[-828,-300]],
 // roads: width, then corner points
 roads:[[46,[-765,440],[-765,530],[-900,600],[-1040,650],[-1070,770],[-1230,815],[-1420,800]],[54,[-765,-690],[-765,455],[915,455],[915,-690],[-765,-690]],[50,[-765,205],[915,205]],[42,[585,455],[585,730]]],
 rail:[[-1330,-775],[-900,-842],[0,-866],[1000,-832],[1750,-765],[2260,-690]],
 river:[[-1560,1400],[-1200,1262],[-700,1070],[-100,985],[480,930],[880,740],[1160,505],[1560,335],[2050,340],[2450,250]],half:95,
 // fields: colour, way the rows run, corners
 fields:[['206,186,112',.2,[-620,1245],[-40,1135],[60,1420],[-520,1540]],['122,158,74',1.3,[60,1125],[540,1070],[690,1340],[150,1420]],['196,178,118',-.5,[655,1035],[985,850],[1270,1150],[800,1330]],
  ['150,172,84',1.45,[1050,-640],[1490,-590],[1500,-190],[1060,-160]],['176,184,104',.1,[1060,-90],[1440,-110],[1400,170],[1065,330]],['134,164,80',.9,[1620,500],[2060,500],[2110,800],[1700,870]]],
 // where the lights stand that show from far away at night
 lights:[[-792,-200],[-792,330],[942,-200],[942,130],[-330,470],[265,470],[800,470]],
 S:null
};
// the river's centre line: x, z, half width, and the direction across it (towards the station)
function stayRiver(){
 if(STAY.S)return STAY.S;const n=96,c=new THREE.CatmullRomCurve3(STAY.river.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),S=[];
 for(let i=0;i<=n;i++){const t=i/n,p=c.getPointAt(t),d=c.getTangentAt(t),e=Math.min(t,1-t);S.push([p.x,p.z,STAY.half*(.62+.38*Math.min(1,e*5))*(1+.09*Math.sin(t*23)),d.z,-d.x])}
 return STAY.S=S;
}
const stayAt=(t,off)=>{const S=stayRiver(),[x,z,w,nx,nz]=S[Math.round(t*(S.length-1))];return[x+nx*off,z+nz*off,Math.atan2(nx,nz)]};
// nearest point on the river: how far away, and how far along
function stayNear(x,z){let b=1e9,k=0;const S=stayRiver();for(let i=0;i<S.length;i++){const d=(S[i][0]-x)**2+(S[i][1]-z)**2;if(d<b){b=d;k=i}}return[Math.sqrt(b),k/(S.length-1),S[k][2]]}
const stayInYard=(x,z,m=0)=>x>-830-m&&x<985+m&&z>-745-m&&z<672+m;

function staythorpeSimple(g,x,z,sc,w,d,em){
 const a=g.rotation.y,C=Math.cos(a),S=Math.sin(a),f=sc/1000,Y=Math.max(.13,groundY(x,z)),P=TERG.attributes.position;
 const local=(px,pz)=>{const dx=px-x,dz=pz-z;return[(dx*C-dz*S)/f,(dz*C+dx*S)/f]},old=new Map(),town=(px,pz)=>Math.min(1,...PLAZAS.map(q=>clamp((Math.hypot(px-q.x,pz-q.z)-q.R-.12)/.4,0,1)));
 // a flood plain is flat: level the yard, then a wide strip along the river that falls gently downstream
 const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST),R=Math.ceil(5/HST),ease=t=>t*t*(3-2*t),ends=[0,1].map(t=>{const[u,v]=stayAt(t,0);return groundY(x+(u*C+v*S)*f,z+(-u*S+v*C)*f)});
 for(let j=Math.max(0,cj-R);j<=Math.min(HH-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(HW-1,ci+R);i++){
  const n=j*HW+i,px=P.getX(n),pz=P.getZ(n);if(HB[n]<80)continue;const[u,v]=local(px,pz);
  const[r,t]=stayNear(u,v),fall=t<.45?ends[0]+(Y-ends[0])*ease(t/.45):Y+(ends[1]-Y)*ease((t-.45)/.55);
  let y=HY[n];const kr=town(px,pz)*(1-ease(clamp((r-270)/560,0,1)));y+=(fall-y)*kr;
  const ry=Math.hypot(Math.max(0,-830-u,u-1000),Math.max(0,-900-v,v-690)),ky=town(px,pz)*(1-ease(clamp((ry-150)/480,0,1)));y+=(Y-y)*ky;
  if(y!==HY[n]){old.set(n,HY[n]);HY[n]=y;P.setY(n,y)}
 }
 P.needsUpdate=true;TERG.computeVertexNormals();g.position.y=Y-.0305;
 const was=(px,pz)=>{const i=Math.floor((px-HM.x0)/HST),j=Math.floor((pz-HM.z0)/HST),u=(px-HM.x0)/HST-i,v=(pz-HM.z0)/HST-j,h=(a,b)=>{const n=hIdx(a,b);return old.has(n)?old.get(n):HY[n]};return h(i,j)*(1-u)*(1-v)+h(i+1,j)*u*(1-v)+h(i,j+1)*(1-u)*v+h(i+1,j+1)*u*v};
 siteHouses((px,pz)=>{const[u,v]=local(px,pz);return stayInYard(u,v,40)},(px,pz)=>{const e=groundY(px,pz)-was(px,pz);return Math.abs(e)>1e-4?e:0});
 SITE_KEEP.push((px,pz)=>{const[u,v]=local(px,pz);if(u<-1700||u>2600||v<-1050||v>1700)return false;return stayInYard(u,v,230)||stayNear(u,v)[0]<330||STAY.fields.some(F=>{let c=false;const Q=F.slice(2);for(let i=0,j=Q.length-1;i<Q.length;j=i++)if((Q[i][1]>v)!==(Q[j][1]>v)&&u<(Q[j][0]-Q[i][0])*(v-Q[i][1])/(Q[j][1]-Q[i][1])+Q[i][0])c=!c;return c})});
 // ---- the simple model: it goes when the detailed one arrives ----
 g.userData.n0=g.children.length;const U=v=>v*f,B=(mt,bx,by,bz,bw,bh,bd)=>g.add(mesh(rbox(U(bw),U(bh),U(bd),U(8)),mt,U(bx),.03+U(by),U(bz)));
 // the river, seen from far off
 {const Q=stayRiver(),pos=[],ix=[];Q.forEach(([u,v,h,nx,nz],i)=>{const k=Math.min(1,Math.min(i,Q.length-1-i)/9);for(const q of[1,-1]){const lu=u+nx*h*q*k,lv=v+nz*h*q*k;pos.push(U(lu),siteLand(x+(lu*C+lv*S)*f,z+(-lu*S+lv*C)*f)-g.position.y+.007,U(lv))}if(i){const o=2*i;ix.push(o-2,o-1,o,o-1,o+1,o)}});
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setIndex(ix);q.computeVertexNormals();if(q.attributes.normal.getY(20)<0){ix.reverse();q.setIndex(ix);q.computeVertexNormals()}const plain=q.toNonIndexed();plain.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(plain.attributes.position.count*2),2));g.add(mesh(plain,SM.water,0,0,0,false))}
 g.add(mesh(box(U(1760),.003,U(1340)),SM.conc2,U(75),.0306,U(-35),false));road(g,U(-765),U(205),U(915),U(205),U(50));road(g,U(-765),U(455),U(915),U(455),U(50));
 for(const u of STAY.units){B(SM.clad,u,0,-70,250,215,240);B(SM.roof,u,213,-70,252,8,242);B(SM.clad,u,215,-70,120,34,200);B(SM.clad,u,0,-380,172,390,232);B(SM.roof,u,388,-380,176,8,236);B(SM.conc,u,0,330,236,60,104);
  for(let i=0;i<4;i++)g.add(mesh(cyl(U(23),U(21),U(18),14),SM.conc2,U(u-84+i*56),.03+U(60),U(330)));stack(g,SM.clad,U(u),.03,U(STAY.stack),U(35),U(1000),1,SACC.gas);em(U(u),U(1000)+.03,U(STAY.stack),.3)}
 B(SM.white,-585,0,565,230,78,84);B(SM.conc2,750,0,-330,240,10,460);
 trees(g,[[-840,-420],[-846,60],[1010,-300],[1010,200],[330,600],[-260,600],[-840,420]].map(([p,q])=>[U(p),U(q)]),sc);
 return U(1000);
}

// ---------- the painted ground ----------
const STAYG={x:-1650,z:-1010,w:4200,d:2660};
function staythorpePaint(){
 // one picture for the yard and the land round it, a little finer than Pembroke's yard at full quality and smaller on lower settings
 const N=Q.lvl>=2?832:1664,cv=document.createElement('canvas'),q=N/STAYG.w;cv.width=N;cv.height=Math.round(STAYG.d*q);
 const c=cv.getContext('2d'),rnd=siteRnd,TAU=Math.PI*2;c.setTransform(q,0,0,q,-STAYG.x*q,-STAYG.z*q);c.lineCap=c.lineJoin='round';
 const{rect,blobby,line,stroke,soft}=siteBrush(c,q),Y=STAY.yard,river=()=>{c.beginPath();stayRiver().forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z))};
 // the flood plain: lusher grass along the water
 const wide=(col,w,blur)=>{c.save();c.shadowColor=col;c.shadowBlur=blur*q;c.shadowOffsetX=6000*q;c.translate(-6000,0);river();c.strokeStyle='#000';c.lineWidth=w;c.stroke();c.restore()};
 wide('rgba(142,168,84,.55)',430,170);
 // fields let the land's own texture show through; rows follow each field
 STAY.fields.forEach(([col,ang,...P],n)=>{const path=()=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};
  soft(`rgba(${col},.6)`,30,()=>{path();c.fill()});c.save();path();c.clip();const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;c.translate(cx,cz);c.rotate(ang);
  for(let i=-26;i<27;i++){c.fillStyle=i%2?'rgba(255,246,196,.13)':'rgba(58,74,26,.14)';c.fillRect(-420,i*16,840,8)}
  if(n!==4)for(let i=-3;i<4;i++){c.fillStyle='rgba(92,84,48,.2)';c.fillRect(-420,i*112,840,4);c.fillRect(-420,i*112+13,840,4)}c.restore();
  path();stroke('rgba(74,98,42,.55)',22)});
 // river banks: damp grass, mud, then dark water under the moving surface
 wide('rgba(84,108,48,.75)',2*STAY.half+74,34);wide('rgba(128,112,74,.9)',2*STAY.half+22,12);wide('rgba(52,92,92,1)',2*STAY.half-6,8);
 // railway: trodden edge, ballast and sleepers (the rails are drawn on top)
 line(STAY.rail,400);stroke('rgba(122,132,82,.5)',104);line(STAY.rail,400);stroke('#8f887c',64);line(STAY.rail,400);stroke('#a59d8f',50);c.setLineDash([7,13]);c.lineCap='butt';line(STAY.rail,400);stroke('#5b5149',40);c.setLineDash([]);c.lineCap='round';
 // the lane to the village, on a grassy verge
 line(STAY.roads[0].slice(1));stroke('rgba(132,146,86,.7)',74);
 // yard: worn grass thinning out, gravel with a ragged edge
 for(const[col,b]of[['rgba(136,142,88,.6)',130],['rgba(158,150,108,.75)',42]])soft(col,b,()=>{blobby(Y);c.fill()});
 blobby(Y);c.fillStyle='#aca794';c.fill();c.save();blobby(Y);c.clip();
 for(let i=0;i<9000;i++){c.fillStyle=['rgba(216,210,190,.34)','rgba(94,90,78,.25)','rgba(140,146,96,.24)'][i%3];const s=3+rnd(i)*6;c.fillRect(-840+1840*rnd(i+.3),-750+1430*rnd(i+.7),s,s*.8)}c.restore();
 for(let i=0;i<Y.length;i++){const A=Y[i],B=Y[(i+1)%Y.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(let t=0;t<L;t+=13){const r=rnd(i*97+t),f=t/L;c.fillStyle=r>.5?'rgba(112,134,70,.75)':'rgba(131,146,84,.7)';c.beginPath();c.ellipse(A[0]+(B[0]-A[0])*f+(rnd(t+i)-.5)*46,A[1]+(B[1]-A[1])*f+(rnd(t*3+i)-.5)*46,6+15*r,5+9*rnd(r),r*3,0,TAU);c.fill()}}
 // lawns along the front
 for(const P of[[[-700,490],[-400,486],[-396,640],[-690,640]],[[250,490],[400,486],[545,490],[548,634],[400,642],[250,636]],[[625,492],[690,490],[690,630],[628,634]]]){blobby(P);stroke('#d0cab8',9);c.fillStyle='#87a05a';c.fill();c.save();c.clip();for(let i=0;i<48;i++){c.fillStyle=i%2?'rgba(158,184,102,.28)':'rgba(82,112,50,.12)';c.fillRect(-720+i*32,470,16,200)}c.restore()}
 // concrete under each unit, cast in bays, and round its cooling towers
 for(const x of STAY.units)for(let i=0;i<4;i++){for(let j=0;j<10;j++){const r=rnd(x+i*7+j*31),t=174+r*17|0;rect(`rgb(${t+5},${t+3},${t-7})`,x-117+i*78,-658+j*84,76,82)}for(let j=0;j<2;j++){const t=176+rnd(x+i+j*9)*12|0;rect(`rgb(${t+5},${t+4},${t-4})`,x-106+i*71,298+j*66,69,64)}}
 // grid compound: stone chippings inside a kerb
 rect('#cdc8b9',750,-330,276,500);rect('#b9b6ad',750,-330,264,488);for(let i=0;i<1500;i++){const s=3+rnd(i+.1)*4;rect(i%2?'rgba(228,225,214,.55)':'rgba(96,95,90,.33)',622+256*rnd(i),-570+480*rnd(i+.5),s,s)}
 rect('#bcb8aa',100,568,264,126);rect('#b1ad9f',770,566,170,120);
 // roads: pale kerb, dark surface, wheel tracks, then dashes
 for(const[w,...P]of STAY.roads){line(P);stroke('#cbc6b6',w+13)}for(const[w,...P]of STAY.roads){line(P);stroke('#73767a',w)}
 for(const[w,...P]of STAY.roads){line(P);stroke('rgba(150,152,150,.22)',w*.62);line(P);stroke('rgba(115,118,122,1)',w*.2);c.setLineDash([24,30]);c.lineCap='butt';line(P);stroke('#e6e2d2',3.6);c.setLineDash([]);c.lineCap='round'}
 for(let i=0;i<6;i++)rect('#ece8da',-440,433+i*10,42,5.5);
 rect('#7c7e80',-290,576,190,150);for(const z of[522,630])for(let i=0;i<=6;i++)rect('#e8e4d6',-380+i*30,z,2.6,40);rect('#73767a',-290,490,40,40);
 // transformer bays
 for(const x of STAY.units){rect('#8d897d',x+4,112,120,80);rect('#c2beb0',x+4,112,112,72);rect('#99958a',x+4,112,100,60)}
 for(let i=0;i<60;i++){c.fillStyle=i%3?'rgba(66,62,54,.07)':'rgba(236,230,212,.09)';c.beginPath();c.ellipse(-760+1660*rnd(i+3),-640+1040*rnd(i+9),20+60*rnd(i),12+26*rnd(i+1),rnd(i)*3,0,TAU);c.fill()}
 // contact shadows: a wide soft one, then a tight dark one
 for(const[blur,al]of[[80,.34],[26,.42]])for(const[x,z,w,d,h]of STAY.solids)soft(`rgba(30,34,38,${al*Math.min(1,.45+h/400)})`,blur*Math.min(1,.35+h/300),()=>c.fillRect(x-w/2,z-d/2,w,d));
 // the river, railway and lane dissolve into the land where the dressed ground ends
 c.globalCompositeOperation='destination-out';for(const[x,z,r]of[[...STAY.river[0],620],[...STAY.river[9],620],[...STAY.rail[0],240],[...STAY.rail[5],330],[-1420,800,170]]){const g=c.createRadialGradient(x,z,r*(r>600?.3:.2),x,z,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)}
 c.globalCompositeOperation='source-over';
 const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.95,envMapIntensity:.05,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}

// ---------- the Trent ----------
const STAYT={value:0};
function staythorpeRiver(land){
 const S=stayRiver(),pos=[],uv=[],ix=[],n=8;let L=0;
 S.forEach(([x,z,w,nx,nz],i)=>{if(i)L+=Math.hypot(x-S[i-1][0],z-S[i-1][1]);for(let j=0;j<=n;j++){const q=1-2*j/n,a=x+nx*w*q,b=z+nz*w*q;pos.push(a,land(a,b)+5,b);uv.push(L,q);if(i&&j){const e=i*(n+1)+j,d=e-1,h=e-n-1,g=h-1;ix.push(g,h,d,h,e,d)}}});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
 if(geo.attributes.normal.getY(30)<0){ix.reverse();geo.setIndex(ix);geo.computeVertexNormals()}
 const m=new THREE.MeshStandardMaterial({color:0x3b686b,roughness:.24,envMapIntensity:.55,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 // colour deepens towards the middle; long ripples drift downstream and fade before they get finer than a pixel
 m.extensions={derivatives:true};m.onBeforeCompile=sh=>{sh.uniforms.uT=STAYT;sh.uniforms.uDark=U_NIGHT;sh.uniforms.uLen={value:L};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uT,uLen,uDark;varying vec2 vR;
float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{float e=abs(vR.y),px=fwidth(vR.x),near=1.-smoothstep(2.,9.,px),mid=1.-smoothstep(8.,40.,px);
 float broad=rn(vec2(vR.x*.006-uT*.12,vR.y*2.2)),s=rn(vec2(vR.x*.03-uT*.6,vR.y*13.))*.6+rn(vec2(vR.x*.075-uT*1.2,vR.y*27.+3.))*.4;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.36,.27),smoothstep(.5,1.,e+.12*(broad-.5)));
 diffuseColor.rgb*=1.+mid*.22*(broad-.5)*(1.-e*.5);
 diffuseColor.rgb+=near*(.075*smoothstep(.62,.78,s)-.02*smoothstep(.45,.25,s));
 diffuseColor.rgb*=1.-.42*uDark;
 diffuseColor.a*=(1.-smoothstep(.86,1.,e))*smoothstep(90.+130.*broad,760.,vR.x)*smoothstep(90.+130.*broad,760.,uLen-vR.x)*.94;}`)};
 const w=new THREE.Mesh(geo,m);w.receiveShadow=true;w.name='Trent';return w;
}

// colours: sage cladding and warm cream, to tell it apart from Pembroke's slate blue
const STAYC={foot:0x5a605a,low:0x5f7568,mid:0x8ea294,pale:0xc6cfc0,cream:0xdcd8c8,roof:0xa3aca5,trim:0xe4e1d4,ink:0x3a4543,steel:0x9aa5a3,conc:0xb6b1a3,yellow:0xd0a13c,galv:0xb9c0be,pipe:0xc6cac2,green:0x5e8168};

function staythorpeShell(K){
 const C=STAYC,rnd=siteRnd;
 for(const x of STAY.units){
  // turbine hall: a crisp box with a parapet and a raised rooflight along its length
  K.wall(x,-70,250,240,8,0,[[26,C.foot],[92,C.low],[158,C.mid],[212,C.pale]]);
  K.add(K.skin([[210,x,-70,128,123,9],[221,x,-70,128,123,9],[221,x,-70,122,117,7],[213,x,-70,121,116,6]]),C.trim);
  K.block(x,212,-62,116,38,196,C.cream,1,6,5);K.block(x,249,-62,126,6,206,C.roof,2,6,2);
  // lower annexe along the front, with a sloping roof
  K.block(x-44,0,58,150,74,36,C.low,1,5,2);K.add(new THREE.BoxGeometry(158,5,44).rotateX(.24).translate(x-44,78,59),C.roof,2);
  // boiler: a tall plain casing, a paler crown, and an open deck on top
  K.wall(x,-380,172,232,10,0,[[26,C.foot],[128,C.low],[262,C.mid],[372,C.pale]]);
  K.add(K.skin([[370,x,-380,90,120,10],[380,x,-380,90,120,10],[380,x,-380,84,114,8],[374,x,-380,83,113,8]]),C.trim);
  K.block(x,374,-420,110,38,108,C.cream,1,10,5);
  // hot gas crosses from turbine to boiler, widening as it goes
  K.duct([[-272,x,170,80,122,8],[-240,x,140,66,88,8],[-184,x,118,48,56,8]],C.steel);
  // air intake: a filter house on the back of the hall roof, with a sloping hood
  K.block(x,268,-162,206,66,74,C.pale,1,8,5);K.block(x,216,-162,168,54,54,C.steel,0,6,2);K.add(new THREE.BoxGeometry(214,6,92).rotateX(-.2).translate(x,342,-160),C.trim);
  // flue to the chimney
  K.duct([[-598,x,110,28,70,10],[-552,x,136,54,96,10],[-494,x,168,72,126,10]],C.steel);
  K.tube(x,0,-620,58,54,18,C.conc,20);K.tube(x,16,-620,42,36,150,0x8b9791,20,0,true);K.tube(x,165,-620,36,34,640,0xc9cdc4,20,0,true,5);K.tube(x,804,-620,34,33,124,0xb3b9b2,20,0,true);
  K.tube(x,926,-620,33.5,33.5,66,0x4a5353,20,0,true);K.ring(x,993,-620,32,4,0x343c3a);K.add(new THREE.CircleGeometry(31,20).rotateX(-Math.PI/2).translate(x,984,-620),0x171b1a);
  for(const h of[420,770])K.tube(x,h,-620,49,49,5,0x7e8986,20);
  // transformer
  K.block(x+4,8,112,62,42,38,C.green,0,6,4);
  // cooling towers: basin, dark air inlets, pale casing, and a fan in each cell
  K.block(x,0,330,240,12,108,C.conc,0,5,3);K.block(x,11,330,222,26,90,C.ink,0,3,1);K.block(x,34,330,232,24,100,C.cream,1,5,2);K.block(x,57,330,236,5,104,C.trim,0,5,2);
  for(let i=0;i<4;i++){K.tube(x-84+i*56,61,330,21,24,20,C.pale,18,0,true);K.add(new THREE.CircleGeometry(22.5,18).rotateX(-Math.PI/2).translate(x-84+i*56,74,330),C.ink)}
 }
 // offices with planted roofs, control building beside the grid compound
 for(const[x,z,w,d]of[[-585,565,230,84],[-505,612,74,92]]){K.block(x,0,z,w,76,d,C.cream,0,10,4);K.block(x,74,z,w+8,6,d+8,C.trim,0,12,2);K.add(K.skin([[80,x,z,w/2-6,d/2-6,8],[83,x,z,w/2-10,d/2-10,8]]),0x7f9a55)}
 K.block(750,0,-20,150,50,64,C.mid,1,8,4);K.block(750,49,-20,158,6,72,C.roof,2,8,2);
 // water treatment house and two round settling tanks; gas reception
 K.wall(-110,568,110,82,8,0,[[16,C.foot],[52,C.mid]]);K.block(-110,51,568,118,7,90,C.roof,2,8,2);
 for(const x of[35,165]){K.tube(x,0,568,51,51,36,C.conc,28,0,true);K.add(new THREE.RingGeometry(46,52,28).rotateX(-Math.PI/2).translate(x,36,568),C.trim);K.add(new THREE.CircleGeometry(47,28).rotateX(-Math.PI/2).translate(x,28,568),0x5f8f8a,4)}
 K.block(770,0,560,120,44,66,C.mid,1,8,4);K.block(770,43,560,126,6,72,C.roof,0,8,2);
 // low flood banks either side of the river
 const S=stayRiver();for(const side of[1,-1]){const prof=[[112,-3],[140,8],[160,9],[196,-3]],p=[],ix=[];let n=0;
  S.forEach(([x,z,w,nx,nz],i)=>{if(i<9||i>S.length-10)return;const e=Math.min(1,(i-9)/6,(S.length-10-i)/6);prof.forEach(([o,h])=>{const a=x+nx*(o+w-95)*side,b=z+nz*(o+w-95)*side;p.push(a,K.land(a,b)+(h<0?h:h*e*(.75+.5*rnd(i*3+side))-3*(1-e)),b)});if(n)for(let j=0;j<3;j++){const a=(n-1)*4+j,b=a+1,c=a+4,d=c+1;side>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}n++});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(41)<0){ix.reverse();g.setIndex(ix);g.computeVertexNormals()}K.add(g,0x64803f,-1)}
 // river intake: pump house on the bank, screens in the water
 {const[x,z,ry]=stayAt(.55,136),[a,b]=stayAt(.55,86);STAY.pump=[x,z,ry,a,b];const y=K.land(x,z),put=(g,u,h,v,col,k=0)=>K.add(g.translate(u,h,v).rotateY(ry).translate(x,y,z),col,k);
  put(new THREE.BoxGeometry(118,20,84),0,4,4,C.conc);put(new THREE.BoxGeometry(92,44,54),0,34,10,0xa9765a);put(new THREE.BoxGeometry(102,6,64),0,58,10,C.roof,2);put(new THREE.BoxGeometry(104,16,30),0,2,-50,C.conc)}
 // bridge for the pipes from the pump house to the cooling towers
 for(const q of[-1,1])K.pipe([[STAY.pump[0]+q*12,14,STAY.pump[1]+30*-1],[545+q*12,14,700],[545+q*12,14,520],[545+q*12,-12,490]],8,0x6f8f8c,24,8);
 // fields: hedges, with a tree here and there
 STAY.fields.forEach((F,i)=>{const P=F.slice(2);K.hedge([...P,P[0]].slice(0,i===4?3:5),i*400,.06,15)});
 // willows and alders by the water, thicker where the river leaves the scene
 let t=0;for(let i=4;i<S.length-3;i++){const[x,z,w,nx,nz]=S[i],end=i<17||i>S.length-18;for(const side of[1,-1])for(let j=0;j<(end?2:1);j++){t++;if(rnd(t+.1)>(end?.92:side>0?.13:.34))continue;const o=side*(w+(end?16:118)+(end?150:70)*rnd(t+.3)),a=x+nx*o,b=z+nz*o;if(stayInYard(a,b,60)||Math.hypot(a-STAY.pump[0],b-STAY.pump[1])<130)continue;(rnd(t+.6)<.55?K.willow:K.tree)(a,b,.66+.5*rnd(t+.8),t+900)}}
 // screening woods west and east of the yard, and where the railway fades out
 const clear=(x,z)=>!stayInYard(x,z,34)&&!(z<-745&&Math.abs(z+850)<62)&&!(x<-800&&z>520&&z<900)&&stayNear(x,z)[0]>250;
 for(const[cx,cz,rx,rz,n]of[[-900,-470,46,200,7],[-905,300,50,150,6],[1020,-430,26,250,5],[1030,420,60,110,6],[760,730,130,50,6],[200,740,330,34,7],[-420,745,300,40,8],[-1250,-690,120,60,8],[-1240,-880,110,50,6],[2080,-620,170,80,9],[2100,-830,170,60,7],[1420,430,90,60,5]])
  for(let i=0;i<n;i++){t++;const a=rnd(t)*6.28,r=Math.sqrt(rnd(t+.4)),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(!clear(x,z))continue;K.tree(x,z,.6+.55*rnd(t+.8),t);if(i%2)K.bush(x+36*Math.cos(a*3),z+30*Math.sin(a*3),12+7*rnd(t),t)}
 K.hedge([[-700,690],[-300,700],[300,702],[520,696]],5000,.04,14);K.hedge([[-1040,-770],[-300,-792],[620,-788],[1040,-764]],5400,.03,14);
 for(const[x,z]of[[-660,505],[-420,520],[300,520],[470,560],[520,620],[330,625],[655,520],[660,610]])K.tree(x,z,.56,x+z);
}

// ---------- closer: glazing, doors, plant on the roofs, the grid compound, the rails ----------
function staythorpeBuildings(K){
 const C=STAYC,rnd=siteRnd,digit=[,'bc','abged','abgcd','fgbc'],lampC=0xfff0c8;
 STAY.units.forEach((x,i)=>{
  // hall: tall glazing in the front, roller door, unit number, lit rooflight
  K.panes(x-30,150,51,170,58,7,2,'z',i*17,.7);K.bar(x+82,50,51,66,92,5,C.trim);for(let j=0;j<8;j++)K.bar(x+82,10+j*10.8,54.5,57,9,3,j===5?0x7f9890:0xc9ccc2);K.block(x+82,98,62,76,5,26,C.yellow,0,4,2);
  for(const q of[-1,1])K.panes(x+q*59,233,-62,170,22,8,1,'x',i*9+q,.75*q);K.panes(x-44,40,77,128,24,6,1,'z',i*23+5,.6);
  for(let j=0;j<3;j++)K.bar(x-44+(j-1)*44,16,77.5,26,24,3,C.ink);
  const s=7,dx=x+86,dy=160;K.bar(dx,dy,51,26,36,3,C.low);for(const[k,a,b,w,h]of[['a',0,2,2*s,3],['g',0,0,2*s,3],['d',0,-2,2*s,3],['f',-1,1,3,2*s],['b',1,1,3,2*s],['e',-1,-1,3,2*s],['c',1,-1,3,2*s]])if(digit[i+1].includes(k))K.bar(dx+a*s,dy+b*s,53.5,w,h,3,0xf1efe4);
  for(const q of[-1,1])for(let j=0;j<3;j++){K.tube(x+q*92,213,-130+j*56,9,9,10,C.steel,10);K.tube(x+q*92,223,-130+j*56,13,10,5,C.trim,12)}
  // filter house louvres on three sides
  for(const q of[-1,1])for(let j=0;j<5;j++)K.bar(x+q*104,280+j*10,-162,4,4,64,j%2?C.trim:C.steel);for(let j=0;j<5;j++)K.bar(x,280+j*10,-124,190,4,4,j%2?C.trim:C.steel);
  // boiler: outside steel frame, cross bracing, galleries, doors
  for(const q of[-1,1]){for(const z of[-488,-416,-344,-272]){K.bar(x+q*90,186,z,6,372,7,C.steel)}for(const y of[100,196,292])K.bar(x+q*90,y,-380,6,5,220,C.steel);
   K.rod([x+q*92,100,-416],[x+q*92,196,-344],2.2,C.steel,4);K.rod([x+q*92,196,-344],[x+q*92,292,-416],2.2,C.steel,4);K.bar(x+q*88,334,-380,3,44,150,C.ink);for(let j=0;j<5;j++)K.bar(x+q*90,316+j*9,-380,4,3.4,148,C.steel)}
  // steam drum on the open deck, vents, valves
  K.add(new THREE.CylinderGeometry(16,16,140,14).rotateZ(Math.PI/2).translate(x,404,-318),C.pipe);for(const q of[-1,1]){K.add(new THREE.SphereGeometry(16,12,8).scale(.6,1,1).translate(x+q*70,404,-318),C.pipe);K.bar(x+q*44,384,-318,10,20,28,C.steel)}
  for(const q of[-1,0,1]){K.tube(x+q*36,411,-432,9,9,34,C.pipe,12);K.tube(x+q*36,445,-432,12,12,5,C.steel,12)}
  K.pipe([[x-56,404,-318],[x-80,404,-318],[x-80,404,-240],[x-80,300,-240],[x-80,230,-196]],6,C.trim,14);
  for(const[z,y,w,h]of[[-206,124,120,130],[-250,148,146,190]]){K.bar(x,y+h/2-4,z,w-14,8,7,0x7b8783);for(const q of[-1,1])K.bar(x+q*(w/2-4),y,z,8,h-12,7,0x7b8783)}
  // transformer: fins, bushings, blast walls, overhead connection to the compound
  for(const q of[-1,1]){for(let j=0;j<5;j++)K.bar(x+4+q*39,30,98+j*7,13,34,3,0x51745a);K.block(x+4+q*60,0,112,7,60,76,C.conc,0,2,2)}
  for(let j=-1;j<2;j++){K.tube(x+4+j*18,50,120,3,2.1,24,0xa9674c,8);for(let k=0;k<3;k++)K.tube(x+4+j*18,54+k*6,120,5.2,5.2,2,0xa9674c,8)}
  // cooling towers: inlet slats, cell divisions, fan blades, header pipe from the condenser
  for(const q of[-1,1]){for(let j=0;j<3;j++)K.bar(x,16+j*7,330+q*47,220,2,5,C.steel,0,0,q*.5);for(let j=0;j<=4;j++)K.bar(x-112+j*56,24,330+q*48,5,28,6,C.trim)}
  for(let j=0;j<4;j++){const a=x-84+j*56;for(let k=0;k<3;k++)K.bar(a,76,330,41,1.6,5,C.steel,0,k*1.047+j);K.tube(a,75,330,4,3,5,C.trim,8)}
  K.pipe([[x-60,14,76],[x-60,14,150],[x-60,-10,172]],9,0x7f9b96,18);K.pipe([[x-60,-10,240],[x-60,14,256],[x-60,14,284]],9,0x7f9b96,12);
 });
 // offices, treatment house, control building, gas reception
 for(let f=0;f<2;f++){K.panes(-600,25+f*32,608,150,20,8,1,'z',f*9+3,.75);K.panes(-585,25+f*32,522,200,20,10,1,'z',f*9+40,-.7);K.panes(-505,25+f*32,659,58,20,3,1,'z',f*5+60,.8);K.panes(-467,25+f*32,612,70,20,4,1,'x',f*5+70,.8);K.panes(-701,25+f*32,565,66,20,3,1,'x',f*5+80,-.8)}
 for(let j=0;j<5;j++)K.bar(-672+j*34,87,555,27,2.5,40,0x2f4d73,4,0,.22);
 K.panes(-110,30,610,84,16,5,1,'z',120,.6);K.bar(-54,22,568,3,36,24,C.trim);K.panes(750,28,13,120,16,6,1,'z',130,.6);K.bar(700,20,-53,22,36,3,C.trim);K.panes(770,25,594,84,16,4,1,'z',140,.5);
 for(const x of[35,165]){K.bar(x,41,568,104,3,9,C.steel);K.tube(x,20,568,5,5,24,C.steel,10);for(const q of[-1,1])K.bar(x,48,568+q*5,104,1.6,1.4,C.yellow)}
 for(let j=0;j<3;j++){K.add(new THREE.CylinderGeometry(8,8,56,12).rotateX(Math.PI/2).translate(735+j*32,16,626),j%2?C.yellow:C.pipe)}
 // yellow gas main along the front of the units
 K.pipe([[735,16,598],[700,16,598],[700,16,482],[700,-8,470]],5,C.yellow,14);K.pipe([[700,-8,180],[700,26,166],[-700,26,166],[-700,26,40],[-700,-6,30]],6,C.yellow,18);for(let j=0;j<=12;j++)K.bar(-690+j*115,12,166,6,24,6,C.conc);
 for(const x of STAY.units)K.pipe([[x+118,26,166],[x+118,26,90],[x+118,70,64],[x+118,70,50]],4.5,C.yellow,14);
 // grid compound: gantries across, busbars along, rows of switchgear
 for(const z of[-540,-430,-320,-210,-120]){for(const x of[645,750,855]){for(const s of[-1,1])K.rod([x,3,z+s*10],[x,96,z+s*2],2.5,C.galv,5);K.bar(x,50,z,3,3,13,C.galv)}K.bar(750,98,z,222,4,9,C.galv);K.bar(750,106,z,222,3,3,C.galv);for(let j=0;j<10;j++)K.bar(650+j*22,102,z,2,9,2,C.galv,0,0,0)}
 for(const x of[676,700,724,776,800,824]){K.rod([x,92,-540],[x,92,-120],1.8,0xd6d9d2,5);for(const z of[-485,-375,-265,-165]){K.bar(x,14,z,5,24,5,C.galv);K.tube(x,26,z,3.4,2.4,24,0xa9674c,7);K.rod([x,50,z],[x,92,z+22],1.6,0x8f5a45,4)}}
 for(const z of[-485,-265])for(const x of[700,800])K.block(x,3,z+40,56,24,20,C.pale,0,4,3);
 // conductors from each transformer rise to the compound, over the road-side gantry
 for(const[i,x]of STAY.units.entries())for(let j=-1;j<2;j++)K.rod([x+4+j*18,74,120],[x+4+j*18,96+i*4,146],1.3,0x8f9a96,4);
 for(let j=0;j<3;j++)K.rod([-600+j*4,97,146+j*7-7],[640,108,146+j*7-7],1.4,0xb9beb6,4);for(const x of[-690,-395,-65,265,600])for(const s of[-1,1])K.rod([x,3,146+s*13],[x,112,146+s*9],2.4,C.galv,5);for(const x of[-690,-395,-65,265,600])K.bar(x,112,146,4,4,30,C.galv);
 for(let j=0;j<3;j++)K.rod([640,108,146+j*7-7],[700+j*24,100,-118],1.4,0xb9beb6,4);
 // railway: two rails, and a pair of coaches passing
 {const c=new THREE.CatmullRomCurve3(STAY.rail.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),L=[];for(let i=5;i<=54;i++){const t=i/60,p=c.getPointAt(t),d=c.getTangentAt(t);L.push([p.x,p.z,d.z,-d.x])}
  for(const s of[-12,12])for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],p=[a[0]+a[2]*s,a[1]+a[3]*s],q=[b[0]+b[2]*s,b[1]+b[3]*s];K.rod([p[0],K.land(...p)+8,p[1]],[q[0],K.land(...q)+8,q[1]],2,0x9b9690,4)}
  for(const t of[.36,.413]){const p=c.getPointAt(t),d=c.getTangentAt(t),ry=Math.atan2(-d.z,d.x),y=K.land(p.x,p.z)+10,put=(g,col,k=0)=>K.add(g.rotateY(ry).translate(p.x,y,p.z),col,k);
   put(K.skin([[6,0,0,100,17,5],[20,0,0,100,18,5],[34,0,0,100,17.5,5],[42,0,0,97,13,6],[44,0,0,94,8,5]]),0x4d6d86);put(K.skin([[19,0,0,100.6,18.6,5],[25,0,0,100.6,18.6,5]],false),0xe9e4d2);for(const q of[-1,1])for(let j=0;j<8;j++)put(new THREE.BoxGeometry(17,9,1.2).translate(-80+j*23,31,q*18),0x33484f,5.4);
   for(const q of[-66,66])put(new THREE.BoxGeometry(34,8,24).translate(q,2,0),0x2d3432)}}
 // straw bales in the cut field
 for(let i=0;i<11;i++){const u=rnd(i+.3),v=rnd(i+.8),x=720+430*u+60*v,z=960+260*v-40*u,y=K.land(x,z);K.add(new THREE.CylinderGeometry(13,13,20,12).rotateX(Math.PI/2).rotateY(rnd(i)*3).translate(x,y+13,z),0xd9c078)}
 // light after dark
 for(const[x,z,s]of[[-700,232,1],[-395,232,1],[-65,232,1],[265,232,1],[600,232,1],[-600,430,-1],[-65,430,-1],[430,430,-1],[800,430,-1],[942,-200,0],[942,130,0],[-792,-200,2],[-792,330,2],[-330,510,3],[-250,510,3]])K.lamp(x,z,s);
 // pump house: door, windows with a sill, lamp over the door, and a rack that keeps weed out of the pumps
 {const[x,z,ry]=STAY.pump,y=K.land(x,z),put=(w,h,d,u,v,q,col,k=0)=>K.add(new THREE.BoxGeometry(w,h,d).translate(u,v,q).rotateY(ry).translate(x,y,z),col,k);
  for(const u of[-28,0,28]){put(17,20,2,u,36,-17.5,0x33484f,u?5.6:5.2);put(21,3,4,u,24.5,-18,C.trim)}put(17,30,2,-22,29,37.5,0x54707a);put(22,3,5,-22,46,38.5,lampC,6);put(24,16,2,18,36,37.5,0x33484f,5.7);
  for(let i=0;i<13;i++)put(2,20,2,-46+i*7.7,6,-66,C.ink);put(98,3,4,0,16,-66,C.yellow)}
 for(const x of STAY.units){K.bar(x+82,106,74,40,3,4,lampC,6);K.pool(x+82,94,86,7,[.55,.38,.17]);K.wash(x-20,86,56,220,120);K.pool(x,330,150,8,[.26,.22,.14]);K.wash(x,378,-262,150,34,0,[.2,.16,.09]);
  const g=new THREE.CylinderGeometry(37,41,330,16,3,true).translate(x,205,-620).toNonIndexed(),p=Array.from(g.attributes.position.array),k=[];for(let j=1;j<p.length;j+=3){const f=Math.max(0,1-(p[j]-40)/330)**1.6;k.push(.42*f,.3*f,.15*f)}K.glow.push([p,k]);K.pool(x+165,-380,120,8,[.34,.24,.11])}
 K.pool(750,-330,200,8,[.22,.24,.24]);{const[x,z]=STAY.pump;K.pool(x,z,130,16,[.42,.3,.14])}
}

// ---------- closest: rails, ladders, fences, vehicles, people, animals ----------
function staythorpeEquipment(K){
 const C=STAYC,rnd=siteRnd,Y=C.yellow;
 STAY.units.forEach((x,i)=>{
  K.rail([[x-82,380,-268],[x+82,380,-268],[x+82,380,-492],[x-82,380,-492],[x-82,380,-268]],15,Y,44);
  // zigzag stair on the east side of the boiler
  {let y=4,z=-290;for(let f=0;f<6;f++){const s=f%2?-1:1,z1=z+s*-84,y1=y+62;for(const q of[0,18])K.rod([x+98+q,y,z],[x+98+q,y1,z1],1.7,C.steel,4);for(let j=1;j<9;j++)K.bar(x+107,y+62*j/9,z+(z1-z)*j/9,18,1.8,8,C.galv);K.rod([x+117,y+15,z],[x+117,y1+15,z1],1.3,Y,4);K.bar(x+107,y1,z1-s*9,22,3,20,C.steel);y=y1;z=z1}for(const z of[-284,-380])K.bar(x+117,190,z,4,380,4,C.steel)}
  for(const h of[425,775]){for(const f of[8,15])K.ring(x,h+f,-620,48,1.4,Y,16);for(let j=0;j<10;j++){const a=j*.628;K.bar(x+48*Math.cos(a),h+8,-620+48*Math.sin(a),2,15,2,Y)}}
  for(const q of[-6,6])K.bar(x+41,560,-620+q,2,880,2,C.steel);for(let j=0;j<42;j++)K.bar(x+41,130+j*21,-620,2,2,12,C.steel);
  for(const q of[-121,121])K.tube(x+q,0,53,2.4,2.4,210,C.trim,6,0,true);
  // walkway round the fans, and steps up to it
  K.rail([[x-116,62,282],[x+116,62,282],[x+116,62,378],[x-116,62,378],[x-116,62,282]],12,Y,38);for(let j=0;j<7;j++)K.bar(x+128+(6-j)*7,6+j*9,330,8,2,18,C.steel);for(const q of[-9,9])K.rod([x+172,6,330+q],[x+122,72,330+q],1.3,Y,4);
  if(i<3)K.pipe([[x+90,120,-460],[x+150,120,-460],[x+150,8,-460]],6,0x7f9b96,14);
 });
 K.fence([[-420,684],[300,690],[545,686]]);K.fence([[625,684],[720,668],[905,580],[988,430],[996,-400],[948,-712],[620,-756],[0,-760],[-670,-744],[-818,-650],[-845,-300],[-838,200],[-828,480]]);
 K.fence([[612,-582],[888,-582],[888,-76],[612,-76],[612,-582]],24);
 for(const x of[35,165])K.ring(x,48,568,49,1.2,Y,24);
 // vehicles: a full car park, a lorry at the cooling towers, a tanker leaving
 const cols=[0xd8dad6,0xa4473b,0x3f6d91,0x2f3a42,0xe5e2d6,0x7f8f86];for(const[z,n]of[[522,1],[630,8]])for(let j=0;j<6;j++)if((j*3+n)%5)K.car(-365+j*30,z,cols[(j*5+n)%6],Math.PI/2);
 K.car(-240,192,0xe9e7dc);K.car(300,468,0x3f6d91,Math.PI);K.car(902,-40,0xa4473b,Math.PI/2);K.lorry(120,443,C.yellow,0xd9d8cc,0);K.lorry(-120,218,0xe9e7dc,0x6d8f7c,Math.PI);
 for(const[x,z,v]of[[-330,250],[-318,258],[160,246,0xd6e04a],[-520,522,0x5d7da0],[-420,585,0xb5564a],[100,470],[640,300,0xd6e04a],[250,130],[-80,140,0xd6e04a],[720,-60]])K.person(x,z,2,0,v);
 for(const[x,z,c]of[[-700,-560,0x5f8794],[-700,-480,0xb8613f],[955,-560,0x7f9a6a]])K.block(x,3,z,30,32,62,c,1,2,2);
 // gravel path along the flood bank, an angler, cattle in the meadow
 {const[x,z,ry]=stayAt(.37,104),y=K.land(x,z)+4;K.person(x,z,y,0,0x5d7da0);K.rod([x,y+17,z],[...stayAt(.37,40).slice(0,1),y+34,stayAt(.37,40)[1]],.7,0x4a3a2c,4);K.block(x+16,y,z+3,12,8,9,0x5a7a4a,0,2,1);K.add(new THREE.ConeGeometry(26,24,7).scale(1,.7,1).translate(x-40,y+14,z-10),0x54724a)}
 for(let i=0;i<9;i++){const x=1110+280*rnd(i+.2),z=-40+250*rnd(i+.7),y=K.land(x,z),ry=rnd(i)*6,col=[0x5b3d2c,0xefe9dc,0x2f2b29][i%3],put=(g,c)=>K.add(g.rotateY(ry).translate(x,y,z),c);put(K.skin([[7,0,0,10,4.4,3],[13,0,0,11,5,3],[17,0,0,9.5,3.4,2]]),col);put(new THREE.BoxGeometry(6,6,5).translate(13,15,0),col);for(const a of[-7,7])for(const b of[-3,3])put(new THREE.BoxGeometry(2,8,2).translate(a,4,b),0x3a2f29)}
 // rowing boat moored by the reeds; two swans
 {const[x,z,ry]=stayAt(.3,58),y=K.land(x,z)+5,g=K.skin([[0,0,0,18,6,5],[6,0,0,22,9,7],[8,0,0,22,9,7],[8,0,0,20,7,6],[3,0,0,17,5,4]]);K.add(g.rotateY(ry+1.2).translate(x,y,z),0x7a4f36)}
 for(const[t,o]of[[.62,-20],[.632,8]]){const[x,z]=stayAt(t,o),y=K.land(x,z)+6;K.add(new THREE.IcosahedronGeometry(6,1).scale(1.4,.7,.9).translate(x,y+2,z),0xf6f4ec);K.rod([x+7,y+3,z],[x+10,y+14,z],1.3,0xf6f4ec,5);K.add(new THREE.IcosahedronGeometry(2,0).translate(x+11.5,y+14,z),0xf6f4ec)}
 // reeds along both edges of the river
 const S=stayRiver();for(let i=7;i<S.length-7;i++)for(const side of[1,-1])for(let j=0;j<3;j++){const n=i*17+j*3+side;if(rnd(n)<.45)continue;const[x,z,w,nx,nz]=S[i],o=side*(w-5+12*rnd(n+.2)),u=(rnd(n+.4)-.5)*36,a=x+nx*o-nz*u,b=z+nz*o+nx*u;if(Math.hypot(a-STAY.pump[0],b-STAY.pump[1])<90)continue;const y=K.land(a,b);for(let q=0;q<4;q++){const h=11+13*rnd(n+q*.17);K.add(new THREE.ConeGeometry(1.5,h,3).rotateZ((rnd(n+q)-.5)*.35).translate(a+(rnd(n*3+q)-.5)*17,y+h/2,b+(rnd(n*5+q)-.5)*9),[0x8b9a4a,0x9c9a55,0x6d8a42,0x7d9246][q],-1)}}
 for(let i=0;i<50;i++){const x=i<25?-700+300*rnd(i):260+280*rnd(i),z=495+140*rnd(i+.5);K.add(new THREE.IcosahedronGeometry(1.8+1.8*rnd(i+.2),0).translate(x,4.5,z),[0xe3c75c,0xe9e4d2,0xc77f8e,0x7f9f4e][i%4])}
}

function prepareStaythorpe(s,parts){
 // only the coloured chimney bands go through the shared mesh, so they keep the colour the visitor sees for gas
 const bands=merge(STAY.units.map(x=>new THREE.CylinderGeometry(36.5,37,84,24).translate(x,862,STAY.stack)));bands.scale(.001,.001,.001);parts.push(['fuel',bands]);
 const p=sitePlace(s,STAY.solids,[['buildings',24,staythorpeBuildings,true],['equipment',14,staythorpeEquipment,false]]);
 p.tick=()=>{STAYT.value=RM()?0:performance.now()/1e3%3600};
 const g=siteGroup(p,'Staythorpe site'),G=STAYG,ground=new THREE.Mesh(siteSheet(p.land,G.x,G.z,G.w,G.d,70,44,3),staythorpePaint());ground.receiveShadow=true;ground.renderOrder=-2;
 const water=staythorpeRiver(p.land);water.renderOrder=-1;g.add(ground,water);siteLayer(p,g,staythorpeShell,true);HEROS.meshes.push(...g.children);
}
