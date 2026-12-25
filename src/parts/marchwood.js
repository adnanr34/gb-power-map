/* ---------- Marchwood: two gas units on Southampton Water ----------
 Drawn by script from the shared parts in gaskit.js and sitekit.js. Lengths are in thousandths of the station's scale (the 1000-high
 chimneys stand for 70 m); -z faces the water. The arrangement follows the site plan in the Environment Agency permit
 (EPR/BL6217IM/V011, schedule 7) and photographs: two tall boiler houses with chimneys through their roofs, stepped blue air
 intakes over the gas turbine hall, the taller steam turbine hall beside it, the brick building towards the water, the indoor
 switchgear, and sea water taken in at one end of the waterfront and returned at the other. The gravel wharf and yachts next to it are real
 neighbours. Distances are squeezed so that it fits, and the site is turned to face the water where the map has it. */
const MARW={
 bx:[130,450],bz:-330,bw:212,bd:300,bh:580,r:47,H:1000,
 gt:[290,10,640,190,225],st:[-330,20,560,270,400],
 edge:[[-960,-300],[-900,-360],[-640,-360],[-600,-560],[-520,-740],[640,-770],[930,-740],[960,-640],[960,560],[880,640],[-880,640],[-960,560]],
 yard:[[-930,-330],[-560,-330],[-540,-620],[-400,-730],[620,-745],[720,-640],[720,470],[640,560],[-880,560],[-930,480]],
 roads:[[40,[-590,210],[-590,540],[690,540],[690,-540],[-190,-540],[-190,-190],[-590,-190],[-590,210]],[36,[-590,-190],[-740,-235],[-920,-235]],[36,[690,-640],[690,-540]],[40,[690,-540],[800,-560],[860,-690],[860,-900],[300,-960],[-560,-940]],[42,[300,540],[300,640],[300,740],[-200,800],[-1000,830]],[42,[300,740],[800,800],[1250,800]]],
 quay:[-700,800,-1290,-1040],
 lights:[[-560,-150],[-560,500],[660,500],[660,-500],[-160,-500],[-600,-1200],[500,-1230]]
};
MARW.stacks=MARW.bx.map(x=>[x,MARW.bz-MARW.bd/2+MARW.r+34]);
MARW.solids=[...MARW.bx.map(x=>[x,MARW.bz,MARW.bw,MARW.bd,MARW.bh]),[290,10,640,190,225],[-330,20,560,270,400],[-60,-390,120,190,190],[60,-650,330,84,84],[-760,-140,250,90,84],[-790,300,130,230,110],[-430,430,120,120,120],[-290,440,90,90,100],[-90,430,190,96,86],[130,250,120,96,60],[450,250,120,96,60],[-330,250,120,96,60],[790,-1010,1,1,1]];
function marInYard(x,z,m=0){const P=MARW.edge;let c=false,b=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,az]=P[i],[bx,bz]=P[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c;const u=bx-ax,v=bz-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v),0,1);b=Math.min(b,(ax+u*t-x)**2+(az+v*t-z)**2)}return c||b<m*m}

function marchwoodSimple(g,x,z,sc,w,d,em){
 g.rotation.y+=Math.PI;// so that the chimneys face the sea
 const a=g.rotation.y,C=Math.cos(a),S=Math.sin(a),f=sc/1000,Y=.125,P=TERG.attributes.position,old=new Map(),ease=t=>t*t*(3-2*t);
 const local=(px,pz)=>{const dx=px-x,dz=pz-z;return[(dx*C-dz*S)/f,(dz*C+dx*S)/f]},town=(px,pz)=>Math.min(1,...PLAZAS.map(q=>clamp((Math.hypot(px-q.x,pz-q.z)-q.R-.02)/.11,0,1)));
 // the real station stands just above the tide: bring its ground down to a level shelf, and let the water in as far as the quay
 const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST),R=Math.ceil(2.6/HST);
 for(let j=Math.max(0,cj-R);j<=Math.min(HH-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(HW-1,ci+R);i++){
  const n=j*HW+i,px=P.getX(n),pz=P.getZ(n),[u,v]=local(px,pz);let y=HY[n];
  const shore=-1200-Math.max(0,u-820)*1.05;// the shore slants away beyond the end of the quay
  if(v<shore&&v>-2100&&u>-900&&u<1500)y=Math.min(y,-.32);
  else if(HB[n]>=80){const e=Math.hypot(Math.max(0,-1080-u,u-1060)*(u<0?1.25:.62),Math.max(0,v-800,-1250-v)*(v<0?.6:1)),k=town(px,pz)*(1-ease(clamp((e-60)/470,0,1)));y+=(Y-y)*k}
  if(y!==HY[n]){old.set(n,HY[n]);HY[n]=y;P.setY(n,y)}
 }
 P.needsUpdate=true;TERG.computeVertexNormals();g.position.y=Y-.0305;
 const was=(px,pz)=>{const i=Math.floor((px-HM.x0)/HST),j=Math.floor((pz-HM.z0)/HST),u=(px-HM.x0)/HST-i,v=(pz-HM.z0)/HST-j,h=(a,b)=>{const n=hIdx(a,b);return old.has(n)?old.get(n):HY[n]};return h(i,j)*(1-u)*(1-v)+h(i+1,j)*u*(1-v)+h(i,j+1)*(1-u)*v+h(i+1,j+1)*u*v};
 siteHouses((px,pz)=>{const[u,v]=local(px,pz);return marInYard(u,v,60)||(v<-700&&v>-2000&&u>-950&&u<1100)},(px,pz)=>{const e=groundY(px,pz)-was(px,pz);return Math.abs(e)>1e-4?e:0});
 SITE_KEEP.push((px,pz)=>{const[u,v]=local(px,pz);return u>-1150&&u<1300&&v>-1200&&v<950});
 SITE_FACETS.push({box:[-930,1060,-1080,800],at:(u,v)=>[x+(u*C+v*S)*f,z+(-u*S+v*C)*f]});
 g.userData.n0=g.children.length;const U=v=>v*f,B=(mt,bx,bz,bw,bd,bh,by=0)=>g.add(mesh(rbox(U(bw),U(bh),U(bd),U(8)),mt,U(bx),.03+U(by),U(bz)));
 g.add(mesh(box(U(1560),.003,U(1180)),SM.conc2,U(-60),.0306,U(-90),false));{const[a,b,c,e]=MARW.quay;B(SM.conc,(a+b)/2,(c+e)/2,b-a,e-c,200,-196)}
 for(const u of MARW.bx)B(SM.clad,u,MARW.bz,MARW.bw,MARW.bd,MARW.bh);{const[u,v,p,q,h]=MARW.gt;B(SM.white,u,v,p,q,h)}{const[u,v,p,q,h]=MARW.st;B(SM.clad,u,v,p,q,h)}
 for(const u of MARW.bx)B(SM.cladB,u,-75,190,110,170,225);
 B(SM.clad,-760,-140,250,90,84);B(SM.clad,-790,300,130,230,110);
 for(const[u,v]of MARW.stacks){stack(g,SM.white,U(u),.03+U(570),U(v),U(MARW.r),U(430),1,SACC.gas);em(U(u),U(1000)+.03,U(v),.35)}
 g.add(mesh(cyl(U(62),U(62),U(120),20),SM.white,U(-430),.03+U(60),U(430)));
 trees(g,[[-1040,-120],[-1030,200],[1010,-300],[1010,60],[820,300],[500,700],[-420,720]].map(([p,q])=>[U(p),U(q)]),sc);
 return U(1000);
}

const MARG={x:-1130,z:-1320,w:2530,d:2420};
function marchwoodPaint(){
 const N=Q.lvl>=2?704:1408,cv=document.createElement('canvas'),q=N/MARG.w;cv.width=N;cv.height=Math.round(MARG.d*q);
 const c=cv.getContext('2d'),rnd=siteRnd,TAU=Math.PI*2;c.setTransform(q,0,0,q,-MARG.x*q,-MARG.z*q);c.lineCap=c.lineJoin='round';
 const{rect,blobby,line,stroke,soft}=siteBrush(c,q),poly=P=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()},disc=(x,z,r)=>{c.beginPath();c.arc(x,z,r,0,TAU)};
 // damp shore, then salt marsh with its creeks, on both sides of the quay
 soft('rgba(150,150,92,.85)',70,()=>{c.fillRect(-1300,-1330,2700,330)});soft('rgba(118,106,84,.95)',34,()=>{c.fillRect(-1300,-1400,2700,260)});
 for(let i=0;i<260;i++){const x=-1290+2680*rnd(i),z=-1180+230*rnd(i+.5);if(x>-720&&x<820)continue;c.fillStyle=['rgba(112,126,66,.55)','rgba(146,140,80,.5)','rgba(96,88,70,.5)'][i%3];c.beginPath();c.ellipse(x,z,14+34*rnd(i+.2),6+12*rnd(i+.7),rnd(i)*.6-.3,0,TAU);c.fill()}
 // rough grass and gorse round the site
 soft('rgba(134,154,82,.9)',60,()=>{poly([[-1040,-900],[1120,-900],[1120,760],[-1040,760]]);c.fill()});
 for(let i=0;i<420;i++){c.fillStyle=['rgba(96,128,58,.3)','rgba(176,178,104,.28)','rgba(206,180,70,.2)'][i%3];c.beginPath();c.ellipse(-1050+2170*rnd(i+.1),-900+1680*rnd(i+.6),14+34*rnd(i),8+16*rnd(i+.3),rnd(i)*3,0,TAU);c.fill()}
 // the open ground kept for growth, mown in bands
 c.save();poly([[735,-520],[940,-560],[940,560],[735,540]]);c.clip();rect('#90a75c',840,0,260,1300);for(let i=0;i<40;i++)if(i%2)rect('rgba(182,200,122,.28)',840,-600+i*32,260,16);c.restore();
 // compacted yard with a ragged edge
 const Y=MARW.yard;soft('rgba(160,152,112,.8)',36,()=>{blobby(Y);c.fill()});blobby(Y);c.fillStyle='#b4afa0';c.fill();c.save();blobby(Y);c.clip();
 for(let i=0;i<5200;i++){c.fillStyle=['rgba(222,217,200,.34)','rgba(96,92,82,.22)','rgba(146,150,110,.16)'][i%3];const s=3+rnd(i)*6;c.fillRect(-940+1680*rnd(i+.3),-760+1340*rnd(i+.7),s,s*.8)}c.restore();
 // cast bays round the main buildings
 for(let i=0;i<17;i++)for(let j=0;j<9;j++){const x=-640+i*74,z=-480+j*82;if(x>640||(x<-170&&z<-150))continue;const t=180+rnd(i*7+j*31)*16|0;rect(`rgb(${t+4},${t+2},${t-6})`,x,z,72,80)}
 // wharf: stained concrete, sand spilling from the heaps
 rect('#a8a394',50,-1165,1500,250);for(let i=0;i<20;i++)for(let j=0;j<3;j++){const t=166+rnd(i*5+j*17)*18|0;rect(`rgb(${t+3},${t},${t-9})`,-662+i*75,-1250+j*82,73,80)}
 soft('rgba(214,184,132,.95)',50,()=>{blobby([[150,-1180],[330,-1240],[560,-1225],[770,-1170],[760,-1050],[520,-1010],[230,-1030]]);c.fill()});soft('rgba(196,170,126,.6)',60,()=>{c.fillRect(60,-1090,740,70)});
 // roads: kerb, surface, wheel tracks, dashes
 for(const[w,...P]of MARW.roads){line(P,40);stroke('#cbc6b6',w+11)}for(const[w,...P]of MARW.roads){line(P,40);stroke('#73767a',w)}
 for(const[w,...P]of MARW.roads){line(P,40);stroke('rgba(152,154,152,.24)',w*.62);line(P,40);stroke('rgba(115,118,122,1)',w*.2);c.setLineDash([22,28]);c.lineCap='butt';line(P,40);stroke('#e6e2d2',3.4);c.setLineDash([]);c.lineCap='round'}
 // car park beside the brick building
 rect('#cbc6b6',470,-655,350,116);rect('#7c7e80',470,-655,340,106);for(const z of[-690,-620])for(let i=0;i<=11;i++)rect('#e8e4d6',308+i*29.4,z,2.6,38);
 // transformer bays with hatched keep-clear boxes, switchgear yard gravel
 for(const x of[...MARW.bx,-330]){rect('#8d897d',x,262,160,160);rect('#bfbaac',x,262,150,150)}c.strokeStyle='#d8b040';c.lineWidth=3;for(const x of[290,-90]){c.strokeRect(x-50,150,100,60);for(let i=0;i<4;i++){c.beginPath();c.moveTo(x-46+i*24,206);c.lineTo(x-22+i*24,154);c.stroke()}}
 rect('#8f8b80',-775,330,310,390);rect('#a39f93',-775,330,300,380);for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(214,210,196,.35)':'rgba(82,80,74,.28)';c.fillRect(-925+300*rnd(i),140+380*rnd(i+.5),5,4)}
 for(const[x,z,r]of[[-430,430,62],[-290,440,46]]){disc(x,z,r+18);c.fillStyle='#cbc6b6';c.fill();disc(x,z,r+13);c.fillStyle='#aaa697';c.fill()}
 for(let i=0;i<46;i++){c.fillStyle=i%3?'rgba(66,62,54,.07)':'rgba(236,230,212,.09)';c.beginPath();c.ellipse(-880+1560*rnd(i+3),-700+1240*rnd(i+9),20+60*rnd(i),12+26*rnd(i+1),rnd(i)*3,0,TAU);c.fill()}
 for(const[blur,al]of[[80,.34],[26,.42]])for(const[x,z,w,d,h]of MARW.solids)if(h>1)soft(`rgba(30,34,38,${al*Math.min(1,.45+h/400)})`,blur*Math.min(1,.35+h/300),()=>c.fillRect(x-w/2,z-d/2,w,d));
 // dissolve into the land at the edges
 c.globalCompositeOperation='destination-out';for(const[a,b,x,z,w,d]of[[-1130,-940,-1130,-1320,190,2420],[1400,1190,1190,-1320,210,2420]]){const G=c.createLinearGradient(a,0,b,0);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=G;c.fillRect(x,z,w,d)}
 {const G=c.createLinearGradient(0,1100,0,860);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=G;c.fillRect(-1300,860,2700,240)}c.globalCompositeOperation='source-over';
 const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.95,envMapIntensity:.05,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}

// yachts on their moorings: x, z, way they lie (the tide turns them together), size, colour of hull and sail cover
const MARY=[[-560,-1560],[-380,-1700],[-250,-1520],[-90,-1640],[70,-1530],[210,-1720],[-420,-1880],[-640,-1780],[40,-1860],[-180,-1960],[330,-1880],[480,-1660],[-760,-1640]];
function marYacht(K,lv,x,z,i){
 const r=siteRnd,s=.85+.35*r(i+.4),y=K.sea;K.turn(x,z,.35+.22*(r(i)-.5),()=>{const H=[0xf2f0e8,0x2f4f73,0xf2f0e8,0x7c2f33,0xe9ece8,0x23333f][i%6],J=[0x2f5f8f,0xf0ede2,0x8a3038,0x2c6b5a][i%4];
  if(!lv){const n=9,p=[],ix=[],L=t=>[(t-.5)*96*s,(t<.1?.72:t>.55?1-((t-.55)/.45)**2:1)*13*s];for(let k=0;k<=n;k++){const[a,w]=L(k/n),b=3*(k/n)**2;p.push(a,y+13*s+b,-w,a,y+1,-w*.72,a,y+1,w*.72,a,y+13*s+b,w);if(k)for(const[e,f]of[[0,1],[2,3]]){const o=4*(k-1);ix.push(o+e,o+f,o+4+e,o+f,o+4+f,o+4+e)}if(k){const o=4*(k-1);ix.push(o,o+4,o+3,o+3,o+4,o+7)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix.concat([0,3,1,1,3,2]));g.computeVertexNormals();K.add(g,H);
    K.block(4*s,y+12*s,0,40*s,8*s,13*s,0xf4f1e6,0,5,3);K.bar(12*s,y+66*s,0,2.2,108*s,2.2,0xe8e6dc);K.bar(-10*s,y+30*s,0,44*s,5,5,J)}
  if(lv===2){for(const e of[[46*s,0],[-46*s,0],[10*s,12*s],[10*s,-12*s]])K.rod([12*s,y+119*s,0],[e[0],y+14*s,e[1]],.5,0x6d7a80,3);K.bar(14*s,y+17*s,6.6*s,22*s,3,1,0x33484f);K.bar(14*s,y+17*s,-6.6*s,22*s,3,1,0x33484f)}})}
// a sand dredger alongside: red below, dark above, hold full of gravel, bridge aft
function marShip(K,lv){
 const y=K.sea;K.turn(330,-1352,0,()=>{
  if(!lv){const hull=(a,b,w,col)=>{const p=[],ix=[],n=14,H=t=>[(t-.5)*520,(t<.06?.86:t>.72?Math.sqrt(Math.max(0,1-((t-.72)/.28)**2)):1)*w];for(let k=0;k<=n;k++){const[u,q]=H(k/n),e=k/n>.72?14*((k/n-.72)/.28):0;p.push(u,y+a,-q,u,y+b+e,-q,u,y+b+e,q,u,y+a,q);if(k){const o=4*(k-1);ix.push(o,o+1,o+4,o+1,o+5,o+4,o+2,o+3,o+6,o+3,o+7,o+6,o+1,o+2,o+5,o+2,o+6,o+5)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex([0,3,1,1,3,2,...ix]);g.computeVertexNormals();K.add(g,col)};
   hull(-6,16,41,0x8d3b35);hull(16,46,42,0x2c3f52);K.block(30,y+44,0,280,14,62,0x3a4b58,0,4,2);K.block(30,y+56,0,262,5,46,0xcaa872,0,14,4);for(let j=0;j<4;j++)K.add(new THREE.ConeGeometry(30,17,9).scale(1.25,1,.72).translate(-68+j*66,y+67,0),0xd3b27c);
   K.block(-198,y+46,0,84,40,70,0xf0ede2,0,5,3);K.block(-192,y+85,0,66,28,60,0xf0ede2,0,5,3);K.block(-186,y+112,0,48,24,72,0xf0ede2,0,5,3);K.tube(-224,y+86,0,11,9,48,0xc65a35,12);K.bar(-182,y+158,0,3,46,3,0xe8e6dc);K.bar(190,y+80,0,4,58,4,0xe8e6dc)}
  if(lv===1){K.panes(-161.5,y+126,0,64,12,7,1,'x',3,.8);K.panes(-186,y+126,36.5,42,12,4,1,'z',5,.8);K.panes(-186,y+126,-36.5,42,12,4,1,'z',6,-.8);for(const q of[-1,1])for(let j=0;j<4;j++)K.bar(-226+j*19,y+64,q*35.4,8,8,1,0x33484f,5.5);
   K.rod([-130,y+62,30],[170,y+74,30],3,GKC.yellow,6);K.rod([170,y+60,-24],[60,y+128,-24],3,GKC.yellow,6);K.rod([60,y+60,-24],[60,y+128,-24],2,GKC.yellow,6);K.pool(-190,40,90,y+48,[.3,.22,.1])}
  if(lv===2){K.rail([[-250,y+46,38],[150,y+46,40]],13,0xe8e6dc,30,1.2);K.rail([[-250,y+46,-38],[150,y+46,-40]],13,0xe8e6dc,30,1.2)}})}

const marParts=(K,lv)=>{
 const M=MARW,C=GKC,[gx,gz,gw,gd,gh]=M.gt,[sx,sz,sw,sd,sh]=M.st;
 M.bx.forEach((x,i)=>{K.turn(x,M.bz,0,()=>gkBoiler(K,lv,{w:M.bw,d:M.bd,h:M.bh,H:M.H,r:M.r,s:i?1:-1,seed:i*40}));K.turn(x,-60,0,()=>gkIntake(K,lv,{w:196,d:150,y:gh+2,h:178,seed:i}));K.turn(x,250,0,()=>gkTrafo(K,lv))});
 K.turn(gx,gz,0,()=>gkHall(K,lv,{w:gw,d:gd,h:gh,rows:[[190,1,-300,300,20]],seed:2}));
 K.turn(sx,sz,0,()=>gkHall(K,lv,{w:sw,d:sd,h:sh,foot:30,rows:[[338,1,-250,250,16],[338,-1,-250,250,16],[120,1,-250,60,10]],seed:5}));
 K.turn(sx,250,0,()=>gkTrafo(K,lv,{w:104}));K.turn(-430,430,0,()=>gkTank(K,lv,{r:62,h:122}));K.turn(-290,440,0,()=>gkTank(K,lv,{r:46,h:100}));
 MARY.forEach(([x,z],i)=>marYacht(K,lv,x,z,i));marShip(K,lv)};

function marchwoodShell(K){
 const C=GKC,rnd=siteRnd,M=MARW;marParts(K,0);
 // feed-water building beside the first boiler; ducts from the turbines into the boilers
 K.wall(-60,-390,118,190,7,0,[[24,C.foot],[186,C.pale]]);K.block(-60,184,-390,126,7,198,C.roof,2,7,3);
 for(const x of M.bx){K.duct([[-190,x,130,92,118,12],[-120,x,112,62,84,12],[-84,x,104,54,74,12]],C.steel);K.block(x,0,-130,150,44,90,C.low,1,4,2)}
 // lower steps on the water side of the steam turbine hall
 K.wall(-250,-150,300,78,7,0,[[24,C.foot],[212,C.mid]]);K.block(-250,210,-150,308,7,84,C.roof,2,7,3);K.wall(-540,-140,110,60,6,0,[[24,C.foot],[130,C.pale]]);K.block(-540,128,-140,116,6,66,C.roof,2,6,2);
 // brick building towards the water
 K.wall(60,-650,330,84,5,0,[[14,C.foot],[82,C.brick]]);K.block(60,80,-650,342,8,96,C.cream,2,5,3);K.block(-40,88,-650,60,18,44,C.mid,1,4,2);
 // stores; switchgear hall; water treatment
 K.wall(-760,-140,250,90,6,0,[[20,C.foot],[80,C.mid]]);K.block(-760,78,-140,260,8,100,C.roof,2,8,3);
 K.wall(-790,300,130,230,7,0,[[20,C.foot],[108,C.pale]]);K.add(K.skin([[104,-790,300,68,118,8],[114,-790,300,68,118,8],[114,-790,300,61,111,6]]),C.blueD);
 K.wall(-90,430,190,96,6,0,[[18,C.foot],[82,C.mid]]);K.block(-90,80,430,198,7,104,C.roof,2,6,3);
 for(const[x,z]of[[560,240],[610,330]])K.block(x,0,z,70,46,54,C.cream,1,4,3);
 // quay: concrete deck on a sheet-pile wall
 {const[a,b,c,e]=M.quay,y=K.sea;K.block((a+b)/2,-14,(c+e)/2,b-a,17,e-c,0xaaa596,0,3,2);K.bar((a+b)/2,(y-60)/2,c+9,b-a-6,-(y-60),8,0x7d7568);for(let x=a+12;x<b;x+=24){K.bar(x,(y+26)/2-6,c+4,11,-(y+26)-12,9,0x9a9284);K.bar(x,y-14,c+4,11,80,9,0x5f6a4c)}for(let x=a+60;x<b;x+=100)K.bar(x,y*.5,c-5,9,-y*.95,9,0x5b4a38);K.bar((a+b)/2,-16,c-2,b-a+8,14,12,C.conc);for(const s of[a,b])K.bar(s,(y-60)/2,(c+e)/2,8,-(y-60),e-c,0x8a8275);
  // armour stone where the shore carries on
  for(let i=0;i<70;i++){const L=i%2,x=L?a-10-330*rnd(i):b+10+300*rnd(i),z=-1110-110*rnd(i+.5),g=new THREE.IcosahedronGeometry(13+13*rnd(i+.2),0);g.scale(1.2,.75,1).rotateY(i);K.add(g.translate(x,K.land(x,z)+5,z),[0x8f8b80,0xa39e90,0x79766d][i%3])}
  // heaps of dredged sand and gravel
  for(const[x,z,r,h,c]of[[300,-1150,92,72,0xd9bb86],[430,-1120,110,92,0xe0c592],[585,-1145,98,80,0xcfae78],[705,-1120,66,50,0xb9aa92]]){const g=new THREE.ConeGeometry(r,h,18,4,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+h/2)/h,k=1+.13*Math.sin(Math.atan2(p.getZ(i),p.getX(i))*3+x)*(1-t);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);if(t>.98)p.setY(i,p.getY(i)-h*.08)}g.computeVertexNormals();K.add(g.translate(x,h/2+1,z),c)}
  // where the sea water comes in: pump house and screens; and where it goes back
  K.wall(-570,-1190,150,86,5,2,[[20,C.foot],[74,C.brick]]);K.block(-570,72,-1190,160,7,96,C.cream,2,5,3);for(let j=0;j<4;j++)K.bar(-624+j*36,y*.5,c-4,26,-y*1.05,12,0x2a3236);for(let j=0;j<5;j++)K.bar(-642+j*36,y*.5,c-10,7,-y+16,20,C.conc);
  K.bar(760,y*.55,c-4,70,-y*.8,10,0x1f2a2e);K.add(new THREE.TorusGeometry(38,6,6,18,Math.PI).translate(760,y*.62,c-6),C.conc)}
 // screening woods, thickest inland
 M.trees=[];let t=0;for(const[cx,cz,rx,rz,n]of[[-1010,60,40,330,9],[1050,-40,60,470,20],[-430,730,420,40,15],[720,700,300,44,13],[1010,-820,90,60,5],[-1000,-760,90,110,7],[120,900,620,60,14]])for(let i=0;i<n;i++){t++;const a=rnd(t)*6.28,r=Math.sqrt(rnd(t+.4)),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(marInYard(x,z,22)||(Math.abs(x-300)<60&&z>600)||(z>700&&z<860&&n<20&&Math.abs(z-790)<46))continue;const q=.62+.55*rnd(t+.8);K.tree(x,z,q,t);M.trees.push([x,z,q]);if(i%2)K.bush(x+36*Math.cos(a*3),z+30*Math.sin(a*3),12+8*rnd(t),t,[0x5c8439,0xc9a938,0x4b7334])}
 for(let i=0;i<26;i++){const x=750+170*rnd(i),z=-480+980*rnd(i+.5);K.bush(x,z,9+7*rnd(i+.2),i,[0x6f8f45,0xcbb044,0x5c8439])}
}
function marchwoodBuildings(K){
 const C=GKC,rnd=siteRnd,M=MARW;marParts(K,1);const[gx,gz,gw,gd,gh]=M.gt,[sx,sz,sw,sd,sh]=M.st,F=gz+gd/2,G=sz+sd/2;
 // turbine hall front: great doors under the blue pipe bridge that runs the length of the station
 for(const x of M.bx){K.bar(x,62,F+1,112,120,5,C.trim);for(let j=0;j<9;j++)K.bar(x,10+j*12.6,F+4,102,11,3,j===5?0x7f98a0:0xced1ca);K.panes(x+92,70,F+.6,50,60,2,3,'z',x,.7);K.wash(x,120,F+6,180,90);K.pool(x,F+66,96,7,[.55,.38,.17]);
  for(let j=-1;j<2;j++)K.pipe([[x+j*14,150,F],[x+j*14,150,216],[x+j*14,92,238]],4,C.steel,10)}
 for(const y of[150,166])for(const z of[F+22,F+44])K.bar(100,y,z,1090,4,4,C.blueD);for(let j=0;j<=14;j++){const x=-440+j*77;K.rod([x,150,F+22],[x+38,166,F+22],1.8,C.blue,4);K.rod([x+38,166,F+44],[x+77,150,F+44],1.8,C.blue,4);if(j%2===0)for(const z of[F+22,F+44])K.bar(x,75,z,7,150,7,C.blueD)}
 for(const[k,z,r,c]of[[0,F+27,5,C.pipe],[1,F+34,4,C.yellow],[2,F+40,3.6,0x7899a2]])K.pipe([[-444,156,z],[644,156,z]],r,c);
 // steam turbine hall: big door, side louvres, stair tower, rooflights
 K.bar(sx-190,68,G+1,104,132,5,C.trim);for(let j=0;j<10;j++)K.bar(sx-190,10+j*12.8,G+4,94,11,3,j===6?0x7f98a0:0xced1ca);K.wash(sx,150,G+6,360,150);K.block(sx-sw/2-15,0,60,32,sh*.86,64,C.mid,1,4,3);for(let j=0;j<4;j++)K.bar(sx-sw/2-32,60+j*78,60,3,22,20,0x41606c,5.5);
 for(const y of[70,230])for(let j=0;j<4;j++)K.bar(sx-sw/2-1,y+j*9,-50,4,3.4,90,C.steel);K.bar(sx,sh*.55,G+1,sw-20,5,3,C.shade);for(let i=0;i<5;i++)K.bar(sx-220+i*110,sh+9.5,0,46,3,80,0x86a8b2,i%2?5.3:4);
 K.panes(-250,150,-189.8,260,26,14,1,'z',60,-.7);K.panes(-60,120,-485.6,90,24,5,1,'z',61,-.7);
 // brick building: two rows of windows, white sills, entrance canopy
 for(const s of[-1,1])for(let f=0;f<2;f++)for(let i=0;i<11;i++){const x=-88+i*29.6;K.bar(x,26+f*31,-650+s*42.6,18,17,2,0x3f5e70,rnd(i+f*20+s)<.7?5.75:4);K.bar(x,16.5+f*31,-650+s*43.4,21,2.4,4,C.cream)}K.block(60,34,-598,56,4,24,C.blueD,0,3,2);K.pool(60,-588,80,7,[.5,.36,.18]);for(const s of[-1,1])K.panes(60+s*165.6,42,-650,52,20,3,1,'x',70+s,.7*s);
 // stores, switchgear hall, water treatment: doors and glazing
 for(let i=0;i<4;i++){K.bar(-850+i*60,28,-94,44,50,3,C.trim);for(let j=0;j<4;j++)K.bar(-850+i*60,10+j*12,-92,38,10.6,2,0xced1ca)}K.panes(-90,56,478.6,150,18,8,1,'z',80,.7);K.bar(-724,30,300,3,56,60,C.trim);K.panes(-724.4,84,300,190,16,8,1,'x',82,.6);
 // cables from the switchgear to the overhead line: bushings, posts and a terminal gantry
 for(let r=0;r<2;r++)for(let j=-1;j<2;j++){const x=-655+0*r,z=250+r*130+j*34;K.bar(x,22,z,6,44,6,C.galv);K.tube(x,44,z,4,2.4,46,0x7c3f2e,8);for(let k=0;k<5;k++)K.tube(x,48+k*8,z,6.4,6.4,2.2,0x7c3f2e,8);K.rod([x,90,z],[-724,96,z],1.1,C.steel,4)}
 for(const x of[-900,-660])for(const q of[-7,7])K.bar(x+q,90,478,4,180,4,C.galv);K.bar(-780,176,478,256,6,14,C.galv);for(let j=0;j<3;j++){K.tube(-850+j*70,140,478,3,3,34,0x7c3f2e,6);K.rod([-850+j*70,142,478],[-820+j*30,112,414],1.2,C.steel,4)}
 // cooling water pipes from the quay
 for(const q of[-1,1])K.pipe([[-570+q*14,16,-1146],[-570+q*14,16,-1080],[-570+q*14,-14,-1050]],10,0x7899a2,20);
 // gas arrives in yellow along the east side
 K.pipe([[560,18,212],[560,18,180],[646,18,180],[646,18,-60],[646,90,-60],[600,90,-60]],6,C.yellow,18);K.pipe([[610,18,303],[650,18,303],[650,18,190]],5,C.yellow,14);
 // wharf: conveyor over the heaps, hopper, cabins
 K.rod([230,14,-1070],[470,112,-1080],5,C.blueD,6);K.rod([230,4,-1070],[470,102,-1080],3,0x2d3432,5);for(const[x,h]of[[330,46],[430,86]])for(const q of[-12,12])K.rod([x,0,-1075+q*1.6],[x,h,-1075+q*.4],2.4,C.steel,4);K.tube(150,44,-1110,16,40,44,C.blue,4);for(const a of[-1,1])for(const b of[-1,1])K.bar(150+a*20,24,-1110+b*20,5,48,5,C.steel);
 for(const[x,z,c]of[[-330,-1090,0x3d8dbb],[-250,-1090,0xe2e0d4],[60,-1080,0x7f9a6a]])K.block(x,3,z,64,32,30,c,1,2,2);for(let x=-660;x<800;x+=130){K.tube(x,2,-1272,5,4,12,0x2d3432,8);K.tube(x,14,-1272,7,7,3,0x2d3432,8)}
 // mooring buoys
 for(let i=0;i<16;i++){const x=-760+1300*rnd(i+.2),z=-1480-480*rnd(i+.8);K.add(new THREE.IcosahedronGeometry(6,1).translate(x,K.sea+2,z),i%4?0xe07a35:0xe8d24a)}
 for(const[x,z,s]of[[-618,-130,2],[-618,480,2],[-300,568,-1],[60,568,-1],[420,568,-1],[718,430,0],[718,60,0],[718,-320,0],[300,-512,-1],[-160,-560,1],[-480,-1080,-1],[0,-1080,-1],[800,-900,2],[860,-1090,0]])K.lamp(x,z,s);
 for(const[x,z]of M.stacks){const g=new THREE.CylinderGeometry(M.r+2,M.r+3,330,18,3,true).translate(x,760,z).toNonIndexed(),p=Array.from(g.attributes.position.array),k=[];for(let j=1;j<p.length;j+=3){const f=Math.max(0,1-(p[j]-595)/330)**1.6;k.push(.4*f,.29*f,.15*f)}K.glow.push([p,k])}
}
function marchwoodEquipment(K){
 const C=GKC,rnd=siteRnd,M=MARW;marParts(K,2);
 K.fence([...M.edge.slice(1),M.edge[0],M.edge[1]].slice(0,-1));K.rail([[-690,3,-1284],[790,3,-1284]],14,C.yellow,44);
 const cols=[0xd8dad6,0xa4473b,0x3f6d91,0x2f3a42,0xe5e2d6,0x7f8f86];for(let i=0;i<11;i++)for(const[z,o]of[[-690,1],[-620,4]])if((i*3+o)%4)K.car(323+i*29.4,z,cols[(i*5+o)%6],Math.PI/2*(z<-650?1:-1));
 K.car(690,120,0xe9e7dc,Math.PI/2);K.car(-300,540,0x3f6d91,0);K.lorry(540,-948,0xd9ab3a,0xd3b27c,.07);K.lorry(100,540,0xe9e7dc,0x5f8794,0);K.lorry(-300,-1140,0x3d8dbb,0xd3b27c,.2);
 // loading shovel at the heaps
 K.turn(620,-1050,2.4,()=>{K.block(0,8,0,46,16,24,C.yellow,0,4,3);K.block(-6,24,0,20,20,20,0x33444f,4,3,2);K.rod([18,18,8],[44,10,8],2.4,C.yellow,5);K.rod([18,18,-8],[44,10,-8],2.4,C.yellow,5);K.block(50,2,0,14,14,32,0x4a5459,0,2,2);for(const a of[-14,16])for(const b of[-13,13])K.add(new THREE.CylinderGeometry(9,9,7,12).rotateX(Math.PI/2).translate(a,9,b),0x24292d)});
 for(const[x,z,v]of[[180,140],[200,146],[-420,200,0xd6e04a],[520,150],[60,-575,0x5d7da0],[82,-580,0xb5564a],[-520,-1240,0xd6e04a],[-180,-1236],[250,-1262],[-640,260,0xd6e04a],[340,-585,0x5d7da0],[640,-1000]])K.person(x,z,2,0,v);
 for(const[x,z,c]of[[600,480,0x5f8794],[560,480,0xb8613f],[-500,360,0x7f9a6a]])K.block(x,3,z,30,32,62,c,1,2,2);
 // gulls on the quay edge and over the heaps
 for(let i=0;i<12;i++){const x=-420+90*i+30*rnd(i),fly=i%3===0,y=fly?90+80*rnd(i+.5):18,z=fly?-1200-120*rnd(i):-1285;K.bar(x,y,z,5,2.6,2.6,0xf4f2ea);if(fly){K.bar(x,y+2,z+5,3,1,9,0xe4e6e4,0,0,.35);K.bar(x,y+2,z-5,3,1,9,0xe4e6e4,0,0,-.35)}}
 // reeds and sea-lavender along the marsh either side of the quay
 for(let i=0;i<220;i++){const s=i%2,x=s?-730-330*rnd(i):830+340*rnd(i),z=-1010-130*rnd(i+.4),y=K.land(x,z);if(y<K.sea+4)continue;const h=10+13*rnd(i+.6);K.add(new THREE.ConeGeometry(1.7,h,3).rotateZ((rnd(i)-.5)*.35).translate(x,y+h/2,z),[0x8b9a4a,0x9c9a55,0xa08cb0,0x7d9246][i%4],-1)}
}

// the plain copy for a distance: the same outlines, without the parts nobody could see
function marchwoodFar(K){
 const M=MARW,C=GKC,[a,b,c,e]=M.quay;for(const[x,z,w,d,h]of M.solids)if(h>1)K.bar(x,h/2,z,w,h,d,h===84&&w===330?C.brick:h===110?C.blueD:C.pale);
 for(const x of M.bx)K.bar(x,315,-60,196,178,110,C.blue);for(const[x,z]of M.stacks){K.tube(x,570,z,M.r,M.r,430,C.metal,10,0,true);for(const y of[660,908,966])K.tube(x,y-6,z,M.r+17,M.r+17,8,C.shade,10)}
 K.bar((a+b)/2,(K.sea-60)/2,(c+e)/2,b-a,60-K.sea,e-c,0x9a9284);for(const[x,z,r,h,k]of[[300,-1150,92,72,0xd9bb86],[430,-1120,110,92,0xe0c592],[585,-1145,98,80,0xcfae78]])K.add(new THREE.ConeGeometry(r,h,8,1,true).translate(x,h/2+1,z),k);
 K.bar(330,K.sea+18,-1352,500,56,80,0x2c3f52);K.bar(132,K.sea+90,-1352,84,90,70,0xf0ede2);
 for(const[x,z]of MARY){K.bar(x,K.sea+8,z,84,14,22,0xf2f0e8);K.bar(x+10,K.sea+62,z,4,100,4,0xe8e6dc)}
 for(const[x,z,q]of M.trees)K.add(new THREE.IcosahedronGeometry(33*q,0).translate(x,K.land(x,z)+44*q,z),0x5d8a3c,-1);
}

function prepareMarchwood(s,parts){
 const M=MARW,bands=merge(M.stacks.map(([x,z])=>new THREE.CylinderGeometry(M.r+1.4,M.r+1.4,46,28).translate(x,881,z)));bands.scale(.001,.001,.001);parts.push(['fuel',bands]);
 const p=sitePlace(s,M.solids,[['buildings',24,marchwoodBuildings,true],['equipment',14,marchwoodEquipment,false]]);
 const g=siteGroup(p,'Marchwood site'),G=MARG,ground=new THREE.Mesh(siteSheet(p.land,G.x,G.z,G.w,G.d,51,48,3,y=>y<p.sea-30),marchwoodPaint());ground.receiveShadow=true;ground.renderOrder=-2;
 g.add(ground);
 const near=new THREE.Group(),far=new THREE.Group();far.visible=false;g.add(near,far);siteLayer(p,near,marchwoodShell,true);siteLayer(p,far,marchwoodFar,true);p.swap=[near,far,34];HEROS.meshes.push(ground,...near.children,...far.children);
}
DRAWN.marchwood={stacks:MARW.stacks,lights:MARW.lights,prepare:prepareMarchwood};
