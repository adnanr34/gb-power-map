/* ---------- the gas family: parts shared by gas stations that are drawn by script ----------
 Each part is drawn round 0, 0 in thousandths of a station's scale and set in place with K.turn (sitekit.js), so a station's own
 file only holds its layout. `lv` is how close the camera is: 0 the shapes, 1 doors, glazing and pipes, 2 rails, ladders and stairs.
   gkBoiler   heat-recovery boiler in its tall casing, chimney end towards -z       gkStack   steel chimney
   gkIntake   stepped air-intake hoods over the turbine hall                        gkHall    clad hall with parapet
   gkTrafo    transformer between blast walls, bushings towards -z                  gkTank    storage tank
   gkCooler   air-cooled condenser on legs, its fans under a raised deck            gkTwin    one chimney shared by two boilers
   gkShed, gkOffice, gkYard, gkCars, gkRow, gkWood, gkLamps   the smaller buildings and what stands round them
   gkFans    a low row of cooling cells, one round fan each, along x                gkShaft   round concrete chimney with two metal flues
   gkFrame   boiler left open to the air inside a painted steel frame                gkVents   wall of upright louvres
   gkHouse   boiler house with a flat, funnel or front-funnel top and its chimney    gkTracks  a railway along z, with wires over it
 Below those: gkLand levels the ground when the map is built; gkStation turns a layout (gassites.js) into a station. */
const GKC={hood:0x4797c4,foot:0x5b666b,low:0x9aa5a8,mid:0xc3c8c5,pale:0xdcddd6,trim:0xecebe2,roof:0xc4c8c4,cream:0xe2e0d4,ink:0x39444a,steel:0x9aa5a8,shade:0x8d989d,metal:0xd2d7d6,conc:0xbab6a9,yellow:0xd9ab3a,galv:0xb9c0be,pipe:0xc8ccc8,green:0x64876f,brick:0xa5553f,blue:0x3d8dbb,blueD:0x2c6b94,blueL:0x6db3d4};
function gkHall(K,lv,{w,d,h,foot=26,rows=[],lit=.65,seed=0,rail=1}){
 const C=GKC;
 if(!lv){K.wall(0,0,w,d,8,0,[[foot,C.foot],[h*.34,C.mid],[h-6,C.pale]]);K.add(K.skin([[h-8,0,0,w/2+3,d/2+3,9],[h+5,0,0,w/2+3,d/2+3,9],[h+5,0,0,w/2-4,d/2-4,7],[h-3,0,0,w/2-5,d/2-5,6]]),C.trim);
  const n=Math.max(1,Math.round(w/150));for(let i=0;i<n;i++)K.block((i-(n-1)/2)*w/n,h-4,0,w/n*.5,12,d*.62,C.roof,2,5,3)}
 // glazing: [height, side, from, to, panes]
 if(lv===1){for(const[y,s,a,b,n]of rows)K.panes((a+b)/2,y,s*(d/2+.6),b-a,24,n,1,'z',seed+y,s*lit);
  const n=Math.max(2,Math.round(w/110));for(let i=0;i<n;i++)for(const q of[-1,1]){const x=(i-(n-1)/2)*w/n;K.tube(x,h+2,q*d*.39,7,7,8,C.steel,10);K.tube(x,h+10,q*d*.39,11,8,5,C.trim,10)}}
 if(lv===2&&rail)K.rail([[-w/2+6,h+5,-d/2+6],[w/2-6,h+5,-d/2+6],[w/2-6,h+5,d/2-6],[-w/2+6,h+5,d/2-6],[-w/2+6,h+5,-d/2+6]],13,C.yellow,58);
}
// w across, d along, h high; the chimney (radius r, top at H) comes up through the roof at the -z end
function gkBoiler(K,lv,{w,d,h,H,r,s=1,seed=0}){
 const C=GKC,cz=-d/2+r+34;
 if(!lv){
  // plain sheeting, in three pale shades
  {let y=0;for(const[t,c]of[[28,C.foot],[h*.3,0xcdd0cb],[h*.66,0xd8dad4],[h-14,0xe2e3dc]]){K.add(K.skin([[y,0,0,w/2,d/2,8],[y+(t-y)*.35,0,0,w/2,d/2,8],[t,0,0,w/2,d/2,8]],false),c);y=t}}
  // shallow pitched roof with a clean edge
  K.add(K.skin([[h-18,0,0,w/2+3,d/2+3,9],[h-4,0,0,w/2+3,d/2+3,9],[h+12,0,0,w/2-26,d/2-8,7]]),C.trim);
  K.block(0,h+8,d*.2,w*.5,24,d*.32,C.cream,1,6,3);
  // stair and lift tower against one side, a little lower
  K.block(s*(w/2+17),0,-d*.14,36,h*.93,62,C.mid,1,4,3);
  // hood of the hoist over the end wall
  K.block(0,h-46,-d/2-11,34,30,26,C.shade,0,3,2);
  gkStack(K,0,0,cz,r,H,h-4);
 }
 if(lv===1){
  // corner flashings, a joint half-way up, louvres and doors
  for(const a of[-1,1])for(const b of[-1,1])K.bar(a*(w/2+.6),h/2,b*(d/2-9),4,h-20,5,C.shade);
  for(const b of[-1,1]){K.bar(0,h*.52,b*(d/2+.8),w-22,4,3,C.shade);K.bar(b*(w/2+.8),h*.52,0,3,4,d-22,C.shade)}
  for(const[y,k]of[[h*.84,6],[h*.2,4]]){K.bar(-s*(w/2+.4),y,d*.12,3,k*9+6,d*.42,C.ink);for(let j=0;j<k;j++)K.bar(-s*(w/2+2),y+(j-(k-1)/2)*9,d*.12,4,3.4,d*.4,C.steel)}
  K.bar(-w*.2,34,-d/2-1,50,60,4,C.trim);for(let j=0;j<5;j++)K.bar(-w*.2,12+j*11,-d/2-3,42,9,3,0xc9ccc6);K.bar(w*.26,22,-d/2-1,20,40,4,C.blueD);
  K.panes(w*.2,h*.7,-d/2-.6,w*.32,20,3,1,'z',seed+3,-.7);
  for(let j=0;j<6;j++)K.bar(s*(w/2+35.6),40+j*(h*.86-50)/5,-d*.14,3,20,18,0x41606c,5+.3+.1*(j%3));
  // vents on the roof
  for(const q of[-1,0,1]){K.tube(q*w*.17,h+30,d*.2,8,8,34,C.pipe,10);K.tube(q*w*.17,h+64,d*.2,11,11,5,C.steel,10)}
  K.pipe([[-s*(w/2-18),h+8,d*.4],[-s*(w/2+15),h+8,d*.4],[-s*(w/2+15),60,d*.4],[-s*(w/2+15),60,d*.7]],6.5,C.pipe,16);K.pipe([[-s*(w/2-32),h+8,d*.33],[-s*(w/2+30),h+8,d*.33],[-s*(w/2+30),96,d*.33],[-s*(w/2+30),96,d*.7]],5,C.blueL,16);
  K.wash(0,40,-d/2-5,w*.9,170,Math.PI,[.42,.3,.15]);
 }
 if(lv===2){gkStack(K,2,0,cz,r,H,h-4);const a=w/2-22,b=d/2-12;K.rail([[-a,h+12,-b],[a,h+12,-b],[a,h+12,b],[-a,h+12,b],[-a,h+12,-b]],14,C.yellow,46);
  // caged ladder up the end wall, downpipes
  for(const q of[-5,5])K.bar(w*.42+q,h*.5,-d/2-7,2,h-30,2,C.steel);for(let j=0;j<h/20-2;j++)K.bar(w*.42,24+j*20,-d/2-7,10,1.8,2,C.steel);for(let j=0;j<h/70-1;j++)K.bar(w*.42,60+j*70,-d/2-15,18,2,16,C.yellow);
  for(const q of[-1,1])K.tube(q*(w/2-7),0,d/2+4,2.6,2.6,h-20,C.trim,6,0,true)}
}
// a steel chimney in courses, with ring platforms near the top; `foot` is where it leaves the roof below
function gkStack(K,lv,x,z,r,H,foot=0,tones=[GKC.metal,0xdcdfdb,0xc9cfcf]){
 const C=GKC,at=[H-34,H-92,foot+(H-foot)*.36];
 if(!lv){K.tube(x,foot,z,r*1.32,r*1.2,18,C.shade,24);const n=Math.max(3,Math.round((H-foot-86)/62)),t=(H-86-foot)/n;
  for(let j=0;j<n;j++){K.tube(x,foot+j*t,z,r,r,t+1,tones[j%3],24,0,true);K.tube(x,foot+(j+1)*t-3,z,r+1.6,r+1.6,4,C.shade,24,0,true)}
  K.tube(x,H-86,z,r-.4,r-.4,78,0xa9b2b4,24,0,true);K.ring(x,H-7,z,r-1.6,4,0x4a5459,24);K.add(new THREE.CircleGeometry(r-2,24).rotateX(-Math.PI/2).translate(x,H-15,z),0x171b1e);
  for(const y of at){K.tube(x,y-5,z,r+19,r+19,5,C.shade,24);K.tube(x,y-16,z,r+2,r+15,11,C.steel,12,0,true)}}
 if(lv===2){for(const y of at){const P=[];for(let j=0;j<=14;j++){const a=j/14*6.2832;P.push([x+(r+17)*Math.cos(a),y,z+(r+17)*Math.sin(a)])}K.rail(P,15,C.yellow,40)}
  for(const q of[-5,5])K.bar(x+r+7,(foot+H)/2-14,z+q,2,H-foot-30,2,C.steel);for(let j=0;j<(H-foot)/18-2;j++)K.bar(x+r+7,foot+20+j*18,z,2,2,10,C.steel)}
}
// air intake: a pale box whose front is stepped, with a sloping blue hood over each step
function gkIntake(K,lv,{w,d,y,h,n=4,seed=0}){
 const C=GKC,st=h/n;
 if(!lv){K.block(0,y,-d*.12,w-14,h-2,d*.7,C.cream,1,5,3);K.block(0,y+h-6,-d*.12,w,9,d*.76,C.blueD,0,6,3);
  for(let j=0;j<n;j++){const b=y+j*st;
   K.bar(0,b+st*.36,d*.2,w-20,st*.72,d*.4,C.ink);
   // hood: a wedge that throws the rain off, its folded ends in a paler blue
   const g=new THREE.BufferGeometry(),X=w/2,A=[b+st*.98,d*.2],B=[b+st*.6,d*.62],D=[b+st*.5,d*.62],E=[b+st*.62,d*.2],q=(a,c,e,f)=>[...a,...c,...e,...a,...e,...f],P=(s,k)=>[s*X,k[0],k[1]];
   g.setAttribute('position',new THREE.Float32BufferAttribute([...q(P(-1,A),P(-1,B),P(1,B),P(1,A)),...q(P(-1,B),P(-1,D),P(1,D),P(1,B)),...q(P(-1,D),P(-1,E),P(1,E),P(1,D))],3));g.computeVertexNormals();K.add(g,j%2?C.blue:C.hood);
   const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute([...q(P(1,A),P(1,B),P(1,D),P(1,E)),...q(P(-1,E),P(-1,D),P(-1,B),P(-1,A))],3));e.computeVertexNormals();K.add(e,C.blueL)}
  for(const s of[-1,1])K.block(s*(w/2-6),y-24,-d*.1,10,h+20,d*.5,C.blueL,0,3,2)}
 if(lv===1)for(let j=0;j<n;j++){const b=y+j*st;for(let i=0;i<9;i++)K.bar((i-4)*(w-30)/9,b+st*.3,d*.405,2.4,st*.56,3,C.blueL)}
 if(lv===2){K.rail([[-w/2+5,y+h+3,-d*.44],[w/2-5,y+h+3,-d*.44],[w/2-5,y+h+3,d*.2],[-w/2+5,y+h+3,d*.2],[-w/2+5,y+h+3,-d*.44]],13,C.yellow,40)}
}
function gkTrafo(K,lv,{w=88,seed=0}={}){
 const C=GKC;
 if(!lv){K.block(0,0,0,w+44,6,96,C.conc,0,3,2);K.block(0,8,0,w*.7,48,46,C.green,0,6,4);for(const q of[-1,1])K.block(q*(w/2+12),4,2,8,84,92,C.conc,0,2,2)}
 if(lv===1){for(const q of[-1,1])for(let j=0;j<5;j++)K.bar(q*(w*.35+6),32,(j-2)*8,11,38,3,0x56775f);K.add(new THREE.CylinderGeometry(7,7,w*.55,12).rotateZ(Math.PI/2).translate(0,68,14),C.green);
  for(let j=-1;j<2;j++){K.tube(j*w*.2,55,-12,3.2,2.2,34,0x8a4a36,8);for(let k=0;k<4;k++)K.tube(j*w*.2,60+k*7,-12,5.8,5.8,2.2,0x8a4a36,8)}
  // three tall bushings on lattice posts, as beside the road at Marchwood
  for(let j=-1;j<2;j++){K.bar(j*w*.3,26,66,7,52,7,C.galv);K.tube(j*w*.3,52,66,4.6,2.6,54,0x7c3f2e,8);for(let k=0;k<6;k++)K.tube(j*w*.3,56+k*8,66,7-k*.5,7-k*.5,2.4,0x7c3f2e,8);K.rod([j*w*.2,89,-12],[j*w*.3,107,66],1.1,C.steel,4)}}
 if(lv===2)K.rail([[-w/2-20,5,84],[w/2+20,5,84]],20,C.galv,22,1.2);
}
function gkTank(K,lv,{r,h,col=0xe6e6df}){
 const C=GKC;
 if(!lv){K.tube(0,0,0,r+5,r+5,8,C.conc,28);K.tube(0,8,0,r,r,h-8,col,30,0,true);for(const y of[h*.36,h*.68,h-2])K.tube(0,y,0,r+1.3,r+1.3,3,C.roof,30,0,true);K.add(new THREE.ConeGeometry(r+2,r*.2,30).translate(0,h+r*.1,0),C.cream)}
 if(lv===2){K.ring(0,h+13,0,r-2,1.3,C.yellow,26);for(let j=0;j<12;j++)K.bar((r-2)*Math.cos(j*.5236),h+6,(r-2)*Math.sin(j*.5236),1.8,15,1.8,C.yellow);const m=Math.round(h/5);for(let j=0;j<m;j++){const a=.4+j*(9/r);K.bar((r+5)*Math.cos(a),6+j*5,(r+5)*Math.sin(a),11,2,7,C.steel,0,-a)}}
}
function gkCooler(K,lv,{w,d,h,nx,nz,wall=92,col=GKC.pale,duct=0}){
 const C=GKC,T=h+wall,X=i=>(i/nx-.5)*(w-16),Z=j=>(j/nz-.5)*(d-16);
 if(!lv){for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)K.bar(X(i),h/2,Z(j),9,h,9,C.galv);K.bar(0,h-4,0,w,10,d,C.steel);
  // wind walls, then the slanting coolers with a steam pipe along each ridge
  for(const s of[-1,1]){K.bar(s*(w/2-3),h+wall/2,0,6,wall,d,col,1);K.bar(0,h+wall/2,s*(d/2-3),w,wall,6,col,1);K.bar(s*(w/2-3),T,0,10,6,d+6,C.trim);K.bar(0,T,s*(d/2-3),w+6,6,10,C.trim)}
  for(let i=0;i<nx;i++){const x=(i+.5)/nx*w-w/2,q=w/nx/2-3;for(const s of[-1,1])K.add(new THREE.BoxGeometry(5,wall+4,d-18).rotateZ(s*Math.atan2(q,wall-8)).translate(x+s*q/2,h+wall/2-2,0),0x8e999d,2);const e=duct*.62||9;K.add(new THREE.CylinderGeometry(e,e,d-14,10).rotateX(Math.PI/2).translate(x,T,0),duct?0xe3dfc6:C.metal);
   if(duct){const z=d/2+duct+8;K.tube(x,0,z,duct,duct,T,C.metal,14,0,true);K.add(new THREE.SphereGeometry(duct,14,6,0,6.283,0,1.571).translate(x,T,z),C.metal);K.add(new THREE.CylinderGeometry(duct*.8,duct*.8,duct*2,12,1,true).rotateX(Math.PI/2).translate(x,T-duct*.1,z-duct),C.metal);for(const y of[h*.5,h+wall*.4])K.tube(x,y,z,duct+2.5,duct+2.5,6,C.shade,14,0,true)}}}
 if(lv===1){for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i+.5)/nx*w-w/2,z=(j+.5)/nz*d-d/2,r=Math.min(w/nx,d/nz)*.4;K.tube(x,h-26,z,r,r*.92,18,C.pale,14,0,true);K.add(new THREE.CircleGeometry(r*.9,14).rotateX(Math.PI/2).translate(x,h-24,z),0x2c3438)}
  const cross=(a,b)=>{K.rod([a[0],10,a[1]],[b[0],h-8,b[1]],2.6,C.steel,3);K.rod([b[0],10,b[1]],[a[0],h-8,a[1]],2.6,C.steel,3)};
  for(const e of[0,1]){for(let i=0;i<nx;i++)cross([X(i),Z(e*nz)],[X(i+1),Z(e*nz)]);for(let j=0;j<nz;j++)cross([X(e*nx),Z(j)],[X(e*nx),Z(j+1)])}}
 if(lv===2){const a=w/2+10,b=d/2+10;K.rail([[-a,h,-b],[a,h,-b],[a,h,b],[-a,h,b],[-a,h,-b]],16,C.yellow,52);for(let j=0;j<12;j++)K.bar(w/2+24,j*h/12+6,d*.3-j*9,22,3,12,C.steel)}
}
function gkTwin(K,lv,r,H){
 const C=GKC,P=[H-60,H*.5];
 if(!lv){K.tube(0,0,0,r*1.15,r*1.06,40,C.conc,26);K.tube(0,36,0,r,r,H-70,C.metal,28,0,true);for(let y=130;y<H-80;y+=100)K.tube(0,y,0,r+1.8,r+1.8,4,C.shade,28,0,true);K.tube(0,H-36,0,r+2,r+2,8,C.shade,28);
  for(const s of[-1,1]){K.tube(0,H-30,s*r*.46,r*.4,r*.4,30,0x7f8b8f,16,0,true);K.add(new THREE.CircleGeometry(r*.38,16).rotateX(-Math.PI/2).translate(0,H-6,s*r*.46),0x171b1e)}for(const y of P)K.tube(0,y-5,0,r+20,r+20,5,C.shade,24)}
 if(lv===2){for(const y of P){const L=[];for(let j=0;j<=14;j++)L.push([(r+18)*Math.cos(j*.4488),y,(r+18)*Math.sin(j*.4488)]);K.rail(L,15,C.yellow,44)}for(const q of[-6,6])K.bar(r+6,H/2,q,2,H-60,2,C.steel);for(let j=0;j<H/20-3;j++)K.bar(r+6,30+j*20,0,2,2,11,C.steel)}
}
// plain building with roller doors, then windows, along its `face` side (1 front, -1 back)
function gkShed(K,lv,x,z,w,d,h,col=GKC.pale,roof=GKC.roof,doors=2,face=1){
 const C=GKC,n=Math.max(1,Math.round(w/60)),q=z+face*d/2;
 if(!lv){K.wall(x,z,w,d,6,0,[[Math.min(20,h*.25),C.foot],[h-4,col]]);K.block(x,h-6,z,w+9,8,d+9,roof,2,6,3)}
 if(lv===1)for(let i=0;i<n;i++){const u=x+(i+.5)/n*w-w/2;if(i<doors){K.bar(u,h*.34,q+face,w/n*.62,h*.62,3,0xced1ca);for(let j=0;j<4;j++)K.bar(u,h*(.1+j*.15),q+face*2.6,w/n*.6,2,1.5,C.shade)}else K.panes(u,h*.6,q+face*.6,w/n*.66,h*.26,2,1,'z',x+i,face*.75)}
}
function gkOffice(K,lv,x,z,w,d,fl,col){
 const h=fl*34+10;if(!lv){K.block(x,0,z,w,h,d,col,0,5,3);K.block(x,h-2,z,w+8,7,d+8,GKC.trim,0,5,3);K.block(x-w*.2,h+4,z,w*.25,12,d*.35,GKC.low,1,3,2)}
 if(lv===1)for(let f=0;f<fl;f++)for(const s of[-1,1]){K.panes(x,24+f*34,z+s*(d/2+.6),w-20,17,Math.round(w/24),1,'z',x+f*9,s*.75);K.panes(x+s*(w/2+.6),24+f*34,z,d-20,17,Math.round(d/24),1,'x',z+f*7,s*.75)}
}
// open-air switchgear: gantries with rows of brown insulators under the wires
function gkYard(K,lv,x,z,w,d,nx,nz){
 const C=GKC;if(!lv)K.bar(x,1.5,z,w,3,d,0xa7a294);
 for(let i=0;i<nx;i++){const u=x+(i+.5)/nx*w-w/2,e=w/nx;if(!lv)for(const s of[-1,1]){for(const q of[-1,1])K.bar(u+q*e*.42,62,z+s*d*.42,5,124,5,C.galv);K.bar(u,122,z+s*d*.42,e*.86,6,8,C.galv)}
  if(lv===1)for(let k=-1;k<2;k++){const v=u+k*e*.26;K.rod([v,116,z-d*.42],[v,116,z+d*.42],1.3,C.steel,3);for(let j=0;j<nz;j++){const c=z+((j+.5)/nz-.5)*d*.76;K.bar(v,18,c,5,36,5,C.galv);K.tube(v,36,c,4.4,3,34,0x7c3f2e,6);K.rod([v,70,c],[v,116,c],1,C.steel,3);for(let m=0;m<2;m++)K.tube(v,44+m*12,c,6.6,6.6,2.4,0x7c3f2e,6)}}}
 if(lv===1)for(const s of[-1,1])K.rod([x-w*.45,70,z+s*d*.1],[x+w*.45,70,z+s*d*.1],2.2,C.metal,5);
}
function gkCars(K,lv,x,z,n,rows=1,gap=54){const c=[0xd8dad6,0xa4473b,0x3f6d91,0x2f3a42,0xe5e2d6,0x7f8f86];if(lv===2)for(let r=0;r<rows;r++)for(let i=0;i<n;i++)if(siteRnd(i*3+r*17+x)>.25)K.car(x+(i-(n-1)/2)*30,z+(r-(rows-1)/2)*gap,c[(i*5+r)%6],Math.PI/2)}
// trees: scattered over an oval, or along a line of corners (`per` for each 100 of its length)
const gkTree=(K,x,z,s,t)=>K.tree(x,z,s*(.6+.5*siteRnd(t+.8)),t);
function gkWood(K,lv,cx,cz,rx,rz,n,seed,s=1){const R=siteRnd;if(!lv)for(let t=seed;t<seed+n;t++){const a=R(t)*6.283,r=Math.sqrt(R(t+.4)),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);gkTree(K,x,z,s,t);if(t%2)K.bush(x+32*Math.cos(a*3),z+28*Math.sin(a*3),12+8*R(t),t)}}
function gkRow(K,lv,P,per,wide,seed,s=1){if(!lv)for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(L*per/100);for(let j=0;j<m;j++){const t=seed+i*97+j,f=(j+siteRnd(t))/m,o=(siteRnd(t+.3)-.5)*wide/L;gkTree(K,a[0]+(b[0]-a[0])*f-(b[1]-a[1])*o,a[1]+(b[1]-a[1])*f+(b[0]-a[0])*o,s,t)}}}

// L long, d deep, h to the deck, n fans; body, frame and fan colours
function gkFans(K,lv,{L,d,h=120,n,body=0x59646a,frame=0xb9b8ae,fan=0x8d9488,tub=0}){
 const C=GKC,p=L/n,r=Math.min(p*.47,d*.42),X=i=>(i+.5)*p-L/2;
 if(!lv){K.bar(0,h*.09,0,L+8,h*.18,d+8,C.conc);K.bar(0,h*.52,0,L-6,h*.7,d-8,body);K.bar(0,h*.93,0,L+4,h*.14,d+4,frame);
  for(let i=0;i<n;i++){if(tub){const e=r*.86;K.tube(X(i),h,0,e*.8,e,tub*.62,fan,14,0,true);K.tube(X(i),h+tub*.62,0,e*1.06,e*1.06,tub*.38,frame,14,0,true);K.add(new THREE.CircleGeometry(e,14).rotateX(-Math.PI/2).translate(X(i),h+tub*.8,0),0x20272b);continue}K.tube(X(i),h,0,r,r*.95,h*.26,fan,14,0,true);K.tube(X(i),h*1.22,0,r*.98,r*.98,h*.05,frame,14,0,true);K.add(new THREE.CircleGeometry(r*.92,14).rotateX(-Math.PI/2).translate(X(i),h*1.12,0),0x20272b)}
  for(let i=0;i<=n;i++)for(const s of[-1,1])K.bar(i*p-L/2,h*.52,s*(d/2-2),6,h*.7,6,frame)}
 if(lv===1){for(const s of[-1,1])for(let j=0;j<5;j++)K.bar(0,h*(.26+j*.13),s*(d/2-2.5),L-8,2.6,4,C.steel);
  for(let i=0;i<n;i++){const y=tub?h+tub*.86:h*1.2;for(const a of[0,1.05,2.1])K.bar(X(i),y,0,r*1.65,2,r*.24,C.galv,0,a+i*.4);K.tube(X(i),y-2,0,r*.17,r*.14,7,C.shade,8)}}
 if(lv===2){const a=L/2,b=d/2;K.rail([[-a,h,-b],[a,h,-b],[a,h,b],[-a,h,b],[-a,h,-b]],13,C.yellow,60);for(let j=0;j<10;j++)K.bar(a+14,h*(j+.5)/10,j*6-27,20,3,7,C.steel)}
}
// w across, d along, h to the eaves, T top of the funnel; chimney at 0, cz, radius r, top H.
// top: 'flat', 'funnel' (over the whole roof) or 'front' (a funnel over the -z end, a barrel roof behind); kind: 'plain', 'bright' or 'frame'
function gkHouse(K,lv,{w,d,h,T=h,H,r,cz=0,bands,top='flat',kind='plain',trim=GKC.trim,strip,tone=[0xd9d8cd,0xe4e2d6],seed=0}){
 const C=GKC,q=top==='front'?w*.52:0,zf=-d/2+q;// q: half the depth of the front block
 if(!lv){
  if(q){K.wall(0,zf,w,q*2,6,0,bands(h));K.wall(0,q,w*.94,d-q*2,6,0,bands(h-16));K.barrel(0,h-18,zf+q-6,d/2+6,w*.47,34,7,trim,bands(h)[1][1])}
  else K.wall(0,0,w,d,6,0,bands(h));
  if(top==='flat'){K.add(K.skin([[h-10,0,0,w/2+3,d/2+3,8],[h+6,0,0,w/2+3,d/2+3,8],[h+6,0,0,w/2-5,d/2-5,6],[h-2,0,0,w/2-6,d/2-6,6]]),trim);K.block(w*.2,h-4,d*.3,w*.3,26,d*.18,C.low,0,3,2)}
  else{const e=q||d/2,z=q?zf:0;K.add(K.skin([[h-3,0,z,w/2+2,e+2,7],[h+3,0,z,w/2+2,e+2,7],[T,0,cz,r+4,r+4,r+4],[T+8,0,cz,r+4,r+4,r+4]],false),trim)}
  const f=T-2;
  if(kind==='bright'){// polished sheets catch the light in strips
   for(let j=0;j<12;j++)K.add(new THREE.CylinderGeometry(r,r,H-f,2,1,true,j*.5236,.5236).translate(0,(H+f)/2,cz),[0xf3f5f3,0xb4bfc2,0xdfe5e4,0x8fa3a8][j%4]);
   K.tube(0,f,cz,r+2.5,r+2.5,(H-f)*.1,strip,24,0,true);K.tube(0,H-9,cz,r+2.5,r+2.5,9,strip,24,0,true);K.add(new THREE.CircleGeometry(r-1,24).rotateX(-Math.PI/2).translate(0,H-6,cz),0x171b1e)}
  else if(kind==='frame'){const m=f+(H-f)*.56;K.tube(0,f,cz,r*.97,r*.97,m-f,tone[0],24,0,true);K.tube(0,m-4,cz,r+5,r+5,H-m+4,tone[1],24,0,true);K.add(new THREE.CircleGeometry(r+3,24).rotateX(-Math.PI/2).translate(0,H-6,cz),0x171b1e);
   K.block(0,m-14,cz,r*2.9,9,r*2.9,C.steel,0,16,2);for(const a of[-1,1])for(const b of[-1,1])K.bar(a*r*1.3,(f-26+m)/2,cz+b*r*1.3,6,m-f+26,6,C.steel)}
  else gkStack(K,0,0,cz,r,H,f)}
 if(lv===1){
  for(const s of[-1,1]){K.bar(s*(w/2+.6),h*.5,0,3,4,d-20,C.shade);K.bar(0,h*.5,s*(d/2+.8),w-20,4,3,C.shade);if(!q){K.bar(s*(w/2+.4),h-34,0,3,12,d*.7,C.ink);for(let j=0;j<4;j++)K.tube(s*w*.3,h+8,d*(.1+j*.09),4,4,30,C.pipe,8)}}
  if(q&&strip)for(const s of[-1,1])for(let j=0;j<5;j++)K.bar(s*(w*.47+1),h*.5,q*2-d/2+(j+.5)*(d-q*2)/5,3,h-40,6,strip);
  K.bar(w*.22,24,-d/2-1,24,44,4,C.blueD);K.bar(-w*.18,32,-d/2-1,46,58,4,C.trim);for(let j=0;j<5;j++)K.bar(-w*.18,12+j*11,-d/2-3,40,8,3,0xc9ccc6);
  if(kind==='frame'){const f=T-2,m=f+(H-f)*.56,e=r*1.3;for(const[a,b]of[[[-e,-e],[e,-e]],[[e,-e],[e,e]],[[e,e],[-e,e]],[[-e,e],[-e,-e]]]){K.rod([a[0],f-10,cz+a[1]],[b[0],m-12,cz+b[1]],2.4,C.steel,4);K.rod([b[0],f-10,cz+b[1]],[a[0],m-12,cz+a[1]],2.4,C.steel,4)}}
  K.wash(0,40,-d/2-5,w*.9,170,Math.PI,[.42,.3,.15])}
 if(lv===2){if(top==='flat'){const a=w/2-8,b=d/2-8;K.rail([[-a,h+4,-b],[a,h+4,-b],[a,h+4,b],[-a,h+4,b],[-a,h+4,-b]],14,C.yellow,46)}
  if(kind==='plain')gkStack(K,2,0,cz,r,H,T-2);if(kind==='frame'){const m=T-2+(H-T+2)*.56-5,a=r*1.42;K.rail([[-a,m,cz-a],[a,m,cz-a],[a,m,cz+a],[-a,m,cz+a],[-a,m,cz-a]],15,C.yellow,30)}
  for(const s of[-5,5])K.bar(w*.42+s,h*.5,-d/2-7,2,h-30,2,C.steel);for(let j=0;j<h/20-2;j++)K.bar(w*.42,24+j*20,-d/2-7,10,1.8,2,C.steel)}
}
// w across, d along, h high: a pale casing with a painted frame of posts and beams round it, and drums and pipes on its roof
function gkFrame(K,lv,{w,d,h,col,core=GKC.pale,nx=2,nz=3,ny=4,seed=0}){
 const C=GKC,a=w/2,b=d/2,X=i=>(i/nx-.5)*w,Z=j=>(j/nz-.5)*d;
 if(!lv){K.block(0,0,0,w-34,h-14,d-34,core,1,6,4);for(let i=0;i<=nx;i++)for(const s of[-1,1])K.bar(X(i),h/2+8,s*b,10,h+16,10,col);for(let j=1;j<nz;j++)for(const s of[-1,1])K.bar(s*a,h/2+8,Z(j),10,h+16,10,col);
  for(let k=1;k<=ny;k++){const y=h*k/ny;for(const s of[-1,1]){K.bar(0,y,s*b,w,8,8,col);K.bar(s*a,y,0,8,8,d,col)}}K.bar(0,h-2,0,w+10,6,d+10,C.steel);
  K.add(new THREE.CylinderGeometry(17,17,w*.8,14).rotateZ(Math.PI/2).translate(0,h+26,b*.45),C.metal);K.block(0,h,-b*.35,w*.55,34,d*.24,C.low,0,4,3)}
 if(lv===1){for(let k=0;k<ny;k++){const y=h*k/ny+4,t=h*(k+1)/ny-4;for(let i=0;i<nx;i++)for(const s of[-1,1]){const f=(i+k)%2;K.rod([X(i+f),y,s*b],[X(i+1-f),t,s*b],2.6,col,4)}for(const s of[-1,1])for(let j=0;j<nz;j+=nz-1||1){const f=(j+k)%2;K.rod([s*a,y,Z(j+f)],[s*a,t,Z(j+1-f)],2.6,col,4)}}
  for(let j=0;j<3;j++)K.pipe([[-a*.6+j*a*.6,h+24,b*.3],[-a*.6+j*a*.6,h+58,b*.1],[-a*.6+j*a*.6,h+58,-b*.4],[-a*.6+j*a*.6,h+20,-b*.6]],6,C.pipe,16);K.wash(0,30,-b-6,w*.9,170,Math.PI);K.wash(0,30,b+6,w*.9,170)}
 if(lv===2)for(let k=1;k<=ny;k++){const y=h*k/ny+4;K.rail([[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b],[-a,y,-b]],14,C.yellow,44)}
}
// upright louvres along a wall, facing `face`: w long, from y, h high
function gkVents(K,lv,x,y,z,w,h,face=1,col=GKC.shade){if(lv===1){K.bar(x,y+h/2,z+face,w,h,2,GKC.ink);const n=Math.round(w/14);for(let i=0;i<n;i++)K.bar(x+((i+.5)/n-.5)*w,y+h/2,z+face*3,5,h,4,col)}}
function gkShaft(K,lv,r,H,cap=0,pot=74,tone=[0xb1a896,0xaaa18f],four=0){
 const C=GKC,F=four?[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[a*r*.4,b*r*.4]):[[0,-r*.46],[0,r*.46]],e=four?.34:.42,B=H-pot,S=B-cap;// a dark top takes the shaft's place, so that the orange band (gkPrepare) stays outside it
 if(!lv){K.tube(0,0,0,r*1.08,r*1.06,14,C.conc,28);for(let j=0;j<4;j++)K.tube(0,S*j/4,0,r,r,S/4+1,tone[j%2],28,0,true);K.tube(0,B-10,0,r+2,r+2,10,0x9d9584,28,0,true);K.add(new THREE.CircleGeometry(r,28).rotateX(-Math.PI/2).translate(0,B,0),0x8f897b);
  for(const[x,z]of F){K.tube(x,B,z,r*e,r*e,pot,four?C.metal:cap?0x303336:C.metal,18,0,true);K.add(new THREE.CircleGeometry(r*(e-.01),18).rotateX(-Math.PI/2).translate(x,H-5,z),0x171b1e)}if(cap)K.tube(0,S+1,0,r,r,cap-1,0x303336,28,0,true)}
 if(lv===1){if(!cap)for(let j=0;j<20;j++){const a=j/20*6.283;K.bar(r*Math.cos(a),B-104,r*Math.sin(a),4,20,9,0x2b2f30,0,-a)}for(const[x,z]of F)K.ring(x,H-30,z,r*e+1,2,C.shade,18);K.bar(0,34,r,40,62,6,C.trim);K.wash(0,20,r+6,r*1.6,260)}
 if(lv===2){const P=[];for(let j=0;j<=16;j++)P.push([(r-5)*Math.cos(j*.3927),B,(r-5)*Math.sin(j*.3927)]);K.rail(P,14,C.yellow,40);for(let j=0;j<B/26;j++)K.bar(r+5,20+j*26,0,3,2,12,C.steel)}
}
// one tall tapering concrete chimney with a dark top: r at the foot, t at the top
function gkTaper(K,lv,r,t,H,cap){const C=GKC,R=y=>t+(r-t)*(1-y/H)**1.6,n=7,B=H-cap;
 if(!lv){for(let j=0;j<n;j++){const a=B*j/n,b=B*(j+1)/n;K.tube(0,a,0,R(a),R(b),b-a+1,[0xaeada5,0xa6a59d][j%2],24,0,true)}K.tube(0,B,0,R(B)+1,t+1,cap,0x34373a,24,0,true);K.ring(0,H-2,0,t-2,4,0x4a5054,24);K.add(new THREE.CircleGeometry(t-1,24).rotateX(-Math.PI/2).translate(0,H-8,0),0x171b1e)}
 if(lv===1){K.bar(0,34,r-4,40,66,12,C.trim);K.wash(0,20,r+6,r*1.7,300)}
 if(lv===2){for(const y of[B,B*.55]){const P=[];for(let j=0;j<=14;j++)P.push([(R(y)+12)*Math.cos(j*.4488),y,(R(y)+12)*Math.sin(j*.4488)]);K.rail(P,15,C.steel,44)}for(let j=0;j<H/32-3;j++)K.bar(R(30+j*32)+4,30+j*32,0,3,2,12,C.steel)}}
// square chimney tower on a stepped foot, with a round metal top: w wide, from y (the roof) to H
function gkSquare(K,lv,w,y,H){const C=GKC,h=H-y,a=y+h*.1,b=y+h*.2,t=H-h*.17,r=w*.36;
 if(!lv){K.block(0,y-6,0,w*1.55,a-y+6,w*1.5,C.trim,1,6,5);K.add(K.skin([[a,0,0,w*.7,w*.68,5],[b,0,0,w*.56,w*.54,5]]),C.trim);K.wall(0,0,w,w,5,b-2,[[t,C.trim]]);K.block(0,t,0,w*1.12,9,w*1.12,C.shade,0,4,2);K.tube(0,t+8,0,r,r,H-t-8,C.metal,22,0,true);for(const f of[.4,1])K.tube(0,t+(H-t)*f-6,0,r+2,r+2,6,C.shade,22,0,true);K.add(new THREE.CircleGeometry(r-1,22).rotateX(-Math.PI/2).translate(0,H-4,0),0x171b1e);
  // round louvre in each face
  for(let q=0;q<4;q++)K.add(new THREE.CylinderGeometry(w*.17,w*.17,4,18).rotateX(Math.PI/2).translate(0,b+(t-b)*.24,w/2+1).rotateY(q*Math.PI/2),0x6d777a)}
 if(lv===1)for(const s of[-1,1])for(let j=0;j<4;j++)K.bar(0,b+(t-b)*.24+(j-1.5)*w*.07,s*(w/2+3.6),w*.28,2.4,2,C.trim);
 if(lv===2){const e=w*.55;K.rail([[-e,t+9,-e],[e,t+9,-e],[e,t+9,e],[-e,t+9,e],[-e,t+9,-e]],14,C.steel,30);for(let j=0;j<(t-y)/22;j++)K.bar(w*.3,y+10+j*22,w*.5+4,10,2,2,C.steel)}}
function gkTracks(K,lv,x,z0,z1,n){const L=z1-z0,m=(z0+z1)/2,g=z=>K.land(x,z);
 for(let i=0;i<n;i++){const u=x+(i-(n-1)/2)*52;for(let z=z0;z<z1;z+=100){const y=Math.max(g(z+50),0);if(!lv){K.bar(u,y+4,z+50,44,10,101,0x8d867a);for(const s of[-1,1])K.bar(u+s*9,y+11,z+50,2.6,4,101,0x5c5550)}if(lv===1)for(let j=0;j<5;j++)K.bar(u,y+9.5,z+10+j*20,28,2,7,0xb5afa2)}}
 if(lv===1)for(let z=z0+60;z<z1;z+=270){const y=g(z),e=n*26+14;for(const s of[-1,1])K.bar(x+s*e,y+60,z,5,120,5,GKC.galv);K.bar(x,y+118,z,e*2,5,5,GKC.galv);if(z+270<z1)for(let i=0;i<n;i++)K.rod([x+(i-(n-1)/2)*52,y+100,z],[x+(i-(n-1)/2)*52,g(z+270)+100,z+270],.9,GKC.ink,3)}}

// ---------- ground ----------
const gkEase=t=>t*t*(3-2*t);
// inside a polygon grown by m? and how far a point is from its edge
function gkEdge(P,x,z){let c=false,b=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,az]=P[i],[bx,bz]=P[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c;const u=bx-ax,v=bz-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v),0,1);b=Math.min(b,(ax+u*t-x)**2+(az+v*t-z)**2)}return[c,Math.sqrt(b)]}
// Bring the land under a station to a level shelf at height Y, and let the sea in where `sea` says (true, or the height of a sloping shore).
// `apron` keeps the slopes gentle beside a town or a substation. In the station's lengths:
// `out` how far a point is outside the shelf, `fade` how gently it joins the land round it, `clear` where no house may stand,
// `keep` and `facets` the boxes [x0, x1, z0, z1] kept free of woods and given small facets in the low-poly style
function gkLand(g,x,z,sc,{Y,sea,out,fade,clear,keep,facets,apron}){
 const a=g.rotation.y,C=Math.cos(a),S=Math.sin(a),f=sc/1000,P=TERG.attributes.position,old=new Map();
 const local=(px,pz)=>{const dx=px-x,dz=pz-z;return[(dx*C-dz*S)/f,(dz*C+dx*S)/f]},spots=apron?PLAZAS.concat(nodeList.map(n=>({x:n.x,z:n.z,R:.17})),SITES.flatMap(q=>{const L=q.x0!==undefined&&(q.x0!==x||q.z0!==z)&&siteLayout(q,q.sc0);return L?[{x:q.x0,z:q.z0,R:L.round||Math.hypot(L.w,L.d)/2}]:[]})):PLAZAS,town=(px,pz,o)=>Math.min(1,...spots.map(q=>clamp((Math.hypot(px-q.x,pz-q.z)-q.R-.02)/(.11+(apron||0)*o),0,1)));
 const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST),R=Math.ceil(2.6/HST);
 for(let j=Math.max(0,cj-R);j<=Math.min(HH-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(HW-1,ci+R);i++){
  const n=j*HW+i,px=P.getX(n),pz=P.getZ(n),[u,v]=local(px,pz);let y=HY[n];const w=sea&&sea(u,v);
  if(w)y=Math.min(y,w===true?-.32:w);
  else if(HB[n]>=80){const o=out(u,v),k=town(px,pz,clamp((o-60)/400,0,1))*(1-gkEase(clamp((o-60)/fade,0,1)));y=belowTowns(n,y+(Y-y)*k,HY[n])}
  if(y!==HY[n]){old.set(n,HY[n]);HY[n]=y;P.setY(n,y)}
 }
 P.needsUpdate=true;
 const was=(px,pz)=>{const i=Math.floor((px-HM.x0)/HST),j=Math.floor((pz-HM.z0)/HST),u=(px-HM.x0)/HST-i,v=(pz-HM.z0)/HST-j,h=(a,b)=>{const n=hIdx(a,b);return old.has(n)?old.get(n):HY[n]};return h(i,j)*(1-u)*(1-v)+h(i+1,j)*u*(1-v)+h(i,j+1)*(1-u)*v+h(i+1,j+1)*u*v};
 siteHouses((px,pz)=>clear(...local(px,pz)),(px,pz)=>{const e=groundY(px,pz)-was(px,pz);return Math.abs(e)>1e-4?e:0});
 SITE_KEEP.push((px,pz)=>{const[u,v]=local(px,pz);return u>keep[0]&&u<keep[1]&&v>keep[2]&&v<keep[3]});
 SITE_FACETS.push({box:facets,at:(u,v)=>[x+(u*C+v*S)*f,z+(-u*S+v*C)*f]});
}

// ---------- a station from its layout ----------
// D (see gassites.js): col colours; Y height of the ground; pad how far the yard stands above it, inside `edge`; rise extra ground
// such as a bank; shore [first, last, axis, step] where the beach runs down into the sea, and how far inland it steps along its length; water; box the painted sheet; yard, roads, paint; solids [x, z, w, d, h, colour, angle]; stacks [x, z, height, radius];
// half turns the plot half round; lights; and draw(K, lv), called once for each level of detail
const GK={},gkUnder=[];// gkUnder: is a place inside one of these yards, or under its beach or water? Cables are out of sight there
const gkTint=(D,f)=>{const was={...GKC};Object.assign(GKC,D.col);try{return f()}finally{Object.assign(GKC,was)}};
// how far down the beach a place is, then its height above the sea there, or nothing where there is no beach
const gkShoreAt=(D,x,z)=>{const[,,k,s]=D.shore;return(k?x:z)+(s?s(k?z:x):0)};
const gkBeach=(D,f)=>(x,z)=>{if(!D.shore)return;const[a,b,k]=D.shore,t=gkShoreAt(D,x,z),o=k?z:x;if(t>a&&Math.abs(o)<1130)return D.Y/f+D.pad-(D.Y/f+D.pad+70)*Math.min(1,(t-a)/(b-a))**1.15};
// shapes standing at an angle, cut into upright pieces for the shading
const gkSolid=D=>D.solids.flatMap(([x,z,w,d,h,c,a])=>{if(!a)return[[x,z,w,d,h]];const q=Math.min(w,d),L=Math.max(w,d)-q,n=1+Math.ceil(L/q),[u,v]=w>d?[Math.cos(a),-Math.sin(a)]:[Math.sin(a),Math.cos(a)];return Array.from({length:n},(_,i)=>{const t=n>1?(i/(n-1)-.5)*L:0;return[x+u*t,z+v*t,q*.8,q*.8,h]})});
const gkRise=D=>(x,z)=>{const[i,d]=gkEdge(D.edge,x,z);return(D.pad&&i?D.pad*Math.min(1,d/14):0)+(D.rise?D.rise(x,z,i,d):0)};
function gkSimple(D,g,x,z,sc,em){return gkTint(D,()=>{
 if(D.half)g.rotation.y+=Math.PI;
 const f=sc/1000,U=v=>v*f,p=D.pad||0,B=gkBeach(D,f),cut=gkBeach({...D,shore:D.shore&&D.shore.slice(0,3)},f)/* the land's points are coarse, so a step there would lower the yard */,m=c=>gkMat[c]=gkMat[c]||toy(c);
 gkLand(g,x,z,sc,{Y:D.Y,apron:.3,sea:(u,v)=>{if(D.water&&D.water.some(([a,b,c,e])=>u>a-200&&u<b+200&&v>c-200&&v<e+60))return D.Y-.02;const b=cut(u,v);if(b!==undefined&&(D.shore[2]?u:v)<1900)return Math.min(D.Y,b*f-p*f)-.05*clamp(((D.shore[2]?u:v)-D.shore[0])/250,0,1)},out:(u,v)=>Math.hypot(Math.max(0,Math.abs(u)-1080),Math.max(0,Math.abs(v)-980)),fade:D.fade||420,clear:(u,v)=>{const[i,d]=gkEdge(D.edge,u,v);return i||d<60||(B(u,v)!==undefined&&(D.shore[2]?u:v)<1700)||(D.water&&D.water.some(([a,b,c,e])=>u>a-50&&u<b+50&&v>c-50&&v<e+50))},keep:[-1200,1200,-1150,1100],facets:D.facets||[-1000,1000,-900,900]});
 const ca=Math.cos(g.rotation.y),sa=Math.sin(g.rotation.y);gkUnder.push((px,pz)=>{const a=(px-x)/f,b=(pz-z)/f,u=a*ca-b*sa,v=b*ca+a*sa;return gkEdge(D.edge,u,v)[0]||B(u,v)!==undefined&&gkShoreAt(D,u,v)<D.shore[1]||!!D.water&&D.water.some(([a,b,c,e])=>u>a&&u<b&&v>c-40&&v<e+1)});
 g.position.y=D.Y+U(p)-.0305;g.userData.n0=g.children.length;
 const s=new THREE.Shape(D.edge.map(([a,b])=>new THREE.Vector2(U(a),-U(b))));g.add(mesh(new THREE.ExtrudeGeometry(s,{depth:U(p+12),bevelEnabled:false}).rotateX(-Math.PI/2),SM.conc2,0,.0306-U(p+12),0,false));
 for(const[a,b,w,d,h,c,t]of D.solids){const o=mesh(rbox(U(w),U(h),U(d),U(8)),c?m(c):SM.clad,U(a),.03,U(b));o.rotation.y=t||0;g.add(o)}
 for(const[a,b,H,r,n]of D.stacks){stack(g,SM.white,U(a),.03,U(b),U(r),U(H),1,SACC.gas);for(let i=0;i<(n||1);i++)em(U(a),U(H)+.03,U(b),.35)}
 for(const[a,b,r,t,H,c]of D.tall||[])g.add(mesh(cyl(U(t),U(r),U(H-c),16),SM.conc,U(a),.03,U(b)),mesh(cyl(U(t)+.001,U(t)+.001,U(c),16),SM.dark,U(a),.03+U(H-c),U(b)));
 trees(g,D.trees.map(([a,b])=>[U(a),U(b)]),sc);return U(Math.max(...D.stacks.concat(D.tall||[]).map(q=>q[q.length>5?4:2])))})}
const gkMat={};const GK_CAST=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function gkPaint(D){
 const[x0,x1,z0,z1]=D.box,W=x1-x0,H=z1-z0,N=Q.lvl>=2?640:1280,q=N/W,cv=document.createElement('canvas'),R=siteRnd;cv.width=N;cv.height=Math.round(H*q);
 const c=paintLater(cv);c.setTransform(q,0,0,q,-x0*q,-z0*q);c.lineCap=c.lineJoin='round';const b=siteBrush(c,q),Y=D.yard||D.edge,line=(P,w,col)=>{b.line(P,50);b.stroke(col,w)};
 b.soft('rgba(138,160,84,.92)',70,()=>c.fillRect(x0+130,z0+130,W-260,H-260));
 for(let i=0;i<500;i++){c.fillStyle=['rgba(96,128,58,.24)','rgba(176,184,104,.26)','rgba(120,150,70,.26)'][i%3];c.beginPath();c.ellipse(x0+W*R(i+.1),z0+H*R(i+.6),16+40*R(i),8+20*R(i+.3),R(i)*3,0,6.283);c.fill()}
 if(D.paint)D.paint(c,b);
 b.soft('rgba(160,152,112,.8)',30,()=>{b.blobby(Y);c.fill()});b.blobby(Y);c.fillStyle='#b9b4a5';c.fill();c.save();b.blobby(Y);c.clip();for(let i=0;i<4500;i++){c.fillStyle=['rgba(222,217,200,.34)','rgba(96,92,82,.2)','rgba(146,150,110,.16)'][i%3];const s=3+R(i)*6;c.fillRect(x0+W*R(i+.3),z0+H*R(i+.7),s,s*.8)}c.restore();
 if(D.lawn)for(const[x,z,w,d]of D.lawn)b.soft('rgba(143,166,88,1)',14,()=>c.fillRect(x-w/2,z-d/2,w,d));
 for(const[w,...P]of D.roads)line(P,w+11,'#cbc6b6');for(const[w,...P]of D.roads)line(P,w,'#73767a');c.setLineDash([22,28]);c.lineCap='butt';for(const[,...P]of D.roads)line(P,3.2,'#e6e2d2');c.setLineDash([]);
 for(const[u,al]of[[80,.32],[26,.4]])for(const[x,z,w,d,h,,a]of D.solids)b.soft(`rgba(30,34,38,${al})`,u*Math.min(1,.35+h/300),()=>{c.save();c.translate(x,z);c.rotate(-(a||0));c.fillRect(-w/2,-d/2,w,d);c.restore()});
 // dissolve into the land at the edges
 c.globalCompositeOperation='destination-out';for(const[a,e,o,s,k,t]of[[x0,x0+190,x0,z0,190,H],[x1,x1-190,x1-190,z0,190,H]]){const G=c.createLinearGradient(a,0,e,0);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=G;c.fillRect(o,s,k,t)}
 for(const[a,e,s]of[[z0,z0+170,z0],[z1,z1-170,z1-170]]){const G=c.createLinearGradient(0,a,0,e);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=G;c.fillRect(x0,s,W,170)}
 if(D.shore&&!D.shore[2])for(const k of[-1,1]){const G=c.createLinearGradient(k*850,0,k*1010,0);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,'#000');c.fillStyle=G;c.fillRect(k>0?850:x0,D.shore[0]+40,k>0?x1-850:-850-x0,z1)}
 const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.95,envMapIntensity:.05,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}
// from far away: the same outlines, without the parts nobody could see
function gkFar(K,D){
 const C=GKC;for(const[x,z,w,d,h,c,a]of D.solids)K.turn(x,z,a||0,()=>K.bar(0,h/2,0,w,h,d,c||C.pale));
 for(const[x,z,H,r]of D.stacks)if(!D.far){K.tube(x,0,z,r,r,H,C.metal,10,0,true);for(const y of[H-92,H-34])K.tube(x,y-6,z,r+17,r+17,8,C.shade,10)}
 for(const[x,z,r,t,H,c]of D.tall||[]){K.tube(x,0,z,r,t,H-c,0xaaa9a1,10,0,true);K.tube(x,H-c,z,t+1,t+1,c,0x34373a,10)}
 if(D.far)D.far(K);
 for(const[x,z,q]of D.wood)K.add(new THREE.IcosahedronGeometry(33*q,0).translate(x,K.land(x,z)+44*q,z),0x5d8a3c,-1);
}
async function gkPrepare(s,parts,D){
 const bands=merge(D.stacks.map(([x,z,H,r])=>new THREE.CylinderGeometry(r+1.6,r+1.6,46,28).translate(x,H-119,z)));bands.scale(.001,.001,.001);parts.push(['fuel',bands]);
 // trees keep clear of the line that leaves for the grid
 D.wood=[];const n=NI[s.n],f=s.sc/1000,loc=(x,z)=>{const v=s.group.worldToLocal(new THREE.Vector3(x,s.group.position.y,z));return[v.x/f,v.z/f]},[ax,az]=loc(...joinStart(s,n)),[bx,bz]=loc(n.x,n.z),L=Math.hypot(bx-ax,bz-az)||1;
 const clear=(x,z)=>{const t=clamp(((x-ax)*(bx-ax)+(z-az)*(bz-az))/L/L,0,1);return Math.hypot(ax+(bx-ax)*t-x,az+(bz-az)*t-z)<75};
 const layer=lv=>K=>gkTint(D,()=>{const T=K.tree;K.tree=(x,z,q,t)=>{if(clear(x,z))return;D.wood.push([x,z,q]);T(x,z,q,t)};D.draw(K,lv);if(lv===1)for(const[x,z,a]of D.lamps)K.lamp(x,z,a)});
 const p=sitePlace(s,gkSolid(D),[['buildings',24,layer(1),true],['equipment',14,layer(2),false]]),low=p.land,rise=gkRise(D),beach=gkBeach(D,f);p.land=(x,z)=>{const b=beach(x,z);return b===undefined?low(x,z)+rise(x,z):Math.max(low(x,z)+(D.shore[3]?26:0),p.sea+b)};
 await stepRest();const paint=gkPaint(D),painted=paintAll();await stepRest();
 const g=siteGroup(p,s.name+' site'),[x0,x1,z0,z1]=D.box,ground=new THREE.Mesh(siteSheet(D.bank?(x,z)=>{const y=p.land(x,z),e=D.bank>1?Math.max(...[[48,0],[-48,0],[0,48],[0,-48]].map(([a,b])=>p.land(x+a,z+b))):y;return y+clamp(Math.max(-y*.5,e-y),0,D.bank>1?24:8)}/* where a steep bank starts, the hillside would poke through; 2 for a sharper one */:p.land,x0,z0,x1-x0,z1-z0,D.fine||54,D.fine||50,3,y=>y<p.sea-(D.shore&&D.shore[3]?66:30)),paint);ground.receiveShadow=true;ground.renderOrder=-2;g.add(ground);
 for(const[a,b,c,e]of D.water||[]){const G=siteSheet(()=>p.sea+D.Y/f,a,c,b-a,e-c,24,24,4),P=G.attributes.position,A=[],L=Math.max(b-a,e-c);for(let i=0;i<P.count;i++){const t=b-a>e-c?(P.getX(i)-a)/L:(P.getZ(i)-c)/L;A.push(1,1,1,gkEase(clamp(Math.min(t,1-t)*7,0,1)))}G.setAttribute('color',new THREE.Float32BufferAttribute(A,4));const w=new THREE.Mesh(G,gkWater());w.receiveShadow=true;w.renderOrder=-1;w.name='water';g.add(w)}
 const near=new THREE.Group(),far=new THREE.Group();far.visible=false;g.add(near,far);await siteLayer(p,near,layer(0),true);await siteLayer(p,far,K=>gkTint(D,()=>gkFar(K,D)),true);
 // a phone's shadow picture gives a whole station about 26 dots, too few to tell the detailed shapes from the plain copy, so the plain copy casts the shadow
 if(innerWidth<700){const c=new THREE.Mesh(far.children[0].geometry,GK_CAST);c.castShadow=true;c.name='shadow';for(const o of near.children)o.castShadow=false;near.add(c)}/* from far away the plain copy is on show, and casts its own */
 await painted;p.swap=[near,far,34];if(D.water)p.tick=()=>gkWater().color.setHex(0x2f86ad).multiplyScalar(1-.72*U_NIGHT.value);HEROS.meshes.push(...g.children.filter(o=>o.isMesh),...near.children,...far.children);
}
let gkW=null;const gkWater=()=>gkW=gkW||new THREE.MeshStandardMaterial({color:0x2f86ad,roughness:.22,envMapIntensity:.5,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function gkStation(key,name,D){GK[name]=D;D.lights=D.lamps.slice(0,7);DRAWN[key]={em:D.stacks.flatMap(([x,z,H,r,n])=>n?[-1,1].map(i=>[x,z+i*r*.46,H]):[[x,z,H]]),lights:D.lights,prepare:(s,parts)=>gkPrepare(s,parts,D)}}
