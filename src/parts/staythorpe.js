/* ---------- Staythorpe: four gas units beside the River Trent in Nottinghamshire ----------
 Drawn by script with the shared tools in sitekit.js. Lengths are in thousandths of the station's scale (the 1000-high
 chimneys stand for 75 m), x runs from the cooling towers to the chimneys and +z faces the river.
 The arrangement follows the site plan in the Environment Agency permit (EPR/VP3538XX/V005, schedule 7) and photographs of
 the real station: two halls, each shared by two units; chimneys in two close pairs; three long banks holding 28 cooling fans;
 two big tanks beside the chimneys; the old brick pump house on its arches; the bend of the Trent; the railway to the north.
 Distances are squeezed together so that it fits on the map. Doors, fittings, fields and small buildings are illustrative.
   staythorpeSimple   levels the land when the map is built, and draws the simple model used from far away
   staythorpePaint    paints the yard, fields, railway bed, river banks and soft contact shadows
   staythorpeRiver    the moving water
   staythorpeShell, staythorpeBuildings, staythorpeEquipment   the shapes, in order of how close the camera must be */
const STAY={
 halls:[-460,50],hx:60,bx:330,cx:530, // centre of each hall (z); then x of the halls, boilers and chimneys
 // each unit: centre of its boiler, of its half of the hall, and of its chimney (z)
 units:[[-578,-560,-504],[-342,-360,-416],[-68,-50,6],[168,150,94]],
 tanks:[[790,-560],[790,-345]],
 // cooling banks: first fan, how many; all run the same way
 banks:[[-430,-330,7],[-343,-106,14],[-435,257,7]],run:[-.788,.616],pitch:58,turn:.6636,
 wells:[[-565,540,70,96],[-490,474,36,58]], // tanks beside the pump house: x, z, radius, height
 // the whole compound, and the paved part of it
 edge:[[-835,-690],[-660,-742],[900,-742],[968,-690],[972,150],[900,290],[640,345],[-60,360],[-235,430],[-420,560],[-560,650],[-690,640],[-860,560],[-1010,430],[-1012,330],[-900,190],[-840,-20]],
 yard:[[-300,-745],[620,-742],[925,-742],[972,-600],[970,40],[880,150],[700,215],[660,350],[200,352],[-220,350],[-312,250],[-306,-200],[-312,-600]],
 // roads: width, then corner points
 roads:[[42,[-258,-712],[928,-712],[928,95],[642,95]],[46,[-258,-712],[-258,308],[642,308],[642,-712]],[42,[-258,-205],[642,-205]],[42,[-258,-712],[-640,-712],[-640,-640]],
  [38,[-258,-300],[-359,-239],[-690,20],[-800,106]],[40,[-258,-20],[-330,30],[-927,496],[-1030,640],[-1080,780],[-1230,815],[-1420,800]],[36,[-258,308],[-300,350],[-400,428]]],
 rail:[[-1330,-775],[-900,-842],[0,-866],[1000,-832],[1750,-765],[2260,-690]],
 river:[[420,2150],[0,1960],[-460,1660],[-770,1300],[-800,1060],[-646,865],[-400,695],[-110,605],[250,570],[650,565],[1050,520],[1560,345],[2050,340],[2450,250]],half:92,
 // fields: colour, way the rows run, corners. Bare soil, oilseed rape and young corn, as in spring
 fields:[['116,160,70',.2,[-560,1080],[-330,900],[-60,810],[330,775],[370,1130],[-420,1290]],['214,190,52',1.35,[-330,1385],[390,1215],[450,1600],[60,1740]],['148,108,82',-.12,[470,775],[980,735],[1070,1130],[520,1190]],
  ['150,112,86',1.45,[1050,-640],[1490,-590],[1500,-190],[1060,-160]],['140,170,84',.1,[1060,-90],[1440,-110],[1400,120],[1065,215]],['214,190,52',.15,[1160,740],[1660,560],[1760,900],[1240,1090]]],
 // where the lights stand that show from far away at night
 lights:[[-240,-690],[-240,280],[620,-190],[620,290],[-700,60],[-560,300],[900,-150]],
 S:null
};
{const[dx,dz]=STAY.run;STAY.fans=STAY.banks.map(([x,z,n])=>Array.from({length:n},(_,i)=>[x+dx*i*STAY.pitch,z+dz*i*STAY.pitch]));STAY.mid=STAY.banks.map(([x,z,n])=>[x+dx*(n-1)*STAY.pitch/2,z+dz*(n-1)*STAY.pitch/2,n])}
STAY.stacks=STAY.units.map(u=>[STAY.cx,u[2]]);
// solid shapes that shade the ground and their neighbours: x, z, width, depth, height (a cooling bank is a row of small ones)
STAY.blocks=[...STAY.halls.map(z=>[STAY.hx,z,300,400,215]),...STAY.units.flatMap(([b,,c])=>[[STAY.bx,b,190,130,400],[STAY.cx,c,80,80,300],[-160,b,58,62,60]]),...STAY.tanks.map(([x,z])=>[x,z,160,160,120]),[790,-90,150,120,70],[-385,-640,190,62,46],[-560,-545,170,96,70]];
STAY.solids=[...STAY.blocks,...STAY.fans.flat().map(([x,z])=>[x,z,86,86,88]),...STAY.wells.map(([x,z,r,h])=>[x,z,r*1.8,r*1.8,h])];
// the river's centre line: x, z, half width, and the direction across it (towards the station)
function stayRiver(){
 if(STAY.S)return STAY.S;const n=128,c=new THREE.CatmullRomCurve3(STAY.river.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),S=[];
 for(let i=0;i<=n;i++){const t=i/n,p=c.getPointAt(t),d=c.getTangentAt(t),e=Math.min(t,1-t);S.push([p.x,p.z,STAY.half*(.62+.38*Math.min(1,e*7))*(1+.09*Math.sin(t*23)),d.z,-d.x])}
 return STAY.S=S;
}
const stayAt=(t,off)=>{const S=stayRiver(),[x,z,w,nx,nz]=S[Math.round(t*(S.length-1))];return[x+nx*off,z+nz*off,Math.atan2(nx,nz)]};
// nearest point on the river: how far away, and how far along
function stayNear(x,z){let b=1e9,k=0;const S=stayRiver();for(let i=0;i<S.length;i++){const d=(S[i][0]-x)**2+(S[i][1]-z)**2;if(d<b){b=d;k=i}}return[Math.sqrt(b),k/(S.length-1),S[k][2]]}
// inside the compound, or within m of its edge
function stayInYard(x,z,m=0){
 const P=STAY.edge;let c=false,b=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,az]=P[i],[bx,bz]=P[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c;const u=bx-ax,v=bz-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v),0,1);b=Math.min(b,(ax+u*t-x)**2+(az+v*t-z)**2)}
 return m<0?c&&b>m*m:c||b<m*m;
}

function staythorpeSimple(g,x,z,sc,w,d,em){
 const a=g.rotation.y,C=Math.cos(a),S=Math.sin(a),f=sc/1000,Y=Math.max(.13,groundY(x,z)),P=TERG.attributes.position;
 const local=(px,pz)=>{const dx=px-x,dz=pz-z;return[(dx*C-dz*S)/f,(dz*C+dx*S)/f]},old=new Map(),town=(px,pz)=>Math.min(1,...PLAZAS.map(q=>clamp((Math.hypot(px-q.x,pz-q.z)-q.R-.12)/.4,0,1)));
 // a flood plain is flat: level the yard, then a wide strip along the river that falls gently downstream
 const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST),R=Math.ceil(5/HST),ease=t=>t*t*(3-2*t),ends=[0,1].map(t=>{const[u,v]=stayAt(t,0);return groundY(x+(u*C+v*S)*f,z+(-u*S+v*C)*f)});
 for(let j=Math.max(0,cj-R);j<=Math.min(HH-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(HW-1,ci+R);i++){
  const n=j*HW+i,px=P.getX(n),pz=P.getZ(n);if(HB[n]<80)continue;const[u,v]=local(px,pz);
  const[r,t]=stayNear(u,v),fall=t<.34?ends[0]+(Y-ends[0])*ease(t/.34):t<.68?Y:Y+(ends[1]-Y)*ease((t-.68)/.32);
  let y=HY[n];const kr=town(px,pz)*(1-ease(clamp((r-270)/560,0,1)));y+=(fall-y)*kr;
  const ry=Math.hypot(Math.max(0,-960-u,u-1000),Math.max(0,-900-v,v-640)),ky=town(px,pz)*(1-ease(clamp((ry-150)/480,0,1)));y+=(Y-y)*ky;
  if(y!==HY[n]){old.set(n,HY[n]);HY[n]=y;P.setY(n,y)}
 }
 P.needsUpdate=true;g.position.y=Y-.0305;
 const was=(px,pz)=>{const i=Math.floor((px-HM.x0)/HST),j=Math.floor((pz-HM.z0)/HST),u=(px-HM.x0)/HST-i,v=(pz-HM.z0)/HST-j,h=(a,b)=>{const n=hIdx(a,b);return old.has(n)?old.get(n):HY[n]};return h(i,j)*(1-u)*(1-v)+h(i+1,j)*u*(1-v)+h(i,j+1)*(1-u)*v+h(i+1,j+1)*u*v};
 siteHouses((px,pz)=>{const[u,v]=local(px,pz);return stayInYard(u,v,40)},(px,pz)=>{const e=groundY(px,pz)-was(px,pz);return Math.abs(e)>1e-4?e:0});
 SITE_KEEP.push((px,pz)=>{const[u,v]=local(px,pz);if(u<-1300||u>2600||v<-1050||v>2350)return false;return stayInYard(u,v,200)||stayNear(u,v)[0]<330||STAY.fields.some(F=>{let c=false;const Q=F.slice(2);for(let i=0,j=Q.length-1;i<Q.length;j=i++)if((Q[i][1]>v)!==(Q[j][1]>v)&&u<(Q[j][0]-Q[i][0])*(v-Q[i][1])/(Q[j][1]-Q[i][1])+Q[i][0])c=!c;return c})});
 // ---- the simple model: it goes when the detailed one arrives ----
 g.userData.n0=g.children.length;const U=v=>v*f,B=(mt,bx,by,bz,bw,bh,bd)=>g.add(mesh(rbox(U(bw),U(bh),U(bd),U(8)),mt,U(bx),.03+U(by),U(bz)));
 // the river, seen from far off
 {const Q=stayRiver(),pos=[],ix=[];Q.forEach(([u,v,h,nx,nz],i)=>{const k=Math.min(1,Math.min(i,Q.length-1-i)/9);for(const q of[1,-1]){const lu=u+nx*h*q*k,lv=v+nz*h*q*k;pos.push(U(lu),siteLand(x+(lu*C+lv*S)*f,z+(-lu*S+lv*C)*f)-g.position.y+.007,U(lv))}if(i){const o=2*i;ix.push(o-2,o-1,o,o-1,o+1,o)}});
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setIndex(ix);q.computeVertexNormals();if(q.attributes.normal.getY(20)<0){ix.reverse();q.setIndex(ix);q.computeVertexNormals()}const plain=q.toNonIndexed();plain.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(plain.attributes.position.count*2),2));g.add(mesh(plain,SM.water,0,0,0,false))}
 g.add(mesh(box(U(1240),.003,U(1090)),SM.conc2,U(335),.0306,U(-197),false));road(g,U(-258),U(-205),U(928),U(-205),U(46));road(g,U(-258),U(308),U(642),U(308),U(46));
 for(const v of STAY.halls){B(SM.white,STAY.hx,0,v,300,205,400);for(const q of[-150,-50,50,150])B(SM.conc2,STAY.hx-40,204,v+q,190,30,62)}
 for(const[b]of STAY.units)B(SM.clad,STAY.bx,0,b,190,398,130);
 for(const[u,v]of STAY.stacks){stack(g,SM.white,U(u),.03,U(v),U(35),U(1000),1,SACC.gas);em(U(u),U(1000)+.03,U(v),.3)}
 for(const[u,v]of STAY.tanks)g.add(mesh(cyl(U(80),U(80),U(122),20),SM.white,U(u),.03+U(61),U(v)));
 for(const[u,v,n]of STAY.mid){const q=mesh(rbox(U(n*STAY.pitch),U(86),U(92),U(5)),SM.conc,U(u),.03,U(v));q.rotation.y=STAY.turn;g.add(q)}
 for(const[u,v]of STAY.fans.flat())g.add(mesh(cyl(U(21),U(24),U(26),12),SM.white,U(u),.03+U(98),U(v)));
 trees(g,[[-780,-420],[-846,-640],[1010,-300],[1010,60],[420,410],[120,415],[-1050,120]].map(([p,q])=>[U(p),U(q)]),sc);
 return U(1000);
}

// ---------- the painted ground ----------
const STAYG={x:-1430,z:-1010,w:3900,d:3150};
function staythorpePaint(){
 // one picture for the yard and the land round it, a little finer than Pembroke's yard at full quality and smaller on lower settings
 const N=Q.lvl>=2?832:1664,cv=document.createElement('canvas'),q=N/STAYG.w;cv.width=N;cv.height=Math.round(STAYG.d*q);
 const c=paintLater(cv),rnd=siteRnd,TAU=Math.PI*2;c.setTransform(q,0,0,q,-STAYG.x*q,-STAYG.z*q);c.lineCap=c.lineJoin='round';
 const{rect,blobby,line,stroke,soft}=siteBrush(c,q),river=()=>{c.beginPath();stayRiver().forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z))};
 const poly=P=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()},turned=(x,z,a,draw)=>{c.save();c.translate(x,z);c.rotate(-a);draw();c.restore()},disc=(x,z,r)=>{c.beginPath();c.arc(x,z,r,0,TAU)};
 // the flood plain: lusher grass along the water
 // (in strips when it's very soft, so that no frame has to paint it all: the picture comes out the same)
 const wide=(col,w,blur)=>{const strips=blur>100?6:1,h=Math.ceil(cv.height/strips);for(let i=0;i<strips;i++){c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(0,i*h,N,h);c.clip();c.setTransform(q,0,0,q,-STAYG.x*q,-STAYG.z*q);c.shadowColor=col;c.shadowBlur=blur*q;c.shadowOffsetX=6000*q;c.translate(-6000,0);river();c.strokeStyle='#000';c.lineWidth=w;c.stroke();c.restore()}};
 wide('rgba(142,168,84,.55)',430,170);
 // fields: rows follow each field, with a worn headland round the edge and tractor lines through the crops
 STAY.fields.forEach(([col,ang,...P],n)=>{const soil=n===2||n===3;soft(`rgba(${col},${soil?.92:.8})`,20,()=>{poly(P);c.fill()});c.save();poly(P);c.clip();const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;c.translate(cx,cz);c.rotate(ang);
  for(let i=-34;i<35;i++){c.fillStyle=i%2?'rgba(255,240,196,.1)':soil?'rgba(70,44,30,.2)':'rgba(58,74,26,.13)';c.fillRect(-560,i*16,1120,8)}
  for(let i=0;i<70;i++){c.fillStyle=i%2?'rgba(255,244,190,.09)':'rgba(60,56,28,.09)';c.beginPath();c.ellipse(-450+900*rnd(i+n*9),-420+840*rnd(i+n*9+.5),30+60*rnd(i),12+22*rnd(i+.2),0,0,TAU);c.fill()}
  if(!soil&&n!==4)for(let i=-4;i<5;i++){c.fillStyle='rgba(92,84,48,.24)';c.fillRect(-560,i*118,1120,4);c.fillRect(-560,i*118+13,1120,4)}c.restore();
  poly(P);stroke('rgba(74,98,42,.6)',22)});
 // river banks: damp grass, mud, then dark water under the moving surface
 wide('rgba(84,108,48,.75)',2*STAY.half+74,34);wide('rgba(128,112,74,.9)',2*STAY.half+22,12);wide('rgba(52,92,92,1)',2*STAY.half-6,8);
 // railway: trodden edge, ballast and sleepers (the rails are drawn on top)
 line(STAY.rail,400);stroke('rgba(122,132,82,.5)',104);line(STAY.rail,400);stroke('#8f887c',64);line(STAY.rail,400);stroke('#a59d8f',50);c.setLineDash([7,13]);c.lineCap='butt';line(STAY.rail,400);stroke('#5b5149',40);c.setLineDash([]);c.lineCap='round';
 // the lane to the village, on a grassy verge
 line(STAY.roads[5].slice(3));stroke('rgba(132,146,86,.7)',74);
 // mown grass inside the fence, then gravel with a ragged edge under the units
 soft('rgba(136,156,84,.8)',40,()=>{poly(STAY.edge);c.fill()});c.save();poly(STAY.edge);c.clip();c.rotate(-STAY.turn);for(let i=-50;i<60;i++){c.fillStyle=i%2?'rgba(168,190,106,.2)':'rgba(82,112,50,.12)';c.fillRect(-1600,i*30,3200,15)}c.restore();
 const Y=STAY.yard;soft('rgba(158,150,108,.75)',42,()=>{blobby(Y);c.fill()});blobby(Y);c.fillStyle='#b0ab98';c.fill();c.save();blobby(Y);c.clip();
 for(let i=0;i<7000;i++){c.fillStyle=['rgba(220,214,194,.34)','rgba(94,90,78,.24)','rgba(140,146,96,.2)'][i%3];const s=3+rnd(i)*6;c.fillRect(-330+1320*rnd(i+.3),-750+1110*rnd(i+.7),s,s*.8)}c.restore();
 for(let i=0;i<Y.length;i++){const A=Y[i],B=Y[(i+1)%Y.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(let t=0;t<L;t+=15){const r=rnd(i*97+t),f=t/L;c.fillStyle=r>.5?'rgba(112,134,70,.75)':'rgba(131,146,84,.7)';c.beginPath();c.ellipse(A[0]+(B[0]-A[0])*f+(rnd(t+i)-.5)*40,A[1]+(B[1]-A[1])*f+(rnd(t*3+i)-.5)*40,6+13*r,5+8*rnd(r),r*3,0,TAU);c.fill()}}
 // concrete round each pair of units, cast in bays
 for(const h of STAY.halls)for(let i=0;i<11;i++)for(let j=0;j<6;j++){const r=rnd(h+i*7+j*31),t=178+r*16|0;rect(`rgb(${t+5},${t+3},${t-6})`,-189+i*78,h-190+j*76,76,74)}
 // the two big tanks stand in a walled pit
 rect('#c9c4b5',790,-452,232,450);rect('#a8a496',790,-452,218,436);rect('#c2bdae',790,-452,218,7);for(const[x,z]of STAY.tanks){disc(x,z,90);c.fillStyle='#c4c0b2';c.fill()}
 rect('#bcb8aa',790,-90,184,156);
 // aprons under the cooling banks and the tanks by the pump house
 for(const[x,z,n]of STAY.mid)turned(x,z,STAY.turn,()=>{rect('#cbc6b6',0,0,n*STAY.pitch+58,150);rect('#aaa697',0,0,n*STAY.pitch+48,140);for(let i=0;i<=n;i++)rect('rgba(92,88,78,.4)',(i-n/2)*STAY.pitch,0,3,140)});
 for(const[x,z,r]of STAY.wells){disc(x,z,r+24);c.fillStyle='#cbc6b6';c.fill();disc(x,z,r+18);c.fillStyle='#aaa697';c.fill()}
 turned(-352,470,STAY.turn,()=>{rect('#cbc6b6',0,0,300,132);rect('#aeaa9b',0,0,290,122);for(let i=0;i<8;i++)rect('rgba(92,88,78,.35)',-126+i*36,0,2.6,122)});
 // roads: pale kerb, dark surface, wheel tracks, then dashes
 for(const[w,...P]of STAY.roads){line(P,44);stroke('#cbc6b6',w+12)}for(const[w,...P]of STAY.roads){line(P,44);stroke('#73767a',w)}
 for(const[w,...P]of STAY.roads){line(P,44);stroke('rgba(150,152,150,.22)',w*.62);line(P,44);stroke('rgba(115,118,122,1)',w*.2);c.setLineDash([24,30]);c.lineCap='butt';line(P,44);stroke('#e6e2d2',3.6);c.setLineDash([]);c.lineCap='round'}
 for(let i=0;i<5;i++)rect('#ece8da',-276+i*9,-460,5,40);
 // staff car park
 rect('#cbc6b6',-735,-566,164,204);rect('#7c7e80',-735,-566,154,194);for(const x of[-776,-694])for(let i=0;i<=6;i++)rect('#e8e4d6',x,-656+i*30,42,2.6);
 // transformer bays, with hatching where nobody may park
 for(const[b]of STAY.units){rect('#8d897d',-160,b,92,122);rect('#c2beb0',-160,b,84,114);rect('#99958a',-160,b,72,102)}
 c.strokeStyle='#d8b040';c.lineWidth=3;for(const h of STAY.halls){c.strokeRect(-222,h-34,118,68);for(let i=0;i<5;i++){c.beginPath();c.moveTo(-220+i*23,h+32);c.lineTo(-196+i*23,h-32);c.stroke()}}
 for(let i=0;i<60;i++){c.fillStyle=i%3?'rgba(66,62,54,.07)':'rgba(236,230,212,.09)';c.beginPath();c.ellipse(-250+1150*rnd(i+3),-700+980*rnd(i+9),20+60*rnd(i),12+26*rnd(i+1),rnd(i)*3,0,TAU);c.fill()}
 // contact shadows: a wide soft one, then a tight dark one
 const dark=(h,al)=>`rgba(30,34,38,${al*Math.min(1,.45+h/400)})`;
 for(const[blur,al]of[[80,.34],[26,.42]]){for(const[x,z,w,d,h]of STAY.blocks)soft(dark(h,al),blur*Math.min(1,.35+h/300),()=>w===80||w===160?(disc(x,z,w/2),c.fill()):c.fillRect(x-w/2,z-d/2,w,d));
  for(const[x,z,r,h]of STAY.wells)soft(dark(h,al),blur*.6,()=>{disc(x,z,r);c.fill()});
  for(const[x,z,n]of STAY.mid)soft(dark(90,al),blur*.65,()=>turned(x,z,STAY.turn,()=>c.fillRect(-n*STAY.pitch/2,-46,n*STAY.pitch,92)))}
 // the river, railway and lane dissolve into the land where the dressed ground ends
 c.globalCompositeOperation='destination-out';for(const[x,z,r]of[[...STAY.river[0],560],[...STAY.river[STAY.river.length-1],620],[...STAY.rail[0],240],[...STAY.rail[5],330],[-1420,800,170]]){const g=c.createRadialGradient(x,z,r*(r>500?.3:.2),x,z,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)}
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

// colours: pale grey cladding, white roofs and bare metal, set down on a darker foot
const STAYC={foot:0x58656c,low:0x74889a,mid:0xadbbc3,pale:0xdde1de,cream:0xdcdcd3,roof:0xc2c9c8,white:0xe6e6df,trim:0xe9e8df,ink:0x39444a,steel:0x9aa5a8,metal:0xccd5da,shade:0x8d989d,conc:0xb9b5a8,yellow:0xd9ab3a,galv:0xb9c0be,pipe:0xc8ccc8,green:0x64876f,brick:0x9c5f48};
// work along one unit: its boiler lies at -z, its transformer at +z; `s` points across towards the chimneys' centre line
const stayUnits=(K,f)=>STAY.units.forEach(([b,h,c],i)=>K.turn(STAY.hx,b,-Math.PI/2,()=>f(h-b,c-b,i,i%2?-1:1)));
const stayBanks=(K,f)=>STAY.mid.forEach(([x,z,n],i)=>K.turn(x,z,STAY.turn,()=>f(n,n*STAY.pitch,i)));

function staythorpeShell(K){
 const C=STAYC,rnd=siteRnd,CH=-470;
 for(const z of STAY.halls){const x=STAY.hx;
  // turbine hall for two units: a crisp pale box, a parapet, and white raised roofs side by side
  K.wall(x,z,300,400,8,0,[[24,C.foot],[86,C.low],[196,C.pale]]);
  K.add(K.skin([[194,x,z,153,203,9],[206,x,z,153,203,9],[206,x,z,147,197,7],[198,x,z,146,196,6]]),C.trim);
  for(const q of[-150,-50,50,150]){K.block(x-38,197,z+q,196,34,66,C.cream,1,5,3);K.block(x-38,230,z+q,204,6,74,C.white,2,5,2)}
  // lower workshops along the west front, between the transformers
  K.block(x-168,0,z,40,64,92,C.low,1,4,2);K.block(x-168,63,z,46,5,98,C.roof,2,4,2);
 }
 stayUnits(K,(hx,cx,i,s)=>{
  // boiler: a tall plain casing, a paler crown, and an open deck on top
  K.wall(0,-270,130,190,9,0,[[26,C.foot],[120,C.low],[250,C.mid],[376,C.pale]]);
  K.add(K.skin([[374,0,-270,69,99,9],[384,0,-270,69,99,9],[384,0,-270,63,93,7],[378,0,-270,62,92,7]]),C.trim);
  K.block(0,378,-306,86,34,84,C.cream,1,8,4);
  // air intake over the hall roof, with a sloping hood
  K.block(hx,230,-104,140,70,72,C.pale,1,7,4);K.block(hx,197,-104,112,36,54,C.steel,0,6,2);K.add(new THREE.BoxGeometry(148,6,92).rotateX(-.2).translate(hx,306,-100),C.white);
  // flue bends across to the chimney, which stands beside its twin
  K.duct([[-452,cx,120,24,64,8],[-425,cx*.92,140,34,86,10],[-392,cx*.42,166,46,112,10],[-362,0,184,56,132,10]],C.steel);
  // chimney: bare metal in courses, each a little different, with a dark lip
  K.tube(cx,0,CH,46,45,14,C.conc,20);
  for(let j=0,y=12;j<8;j++){const h=j?116:90;K.tube(cx,y,CH,j?34:38,j===7?33.5:34,h+1,j?[0xbac5cb,C.metal,0xc3cdd2,0xd6dee2][j%4]:0x7f8f99,20,0,true);K.tube(cx,y+h-3,CH,35.6,35.6,4,C.shade,20,0,true);y+=h}
  K.tube(cx,908,CH,33.6,33.6,86,0x97a3a9,20,0,true);K.ring(cx,993,CH,32.6,3.6,0x4a5459);K.add(new THREE.CircleGeometry(32,20).rotateX(-Math.PI/2).translate(cx,984,CH),0x171b1e);
  // transformer between blast walls
  K.block(0,8,220,58,42,40,C.green,0,6,4);
 });
 // each pair of chimneys shares two broad platforms
 for(const z of STAY.halls)for(const y of[498,900])K.block(STAY.cx,y,z,104,6,190,C.shade,0,46,2);
 // big tanks: shallow cone roofs, inside a low wall
 for(const[x,z]of STAY.tanks){K.tube(x,0,z,84,84,8,C.conc,32);K.tube(x,8,z,80,80,108,C.white,36,0,true);for(const y of[44,80,113])K.tube(x,y,z,81.4,81.4,3,C.roof,36,0,true);K.add(new THREE.ConeGeometry(83,17,36,1,false).translate(x,124.5,z),C.cream)}
 for(const q of[-1,1]){K.bar(790+q*112,9,-452,6,18,446,C.conc);K.bar(790,9,-452+q*222,230,18,6,C.conc)}K.bar(790,9,-452,220,18,5,C.conc);
 // stores by the tanks; brick workshops and white-roofed offices near the gate
 K.wall(790,-90,150,120,8,0,[[18,C.foot],[64,C.mid]]);K.block(790,63,-90,160,7,130,C.white,2,8,3);
 K.wall(-385,-640,190,62,5,0,[[42,C.brick]]);K.block(-385,41,-640,200,7,72,C.white,2,5,2);
 K.block(-560,0,-545,170,68,96,C.cream,0,8,3);K.block(-560,67,-545,180,7,106,C.white,2,9,2);K.block(-560,74,-545,70,18,44,C.pale,1,5,3);
 // cooling banks: cast base, dark band of louvres, deck, and a row of fans in pale cylinders
 stayBanks(K,(n,L)=>{
  K.block(0,0,0,L+14,9,104,C.conc,0,4,2);K.block(0,8,0,L,36,84,C.mid,1,3,2);K.block(0,42,0,L-6,30,76,C.ink,0,2,1);K.block(0,70,0,L+6,12,94,C.pale,1,3,2);K.block(0,81,0,L+10,4,98,C.trim,0,3,1);
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*STAY.pitch;K.tube(x,84,0,24.5,21.5,16,C.cream,18,1,true);K.tube(x,100,0,21.5,23,12,C.trim,18,1,true);K.add(new THREE.CircleGeometry(21.6,18).rotateX(-Math.PI/2).translate(x,104,0),C.ink)}
 });
 // tanks beside the pump house
 for(const[x,z,r,h]of STAY.wells){K.tube(x,0,z,r+3,r+3,7,C.conc,28);K.tube(x,7,z,r,r,h-7,C.white,28,0,true);K.tube(x,h*.5,z,r+1.2,r+1.2,3,C.roof,28,0,true);K.add(new THREE.ConeGeometry(r+2,r*.2,28).translate(x,h+r*.1,z),C.cream)}
 // low flood banks either side of the river
 const S=stayRiver();for(const side of[1,-1]){const prof=[[112,-3],[140,8],[160,9],[196,-3]],p=[],ix=[];let n=0;
  S.forEach(([x,z,w,nx,nz],i)=>{if(i<9||i>S.length-10)return;const e=Math.min(1,(i-9)/6,(S.length-10-i)/6)*(side>0&&stayInYard(x+nx*150,z+nz*150,26)?0:1);prof.forEach(([o,h])=>{const a=x+nx*(o+w-95)*side,b=z+nz*(o+w-95)*side;p.push(a,K.land(a,b)+(h<0?h:h*e*(.75+.5*rnd(i*3+side))-3*(1-e)),b)});if(n)for(let j=0;j<3;j++){const a=(n-1)*4+j,b=a+1,c=a+4,d=c+1;side>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}n++});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(41)<0){ix.reverse();g.setIndex(ix);g.computeVertexNormals()}K.add(g,0x64803f,-1)}
 // the old pump house: long, brick, two storeys, standing on a stone river wall with arches
 {const t=stayNear(-345,455)[1],[x,z,ry]=stayAt(t,142);STAY.pump=[x,z,ry,t];
  K.turn(x,z,ry,()=>{K.block(0,-6,-18,270,24,92,C.conc,0,3,3);K.wall(0,0,196,58,3,16,[[30,0x7f4c3a],[92,C.brick]]);K.block(0,91,0,204,7,66,0xc7bfae,0,3,2);K.block(0,97,0,188,4,50,C.roof,2,3,1);
   K.wall(118,4,42,46,3,16,[[62,C.brick]]);K.block(118,61,4,48,6,52,0xc7bfae,0,3,2);
   for(let i=-2;i<3;i++){K.add(new THREE.CircleGeometry(17,14,0,Math.PI).rotateY(Math.PI).translate(i*46,-3,-64.8),0x1c2629);K.add(new THREE.TorusGeometry(18.5,2.4,4,14,Math.PI).rotateY(Math.PI).translate(i*46,-3,-65),0xd0c8b6)}})}
 // fields: hedges, with a tree here and there
 STAY.fields.forEach((F,i)=>{const P=F.slice(2);K.hedge([...P,P[0]].slice(0,i===4?3:9),i*400,.06,15)});
 // willows and alders by the water, thicker where the river leaves the scene
 let t=0;for(let i=4;i<S.length-3;i++){const[x,z,w,nx,nz]=S[i],end=i<20||i>S.length-22;for(const side of[1,-1])for(let j=0;j<(end?2:1);j++){t++;if(rnd(t+.1)>(end?.8:side>0?.12:.27))continue;const o=side*(w+(end?16:118)+(end?150:70)*rnd(t+.3)),a=x+nx*o,b=z+nz*o;if(stayInYard(a,b,40)||stayNear(a,b)[0]<w+12)continue;(rnd(t+.6)<.55?K.willow:K.tree)(a,b,.66+.5*rnd(t+.8),t+900)}}
 // screening woods round the yard, and where the railway fades out
 const clear=(x,z)=>!stayInYard(x,z,26)&&!(z<-745&&Math.abs(z+850)<62)&&!(x<-900&&z>470&&z<900)&&stayNear(x,z)[0]>200;
 for(const[cx,cz,rx,rz,n]of[[-900,-420,46,200,8],[1050,-430,34,250,5],[1040,90,34,120,4],[420,410,250,24,5],[-1250,-690,120,60,8],[-1240,-880,110,50,6],[2080,-620,170,80,8],[2100,-830,170,60,6],[-960,1010,60,130,6]])
  for(let i=0;i<n;i++){t++;const a=rnd(t)*6.28,r=Math.sqrt(rnd(t+.4)),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(!clear(x,z))continue;K.tree(x,z,.6+.55*rnd(t+.8),t);if(i%2)K.bush(x+36*Math.cos(a*3),z+30*Math.sin(a*3),12+7*rnd(t),t)}
 K.hedge([[-1040,-770],[-300,-792],[620,-788],[1040,-764]],5400,.03,14);
 for(const[x,z]of[[-557,-405],[-636,-338],[-690,-372],[-723,-262],[-790,-300],[-792,-196],[-862,40],[-805,-80],[-690,600],[-470,-430]])K.tree(x,z,.52+.16*rnd(x),x+z);
}

// ---------- closer: glazing, doors, plant on the roofs, pipework, the rails ----------
function staythorpeBuildings(K){
 const C=STAYC,rnd=siteRnd,digit=[,'bc','abged','abgcd','fgbc'],lampC=0xfff0c8,CH=-470;
 stayUnits(K,(hx,cx,i,s)=>{
  // hall front: roller door under a canopy, glazing, louvres, unit number
  const dx=hx-s*62;K.bar(dx,44,151,58,82,5,C.trim);for(let j=0;j<7;j++)K.bar(dx,9+j*10.8,154.5,49,9,3,j===4?0x7f98a0:0xd0d3cc);K.block(dx,88,162,68,5,26,C.yellow,0,4,2);
  K.panes(hx,150,151,176,42,8,2,'z',i*17,.7);
  {const q=7,x=hx+s*66,y=110;K.bar(x,y,151,26,36,3,0x52666e);for(const[k,a,b,w,h]of[['a',0,2,2*q,3],['g',0,0,2*q,3],['d',0,-2,2*q,3],['f',-1,1,3,2*q],['b',1,1,3,2*q],['e',-1,-1,3,2*q],['c',1,-1,3,2*q]])if(digit[i+1].includes(k))K.bar(x+a*q,y+b*q,153.5,w,h,3,0xf1efe4)}
  // intake louvres
  for(const q of[-1,1])for(let j=0;j<6;j++)K.bar(hx+q*71,240+j*9.5,-104,4,4,62,j%2?C.trim:C.steel);for(let j=0;j<6;j++)K.bar(hx,240+j*9.5,-67,128,4,4,j%2?C.trim:C.steel);
  // enclosed conductors from the hall to the transformer
  for(let j=-1;j<2;j++)K.pipe([[j*15,96,148],[j*15,96,214],[j*15,74,214]],4.2,C.steel,10);
  // boiler: outside steel frame, bracing, louvre bands, doors
  for(const q of[-1,1]){for(const z of[-358,-300,-240,-182])K.bar(q*68,188,z,6,376,7,C.steel);for(const y of[96,190,284])K.bar(q*68,y,-270,6,5,180,C.steel);
   K.rod([q*70,96,-300],[q*70,190,-240],2.2,C.steel,4);K.rod([q*70,190,-240],[q*70,284,-300],2.2,C.steel,4);K.bar(q*66,334,-270,3,46,130,C.ink);for(let j=0;j<5;j++)K.bar(q*68,315+j*9.5,-270,4,3.4,128,C.steel)}
  K.bar(0,322,-366,96,54,3,C.ink);for(let j=0;j<6;j++)K.bar(0,301+j*8.6,-368,94,3.4,5,C.steel);for(const q of[-1,1])K.bar(q*52,188,-367,7,372,6,C.steel);K.bar(0,272,-367,108,5,6,C.steel);
  // steam drum, silencers and vents on the open deck
  K.add(new THREE.CylinderGeometry(15,15,104,14).rotateZ(Math.PI/2).translate(0,406,-222),C.pipe);for(const q of[-1,1]){K.add(new THREE.SphereGeometry(15,12,8).scale(.6,1,1).translate(q*52,406,-222),C.pipe);K.bar(q*34,388,-222,9,18,26,C.steel)}
  for(const q of[-1,0,1]){K.tube(q*27,411,-314,8,8,32,C.pipe,12);K.tube(q*27,443,-314,11,11,5,C.steel,12)}
  K.pipe([[s*40,406,-222],[s*58,406,-222],[s*58,406,-186],[s*58,250,-166],[s*58,214,-150]],6,C.trim,14);
  // stiffeners round the flue
  for(const[z,x,y,w,h]of[[-376,cx*.2,176,108,250],[-408,cx*.66,154,84,204],[-438,cx*.96,131,62,154]]){K.bar(x,y+h/2-2,z,w,7,6,C.shade);for(const q of[-1,1])K.bar(x+q*w/2,y,z,6,h,6,C.shade)}
  // transformer: fins, oil tank, bushings, blast walls
  for(const q of[-1,1]){for(let j=0;j<5;j++)K.bar(q*36,30,206+j*7,12,34,3,0x56775f);K.block(q*52,0,220,7,62,78,C.conc,0,2,2)}
  K.add(new THREE.CylinderGeometry(6.5,6.5,44,12).rotateZ(Math.PI/2).translate(0,60,206),C.green);
  for(let j=-1;j<2;j++){K.tube(j*17,50,230,3,2.1,24,0xa9674c,8);for(let k=0;k<3;k++)K.tube(j*17,54+k*6,230,5.2,5.2,2,0xa9674c,8)}
 });
 STAY.halls.forEach((z,n)=>{const x=STAY.hx;
  // long side walls: a run of glazing, service doors, cooling louvres
  for(const q of[-1,1]){K.panes(x-20,150,z+q*201,220,34,11,1,'z',n*40+q,.62*q);for(let j=0;j<4;j++)K.bar(x-104+j*64,66,z+q*201,34,40,3,C.ink);for(let j=0;j<4;j++)for(let k=0;k<4;k++)K.bar(x-104+j*64,52+k*9,z+q*203,32,3,4,C.steel);K.bar(x+116,24,z+q*201,24,42,4,C.trim);K.bar(x+116,23,z+q*203.5,18,38,3,0x4d6f7c);K.bar(x,107,z+q*201.5,296,4,4,C.trim)}
  // rooflights along each raised roof, ventilators in the valleys
  for(const q of[-150,-50,50,150]){for(let j=0;j<4;j++)K.add(new THREE.BoxGeometry(30,4,34).translate(x-110+j*48,236,z+q),0x86a8b2,j%2?5.3:4);K.panes(x-138,214,z+q,54,16,4,1,'x',q+n,-.6)}
  for(const q of[-100,0,100])for(let j=0;j<3;j++){K.tube(x-100+j*62,198,z+q,8,8,9,C.steel,10);K.tube(x-100+j*62,207,z+q,12,9,5,C.trim,12)}
  // the pair of chimneys: ties, platform struts
  for(const y of[240,370,620,750])K.bar(STAY.cx,y,z,10,6,30,C.steel);for(const y of[496,898])for(const a of[-1,1])for(const b of[-1,1])K.rod([STAY.cx+a*46,y,z+b*70],[STAY.cx+a*24,y-34,z+b*52],2.2,C.steel,4);
  K.panes(x-168-22,40,z,76,20,4,1,'x',n*7+3,-.8);
  // cooling water mains leave underground towards the banks
  for(const q of[-1,1])K.pipe([[x-150,20,z+q*34],[x-214,20,z+q*34],[x-226,-8,z+q*34]],9,0x7899a2,14);
  // steam and water pipes between the boilers
  for(let j=0;j<3;j++)K.pipe([[x+210+j*22,150+j*34,z-52],[x+210+j*22,150+j*34,z+52]],[7,5.5,6][j],[C.pipe,C.yellow,0x7899a2][j]);
  K.block(x+256,0,z,120,46,64,C.mid,1,4,2);K.block(x+256,45,z,126,5,70,C.roof,2,4,2);
 });
 // cooling banks: louvre slats, cell divisions, fan blades, rails of pipe, end doors
 stayBanks(K,(n,L,i)=>{
  for(const q of[-1,1]){for(let j=0;j<4;j++)K.bar(0,47+j*6.4,q*39,L-8,2,5,C.steel,0,0,q*.5);for(let j=0;j<=n;j++)K.bar((j-n/2)*STAY.pitch,40,q*42,5,64,6,C.trim);K.panes(q*(L/2+.4),28,0,22,32,1,1,'x',i,.2*q)}
  for(let j=0;j<n;j++){const x=(j-(n-1)/2)*STAY.pitch;for(let k=0;k<3;k++)K.bar(x,107,0,39,1.6,5,C.steel,0,k*1.047+j);K.tube(x,106,0,4,3,5,C.trim,8)}
  K.pipe([[-L/2+20,20,-60],[L/2-20,20,-60]],8,0x7899a2);for(let j=0;j<n;j+=2)K.pipe([[(j-(n-1)/2)*STAY.pitch,20,-60],[(j-(n-1)/2)*STAY.pitch,34,-60],[(j-(n-1)/2)*STAY.pitch,34,-42]],5,0x7899a2,8);
  K.block(L/2+34,0,-20,34,34,50,C.cream,1,4,2);
 });
 // stores, brick workshops, offices
 K.panes(790,40,-29.4,120,20,6,1,'z',120,.6);K.bar(714.5,24,-90,3,44,50,C.trim);K.panes(-385,24,-608.6,160,18,9,1,'z',130,.7);K.panes(-385,24,-671.4,160,18,9,1,'z',131,-.7);
 for(let f=0;f<2;f++){K.panes(-560,20+f*28,-496.5,150,17,9,1,'z',f*9+3,.75);K.panes(-560,20+f*28,-593.5,150,17,9,1,'z',f*9+40,-.7);K.panes(-474.5,20+f*28,-545,80,17,5,1,'x',f*5+70,.8);K.panes(-645.5,20+f*28,-545,80,17,5,1,'x',f*5+80,-.8)}
 K.block(-560,38,-484,44,4,26,C.yellow,0,4,2);
 // gas main: yellow, over the road on a steel bridge, along the front of the halls
 const G=[[790,16,-28],[790,16,20],[700,16,20],[700,96,20],[592,96,20],[592,96,278],[592,30,278],[-90,30,278]];K.pipe(G,6.5,C.yellow,18);K.pipe(G.slice(2).map(([x,y,z],i)=>[x+(i<3?0:i<5?16:0),y,z+(i<3?14:i<4?14:14)]),5,C.pipe,18);
 for(const x of[700,592]){for(const z of[14,40])K.bar(x+(x<600?8:0),46,z,6,92,6,C.steel);K.bar(x+(x<600?8:0),89,27,8,5,34,C.steel)}for(const z of[120,220]){K.bar(600,44,z,6,88,6,C.steel);K.bar(600,88,z,34,5,7,C.steel)}for(let j=0;j<6;j++)K.bar(-60+j*118,13,285,6,26,24,C.conc);
 K.pipe([[230,30,278],[230,30,262],[230,120,262],[230,120,250]],4.5,C.yellow,12);
 // railway: two rails, and a pair of coaches passing
 {const c=new THREE.CatmullRomCurve3(STAY.rail.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),L=[];for(let i=5;i<=54;i++){const t=i/60,p=c.getPointAt(t),d=c.getTangentAt(t);L.push([p.x,p.z,d.z,-d.x])}
  for(const s of[-12,12])for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],p=[a[0]+a[2]*s,a[1]+a[3]*s],q=[b[0]+b[2]*s,b[1]+b[3]*s];K.rod([p[0],K.land(...p)+8,p[1]],[q[0],K.land(...q)+8,q[1]],2,0x9b9690,4)}
  for(const t of[.36,.413]){const p=c.getPointAt(t),d=c.getTangentAt(t),ry=Math.atan2(-d.z,d.x),y=K.land(p.x,p.z)+10,put=(g,col,k=0)=>K.add(g.rotateY(ry).translate(p.x,y,p.z),col,k);
   put(K.skin([[6,0,0,100,17,5],[20,0,0,100,18,5],[34,0,0,100,17.5,5],[42,0,0,97,13,6],[44,0,0,94,8,5]]),0x4d6d86);put(K.skin([[19,0,0,100.6,18.6,5],[25,0,0,100.6,18.6,5]],false),0xe9e4d2);for(const q of[-1,1])for(let j=0;j<8;j++)put(new THREE.BoxGeometry(17,9,1.2).translate(-80+j*23,31,q*18),0x33484f,5.4);
   for(const q of[-66,66])put(new THREE.BoxGeometry(34,8,24).translate(q,2,0),0x2d3432)}}
 // light after dark
 for(const[x,z,s]of[[-284,-560,2],[-284,-90,2],[-284,180,2],[100,-228,1],[420,-228,1],[100,334,-1],[420,334,-1],[668,-560,0],[668,-300,0],[668,200,0],[954,-300,0],[954,-20,0],[-470,-686,1],[-560,-170,3],[-600,160,3],[-790,350,3]])K.lamp(x,z,s);
 // pump house: tall windows between brick piers, door, crane beam, and a rack that keeps weed out of the pumps
 {const[x,z,ry]=STAY.pump;K.turn(x,z,ry,()=>{
  for(const q of[-1,1]){for(let i=0;i<7;i++){const u=-81+i*27;K.bar(u,72,q*29.4,15,24,2,0x33484f,q>0||i%2?5.6:5.2);K.bar(u,38,q*29.4,15,30,2,0xcfae66);K.bar(u,58.5,q*30,18,3,4,0xd0c8b6)}for(let i=0;i<=7;i++)K.bar(-94.5+i*27,53,q*30.5,6,74,4,0x8a503c);K.bar(0,86,q*30,198,3,4,0xd0c8b6)}
  K.bar(118,34,28,18,34,2,0x54707a);K.bar(118,54,29,24,3,5,lampC,6);for(let i=0;i<=10;i++)K.bar(-130+i*26,26,-60,2.4,18,2.4,C.galv);for(const y of[27,35])K.bar(0,y,-60,262,1.8,1.8,C.galv);
  for(let i=0;i<9;i++)K.bar(-160-i*20,0,-52-i*.6,7,20,7,0x6d5a43);K.bar(-240,8,-54,176,6,8,0x7d684e);K.pool(0,46,120,18,[.42,.3,.14])});
  for(const q of[-1,1])K.pipe([[x+q*11-30,14,z-36],[x+q*11-60,14,z-90],[x+q*11-66,-12,z-104]],8,0x7899a2,16)}
 stayUnits(K,(hx,cx,i,s)=>{const dx=hx-s*62;K.bar(dx,96,174,34,3,4,lampC,6);K.pool(dx,196,80,7,[.55,.38,.17]);K.wash(hx,60,155,190,120);K.wash(0,380,-172,110,34,0,[.2,.16,.09]);
  const g=new THREE.CylinderGeometry(35,39,330,16,3,true).translate(cx,205,CH).toNonIndexed(),p=Array.from(g.attributes.position.array),k=[];for(let j=1;j<p.length;j+=3){const f=Math.max(0,1-(p[j]-40)/330)**1.6;k.push(.42*f,.3*f,.15*f)}K.glow.push([p,k])});
 for(const z of STAY.halls){K.pool(STAY.cx,z,150,8,[.34,.24,.11]);K.wash(STAY.hx-20,30,z+205,260,130)}
 stayBanks(K,(n,L)=>{for(let j=0;j<n;j+=3)K.pool((j-(n-1)/2)*STAY.pitch,62,90,8,[.24,.2,.12])});
}

// ---------- closest: rails, ladders, fences, vehicles, people, animals ----------
function staythorpeEquipment(K){
 const C=STAYC,rnd=siteRnd,Y=C.yellow,CH=-470;
 stayUnits(K,(hx,cx,i,s)=>{
  K.rail([[-61,384,-179],[61,384,-179],[61,384,-361],[-61,384,-361],[-61,384,-179]],15,Y,42);
  // zigzag stair on the side of the boiler that faces its twin
  {let y=4,z=-200;for(let f=0;f<6;f++){const e=f%2?-1:1,z1=z+e*-84,y1=y+62;for(const q of[0,16])K.rod([s*(74+q),y,z],[s*(74+q),y1,z1],1.7,C.steel,4);for(let j=1;j<9;j++)K.bar(s*82,y+62*j/9,z+(z1-z)*j/9,16,1.8,8,C.galv);K.rod([s*91,y+15,z],[s*91,y1+15,z1],1.3,Y,4);K.bar(s*82,y1,z1-e*9,20,3,20,C.steel);y=y1;z=z1}for(const z of[-196,-290])K.bar(s*91,190,z,4,380,4,C.steel)}
  // chimney ladder in its cage
  for(const q of[-6,6])K.bar(cx-s*39,470,CH+q,2,860,2,C.steel);for(let j=0;j<40;j++)K.bar(cx-s*39,60+j*21.4,CH,2,2,12,C.steel);
  for(const q of[-88,88])K.tube(hx+q,0,153,2.4,2.4,196,C.trim,6,0,true);
  K.rail([[-46,3,266],[46,3,266]],18,C.galv,25,1.2);
 });
 // rails round the shared platforms
 for(const z of STAY.halls)for(const y of[504,906]){const P=[];for(let j=0;j<=16;j++){const a=j/16*6.283,e=Math.sin(a);P.push([STAY.cx+49*Math.cos(a),y,z+44*Math.sign(e)*(Math.abs(e)>.01)+49*e])}K.rail(P,15,Y,30)}
 // round the edge of each raised roof on the halls
 for(const z of STAY.halls)K.rail([[-86,206,z+196],[206,206,z+196],[206,206,z-196],[-86,206,z-196]],13,Y,56);
 // walkways along the fans, and stairs up to them
 stayBanks(K,(n,L)=>{const a=L/2+2;K.rail([[-a,85,-46],[a,85,-46],[a,85,46],[-a,85,46],[-a,85,-46]],12,Y,58);for(let j=0;j<10;j++)K.bar(-a-8-(9-j)*8,6+j*8.6,24,9,2,18,C.steel);for(const q of[-9,9])K.rod([-a-82,18,24+q],[-a-4,98,24+q],1.3,Y,4)});
 // tanks: rim rails and a spiral of steps
 for(const[x,z,r,h]of[...STAY.tanks.map(([x,z])=>[x,z,80,116]),...STAY.wells]){K.ring(x,h+13,z,r-2,1.3,Y,28);for(let j=0;j<14;j++)K.bar(x+(r-2)*Math.cos(j*.4488),h+6,z+(r-2)*Math.sin(j*.4488),1.8,15,1.8,Y);const m=Math.round(h/5);for(let j=0;j<m;j++){const a=.4+j*(9/r);K.bar(x+(r+5)*Math.cos(a),6+j*5,z+(r+5)*Math.sin(a),11,2,7,C.steel,0,-a)}}
 K.fence([...STAY.edge.slice(12),...STAY.edge.slice(0,8)]);
 // vehicles: a full car park, lorries, a crane truck by the pump house
 const cols=[0xd8dad6,0xa4473b,0x3f6d91,0x2f3a42,0xe5e2d6,0x7f8f86];for(const[x,n]of[[-776,1],[-694,8]])for(let j=0;j<6;j++)if((j*3+n)%5)K.car(x,-641+j*30,cols[(j*5+n)%6],n>5?0:Math.PI);
 K.car(-248,-330,0xe9e7dc,Math.PI/2);K.car(330,298,0x3f6d91,Math.PI);K.car(938,-180,0xa4473b,Math.PI/2);K.lorry(330,-214,C.yellow,0xd9d8cc,0);K.lorry(-590,239,0xe9e7dc,0x5f8794,STAY.turn);
 for(const[x,z,v]of[[-210,-455],[-200,-448],[-180,55,0xd6e04a],[430,-190],[-560,-470,0x5d7da0],[-540,-464,0xb5564a],[520,250],[700,-190,0xd6e04a],[-470,40],[-690,330,0xd6e04a],[-330,425,0xd6e04a]])K.person(x,z,2,0,v);
 for(const[x,z,c]of[[880,40,0x5f8794],[840,40,0xb8613f],[-470,-560,0x7f9a6a]])K.block(x,3,z,30,32,62,c,1,2,2);
 for(let j=0;j<5;j++)K.add(new THREE.CylinderGeometry(5,5,80,8).rotateX(Math.PI/2).translate(740+(j<3?j*11:j*11-27.5),j<3?7:16,50),j%2?C.yellow:C.pipe);
 // an angler across the water, cattle in the meadow
 {const T=.52,[x,z]=stayAt(T,-106),y=K.land(x,z)+4,[a,b]=stayAt(T,-40);K.person(x,z,y,0,0x5d7da0);K.rod([x,y+17,z],[a,y+34,b],.7,0x4a3a2c,4);K.block(x+16,y,z+3,12,8,9,0x5a7a4a,0,2,1);K.add(new THREE.ConeGeometry(26,24,7).scale(1,.7,1).translate(x-40,y+14,z+10),0x54724a)}
 for(let i=0;i<9;i++){const x=1110+280*rnd(i+.2),z=-50+200*rnd(i+.7),y=K.land(x,z),ry=rnd(i)*6,col=[0x5b3d2c,0xefe9dc,0x2f2b29][i%3],put=(g,c)=>K.add(g.rotateY(ry).translate(x,y,z),c);put(K.skin([[7,0,0,10,4.4,3],[13,0,0,11,5,3],[17,0,0,9.5,3.4,2]]),col);put(new THREE.BoxGeometry(6,6,5).translate(13,15,0),col);for(const a of[-7,7])for(const b of[-3,3])put(new THREE.BoxGeometry(2,8,2).translate(a,4,b),0x3a2f29)}
 // rowing boat moored by the reeds; two swans
 {const[x,z,ry]=stayAt(.6,-58),y=K.land(x,z)+5,g=K.skin([[0,0,0,18,6,5],[6,0,0,22,9,7],[8,0,0,22,9,7],[8,0,0,20,7,6],[3,0,0,17,5,4]]);K.add(g.rotateY(ry+1.2).translate(x,y,z),0x7a4f36)}
 for(const[t,o]of[[.46,-20],[.472,8]]){const[x,z]=stayAt(t,o),y=K.land(x,z)+6;K.add(new THREE.IcosahedronGeometry(6,1).scale(1.4,.7,.9).translate(x,y+2,z),0xf6f4ec);K.rod([x+7,y+3,z],[x+10,y+14,z],1.3,0xf6f4ec,5);K.add(new THREE.IcosahedronGeometry(2,0).translate(x+11.5,y+14,z),0xf6f4ec)}
 // reeds along both edges of the river
 const S=stayRiver();for(let i=7;i<S.length-7;i++)for(const side of[1,-1])for(let j=0;j<3;j++){const n=i*17+j*3+side;if(rnd(n)<.55)continue;const[x,z,w,nx,nz]=S[i],o=side*(w-5+12*rnd(n+.2)),u=(rnd(n+.4)-.5)*36,a=x+nx*o-nz*u,b=z+nz*o+nx*u;if(Math.hypot(a-STAY.pump[0],b-STAY.pump[1])<190)continue;const y=K.land(a,b);for(let q=0;q<4;q++){const h=11+13*rnd(n+q*.17);K.add(new THREE.ConeGeometry(1.5,h,3).rotateZ((rnd(n+q)-.5)*.35).translate(a+(rnd(n*3+q)-.5)*17,y+h/2,b+(rnd(n*5+q)-.5)*9),[0x8b9a4a,0x9c9a55,0x6d8a42,0x7d9246][q],-1)}}
 // flowers by the offices
 for(let i=0;i<40;i++){const x=-650+180*rnd(i),z=-478+26*rnd(i+.5);K.add(new THREE.IcosahedronGeometry(1.8+1.8*rnd(i+.2),0).translate(x,4.5,z),[0xe3c75c,0xe9e4d2,0xc77f8e,0x7f9f4e][i%4])}
}

// the copy for a distance: the same buildings in the same places, with the trees, bushes and hedges as single plain shapes
function staythorpeFar(K){
 const leaf=(x,z,r,y,c)=>K.add(new THREE.IcosahedronGeometry(r,0).translate(x,K.land(x,z)+y,z),c,-1);
 K.tree=(x,z,q)=>leaf(x,z,33*q,44*q,0x5d8a3c);K.willow=(x,z,q)=>leaf(x,z,36*q,40*q,0x8aa458);K.bush=(x,z,r)=>K.add(new THREE.OctahedronGeometry(r*1.15,0).translate(x,K.land(x,z)+r*.3,z),0x5c8439,-1);
 staythorpeShell(K);
}
async function prepareStaythorpe(s,parts){
 // only the coloured chimney bands go through the shared mesh, so they keep the colour the visitor sees for gas
 const bands=merge(STAY.stacks.map(([x,z])=>new THREE.CylinderGeometry(35.6,35.6,78,24).translate(x,948,z)));bands.scale(.001,.001,.001);parts.push(['fuel',bands]);
 const p=sitePlace(s,STAY.solids,[['buildings',24,staythorpeBuildings,true],['equipment',14,staythorpeEquipment,false]]);
 p.tick=()=>{STAYT.value=RM()?0:performance.now()/1e3%3600};
 await stepRest();const paint=staythorpePaint(),painted=paintAll();await stepRest();
 const g=siteGroup(p,'Staythorpe site'),G=STAYG,ground=new THREE.Mesh(siteSheet(p.land,G.x,G.z,G.w,G.d,66,53,3),paint);ground.receiveShadow=true;ground.renderOrder=-2;
 await stepRest();const water=staythorpeRiver(p.land);water.renderOrder=-1;const near=new THREE.Group(),far=new THREE.Group();far.visible=false;g.add(ground,water,near,far);await siteLayer(p,near,staythorpeShell,true);await siteLayer(p,far,staythorpeFar,true);await painted;p.swap=[near,far,34];HEROS.meshes.push(ground,water,...near.children,...far.children);
}
DRAWN.staythorpe={stacks:STAY.stacks,lights:STAY.lights,prepare:prepareStaythorpe};
