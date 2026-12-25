/* ---------- the gas family: parts shared by gas stations that are drawn by script ----------
 Each part is drawn round 0, 0 in thousandths of a station's scale and set in place with K.turn (sitekit.js), so a station's own
 file only holds its layout. `lv` is how close the camera is: 0 the shapes, 1 doors, glazing and pipes, 2 rails, ladders and stairs.
   gkBoiler   heat-recovery boiler in its tall casing, chimney end towards -z       gkStack   steel chimney
   gkIntake   stepped air-intake hoods over the turbine hall                        gkHall    clad hall with parapet
   gkTrafo    transformer between blast walls, bushings towards -z                  gkTank    storage tank */
const GKC={foot:0x5b666b,low:0x9aa5a8,mid:0xc3c8c5,pale:0xdcddd6,trim:0xecebe2,roof:0xc4c8c4,cream:0xe2e0d4,ink:0x39444a,steel:0x9aa5a8,shade:0x8d989d,metal:0xd2d7d6,conc:0xbab6a9,yellow:0xd9ab3a,galv:0xb9c0be,pipe:0xc8ccc8,green:0x64876f,brick:0xa5553f,blue:0x3d8dbb,blueD:0x2c6b94,blueL:0x6db3d4};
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
function gkStack(K,lv,x,z,r,H,foot=0){
 const C=GKC,at=[H-34,H-92,foot+(H-foot)*.36];
 if(!lv){K.tube(x,foot,z,r*1.32,r*1.2,18,C.shade,24);const n=Math.max(3,Math.round((H-foot-86)/62)),t=(H-86-foot)/n;
  for(let j=0;j<n;j++){K.tube(x,foot+j*t,z,r,r,t+1,[C.metal,0xdcdfdb,0xc9cfcf][j%3],24,0,true);K.tube(x,foot+(j+1)*t-3,z,r+1.6,r+1.6,4,C.shade,24,0,true)}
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
   g.setAttribute('position',new THREE.Float32BufferAttribute([...q(P(-1,A),P(-1,B),P(1,B),P(1,A)),...q(P(-1,B),P(-1,D),P(1,D),P(1,B)),...q(P(-1,D),P(-1,E),P(1,E),P(1,D))],3));g.computeVertexNormals();K.add(g,j%2?C.blue:0x4797c4);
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
