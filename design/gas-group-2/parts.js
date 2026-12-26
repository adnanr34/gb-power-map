/* ---------- TRIAL, not part of the map: new shared parts for the second group of gas stations ----------
 For gaskit.js once the pictures are approved. Lengths as there: thousandths of a station's scale, 1000 stands for 70 m of height.
   gkFans    a low row of cooling cells, one round fan each, along x
   gkHouse   boiler house: flat, barrel or funnel-shaped top, with its chimney (plain, polished or in a lattice frame)
   gkShaft   round concrete chimney with two metal flues showing at the top
   gkTracks  a railway along z, with wires over it */
// L long, d deep, h to the deck, n fans; body, frame and fan colours
function gkFans(K,lv,{L,d,h=120,n,body=0x59646a,frame=0xb9b8ae,fan=0x8d9488}){
 const C=GKC,p=L/n,r=Math.min(p*.47,d*.42),X=i=>(i+.5)*p-L/2;
 if(!lv){K.bar(0,h*.09,0,L+8,h*.18,d+8,C.conc);K.bar(0,h*.52,0,L-6,h*.7,d-8,body);K.bar(0,h*.93,0,L+4,h*.14,d+4,frame);
  for(let i=0;i<n;i++){K.tube(X(i),h,0,r,r*.95,h*.26,fan,14,0,true);K.tube(X(i),h*1.22,0,r*.98,r*.98,h*.05,frame,14,0,true);K.add(new THREE.CircleGeometry(r*.92,14).rotateX(-Math.PI/2).translate(X(i),h*1.12,0),0x20272b)}
  for(let i=0;i<=n;i++)for(const s of[-1,1])K.bar(i*p-L/2,h*.52,s*(d/2-2),6,h*.7,6,frame)}
 if(lv===1){for(const s of[-1,1])for(let j=0;j<5;j++)K.bar(0,h*(.26+j*.13),s*(d/2-2.5),L-8,2.6,4,C.steel);
  for(let i=0;i<n;i++){for(const a of[0,1.05,2.1])K.bar(X(i),h*1.2,0,r*1.75,2,r*.24,C.galv,0,a+i*.4);K.tube(X(i),h*1.18,0,r*.17,r*.14,7,C.shade,8)}}
 if(lv===2){const a=L/2,b=d/2;K.rail([[-a,h,-b],[a,h,-b],[a,h,b],[-a,h,b],[-a,h,-b]],13,C.yellow,60);for(let j=0;j<10;j++)K.bar(a+58-j*6,h*(j+.5)/10,0,7,3,26,C.steel)}
}
// w across, d along, h to the eaves, T top of the funnel; chimney at 0, cz, radius r, top H.
// top: 'flat', 'funnel' (over the whole roof) or 'front' (a funnel over the -z end, a barrel roof behind); kind: 'plain', 'bright' or 'frame'
function gkHouse(K,lv,{w,d,h,T=h,H,r,cz=0,bands,top='flat',kind='plain',trim=GKC.trim,strip,seed=0}){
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
  else if(kind==='frame'){const m=f+(H-f)*.56;K.tube(0,f,cz,r*.97,r*.97,m-f,0xd9d8cd,24,0,true);K.tube(0,m-4,cz,r+5,r+5,H-m+4,0xe4e2d6,24,0,true);K.add(new THREE.CircleGeometry(r+3,24).rotateX(-Math.PI/2).translate(0,H-6,cz),0x171b1e);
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
function gkShaft(K,lv,r,H){
 const C=GKC,B=H-74;
 if(!lv){K.tube(0,0,0,r*1.08,r*1.06,14,C.conc,28);for(let j=0;j<4;j++)K.tube(0,B*j/4,0,r,r,B/4+1,[0xb1a896,0xaaa18f][j%2],28,0,true);K.tube(0,B-10,0,r+2,r+2,10,0x9d9584,28,0,true);K.add(new THREE.CircleGeometry(r,28).rotateX(-Math.PI/2).translate(0,B,0),0x8f897b);
  for(const s of[-1,1]){K.tube(0,B,s*r*.46,r*.42,r*.42,74,C.metal,18,0,true);K.add(new THREE.CircleGeometry(r*.41,18).rotateX(-Math.PI/2).translate(0,H-5,s*r*.46),0x171b1e)}}
 if(lv===1){for(let j=0;j<20;j++){const a=j/20*6.283;K.bar(r*Math.cos(a),B-104,r*Math.sin(a),4,20,9,0x2b2f30,0,-a)}for(const s of[-1,1])K.ring(0,H-30,s*r*.46,r*.42+1,2,C.shade,18);K.bar(0,34,r,40,62,6,C.trim);K.wash(0,20,r+6,r*1.6,260)}
 if(lv===2){const P=[];for(let j=0;j<=16;j++)P.push([(r-5)*Math.cos(j*.3927),B,(r-5)*Math.sin(j*.3927)]);K.rail(P,14,C.yellow,40);for(let j=0;j<B/26;j++)K.bar(r+5,20+j*26,0,3,2,12,C.steel)}
}
function gkTracks(K,lv,x,z0,z1,n){const L=z1-z0,m=(z0+z1)/2,g=z=>K.land(x,z);
 for(let i=0;i<n;i++){const u=x+(i-(n-1)/2)*52;for(let z=z0;z<z1;z+=100){const y=Math.max(g(z+50),0);if(!lv){K.bar(u,y+4,z+50,44,10,101,0x8d867a);for(const s of[-1,1])K.bar(u+s*9,y+11,z+50,2.6,4,101,0x5c5550)}if(lv===1)for(let j=0;j<5;j++)K.bar(u,y+9.5,z+10+j*20,28,2,7,0xb5afa2)}}
 if(lv===1)for(let z=z0+60;z<z1;z+=270){const y=g(z),e=n*26+14;for(const s of[-1,1])K.bar(x+s*e,y+60,z,5,120,5,GKC.galv);K.bar(x,y+118,z,e*2,5,5,GKC.galv);if(z+270<z1)for(let i=0;i<n;i++)K.rod([x+(i-(n-1)/2)*52,y+100,z],[x+(i-(n-1)/2)*52,g(z+270)+100,z+270],.9,GKC.ink,3)}}
