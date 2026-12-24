// Pembroke alone sits directly on the relief. Paving is local to equipment.
// Keep the surrounding coast and blend the dry ground back into the hillside.
function pembrokeGround(g,x,z,w,d){
 const a=g.rotation.y,C=Math.cos(a),S=Math.sin(a),k=w/2;
 const Y=Math.max(.13,groundY(x,z));
 const P=TERG.attributes.position;
 const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST),radius=Math.ceil(4/HST);
 for(let j=Math.max(0,cj-radius);j<=Math.min(HH-1,cj+radius);j++)
 for(let i=Math.max(0,ci-radius);i<=Math.min(HW-1,ci+radius);i++){
  const n=j*HW+i,dx=P.getX(n)-x,dz=P.getZ(n)-z;
  if(Math.abs(dx)>4||Math.abs(dz)>4)continue;
  const u=dx*C-dz*S,v=dz*C+dx*S;
  const r=Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-d/2));
  if(r>1.02||HB[n]<80)continue;
  let f=clamp((r-.32)/.7,0,1);f=f*f*(3-2*f);
  HY[n]=Y+(HY[n]-Y)*f;P.setY(n,HY[n]);
 }
 P.needsUpdate=true;TERG.computeVertexNormals();g.position.y=Y-.0305;
 const slab=(u,v,l,b)=>g.add(mesh(box(l*k,.003,b*k),SM.conc2,u*k,.0306,v*k,false));
 slab(0,-.095,1.69,.902);slab(-.56,.55,.56,.29);slab(.255,.665,.36,.24);slab(.82,.56,.21,.16);
 for(let a=-2;a<=2;a++)slab(a*.33,-.61,.17,.17);
 road(g,.4*k,.41*k,.91*k,.41*k,.052*k);
 road(g,.91*k,-.42*k,.91*k,.41*k,.05*k);
 const verts=[],faces=[];
 const bend=new THREE.CatmullRomCurve3([[-.92,.41],[-1.01,.52],[-1.04,.68],[-1.06,.78],[-1.13,.86],[-1.18,.91]].map(([u,v])=>new THREE.Vector3(k*u,0,k*v)));
 for(let i=0;i<=28;i++){
 const t=i/28,p=bend.getPoint(t),dir=bend.getTangent(t);
 for(const h of [-.029,.029]){
 let u=p.x+h*dir.z*k,v=p.z-h*dir.x*k;
 let y=groundY(x+u*C+v*S,z-u*S+v*C)-g.position.y;
 verts.push(u,y+.009,v);
 }
 if(i){let j=2*i;faces.push(j-2,j-1,j,j-1,j+1,j)}
 }
 let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(faces);geo.computeVertexNormals();g.add(mesh(geo,SM.road,0,0,0,false));
 const seed=(i)=>.5+.5*Math.sin(i*57.34+Math.cos(i*47.5)*5);
 for(let i=0;i<55;i++){
 if(seed(i+52)<.24||i===15||i===14)continue;let u,v;if(i<16){u=-.95-.12*seed(i);v=-.84+.077*i+.04*seed(i+23)}
 else if(i<31){u=1.015+.09*seed(i);v=-.58+.079*(i-16)}
 else if(i<45){u=-.84+.074*(i-31);v=.92+.11*seed(i)}
 else{u=.34+.072*(i-45);v=.96+.055*seed(i)}
 u*=k;v*=k;let y=groundY(x+u*C+v*S,z-u*S+v*C)-g.position.y;
 if(y+g.position.y<.07)continue;
 let r=(.023+.031*seed(i+80))*k;
 g.add(mesh(cyl(.007,.012,.87*r,6),SM.trunk,u,y-.011,v),mesh(new THREE.SphereGeometry(r,8,5).scale(.9,1.25,.93),seed(i+65)>.5?SM.tree:SM.tree2,u,y+1.45*r,v));
 }
 g.userData.n0=g.children.length;
}

let pembroke=null;
function preparePembroke(s,parts){
 // The detailed asset contains a second thin concrete rectangle. Exclude only
 // the full-width or full-depth faces of that pad, retaining smaller foundations.
 for(const [key,geometry] of parts){
  if(key!=='conc')continue;
  const p=geometry.attributes.position.array;
  for(let i=0;i<p.length;i+=9){
   const span=j=>Math.max(p[j],p[j+3],p[j+6])-Math.min(p[j],p[j+3],p[j+6]);
   if(Math.max(p[i+1],p[i+4],p[i+7])<.003&&(span(i)>1.8||span(i+2)>1.6))p.fill(0,i,i+9);
  }
 }
 // Tint only this station's opaque cladding. Preserve shared window, fuel
 // and hazard-light materials so their normal day/night behaviour is unchanged.
 const walls=parts.filter(([key])=>['clad','cladB','roof'].includes(key));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78});
 if(walls.length){
  const geo=merge(walls.map(([,g])=>g)),col=new Uint8Array(geo.attributes.position.count*3);
  let i=0;
  for(const [key,g] of walls){
   const p=g.attributes.position.array,c=new THREE.Color({clad:0x86a7a4,cladB:0x427d87,roof:0x9db9b7}[key]);
   for(let j=0;j<p.length;j+=3){
    const shade=(1-.32*Math.exp(-Math.max(0,p[j+1])*10))*(.96+.04*Math.sin(31*p[j]+17*p[j+2]));
    col[i++]=255*c.r*shade*(key==='cladB'?.78:1);
    col[i++]=255*c.g*shade;col[i++]=255*c.b*shade;
   }
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3,true));
  geo.scale(s.sc,s.sc,s.sc).translate(0,.031,0).applyMatrix4(s.group.matrixWorld);
  const shell=new THREE.Mesh(geo,material);shell.castShadow=shell.receiveShadow=true;
  TG.gas.add(shell);HEROS.meshes.push(shell);
 }
 pembroke={s,material,building:null,equipment:null};
}
// Zoom levels are in map units. Keep details inside the gas layer. A small
// gap between the in and out thresholds avoids flicker when orbiting.
function updatePembroke(){
 if(!pembroke||HEROS.state!=='detailed'||!TG.gas.visible)return;
 const {s,material}=pembroke,d=camera.position.distanceTo(s.group.position);
 material.emissive.setHex(0x0b1523).multiplyScalar(U_NIGHT.value);
 for(const [key,limit] of [['building',24],['equipment',10]]){
  let layer=pembroke[key];
  if(!layer&&d<limit){
   layer=pembroke[key]=makePembrokeLayer(s,key==='equipment');
   TG.gas.add(layer.group);
   if(CEL.on)celFlag();
   if(LP.on)lpFlat(true);
  }
  if(!layer)continue;
  const {group,mats}=layer;
  group.visible=d<limit+(group.visible?1:0);
  if(!group.visible)continue;
  const night=U_NIGHT.value;
  mats[0].emissive.setHex(0x091224).multiplyScalar(night);
  mats[2].opacity=.055*night;
  mats[2].visible=night>.01;
 }
}
// Illustrative fittings, dimensioned in the same local units as stations.py.
// Each level batches opaque geometry, luminous fittings and pools of light.
function makePembrokeLayer(s,premium){
 const T=THREE,group=new T.Group();
 group.name=premium?'Pembroke: equipment':'Pembroke: buildings';
 group.position.copy(s.group.position);group.position.y+=.031;group.rotation.y=s.group.rotation.y;group.scale.setScalar(s.sc/1000);
 const bins=[[],[],[]],vec=(x,y,z)=>new T.Vector3(x,y,z),steel=0x9caeb5,white=0xe0e2d7,ink=0x304253,orange=0xc58941,blue=0x35617a,grey=0x647681;
 function add(g,col,x,y,z,b=0){g.translate(x,y,z);bins[b].push([g.index?g.toNonIndexed():g,new T.Color(col)])}
 function box(x,y,z,a,b,c,col,k=0){add(new T.BoxGeometry(a,b,c),col,x,y,z,k)}
 function rod(a,b,r,col){let p=vec(...a),q=vec(...b),d=q.clone().sub(p),m=p.lerp(q,.5);add(new T.CylinderGeometry(r,r,d.length(),7).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),d.normalize()))),col,m.x,m.y,m.z)}
 function pipe(path,r,col){for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,col)}
 function ring(x,y,z,r,t,col){add(new T.TorusGeometry(r,t,4,20).rotateX(Math.PI/2),col,x,y,z)}
 // Shallow curved metal roofs. The end profile closes the eaves and
 // each narrow raised seam follows the same curve as the roof beneath.
 function vault(x,y,z,width,depth,rise,colour,seams){
  const a=width/2, profile=new T.Shape();
  profile.moveTo(-a,-6);
  profile.lineTo(a,-6);
  profile.lineTo(a,0);
  profile.quadraticCurveTo(0,rise*2,-a,0);
  profile.closePath();
  const body=new T.ExtrudeGeometry(profile,{depth,curveSegments:10,bevelEnabled:false});
  add(body,colour,x,y,z-depth/2);
  const arc=[];
  for(let j=-5;j<=5;j++)arc.push(vec(a*j/5,rise*(1-j*j/25),0));
  const strip=new T.TubeGeometry(new T.CatmullRomCurve3(arc),10,2.4,4,false);
  for(let j=0;j<=seams;j++)add(strip.clone(),white,x,y+1,z-depth/2+j*depth/seams);
 }
 function lamp(x,y,z){box(x,y,z,21,6,10,0xffedbe,1)}
 if(!premium){
 // Recessed bays, cladding seams and clerestory frames
 for(let i=-20;i<=20;i++){let x=i*40;box(x,97,154,3,186,5,i%4?steel:white);box(x,215,155,4,28,6,ink)}
 for(let z of [154,-154])box(0,286,z,1656,10,12,white);
 box(0,190,155,1642,12,8,blue);box(0,18,155,1642,35,7,grey);
 }
 for(let i=-2;i<=2;i++){
 let x=i*330;
 if(!premium){
 box(x,65,161,86,130,8,ink);box(x,60,166,72,116,4,steel);
 for(let j=1;j<8;j++)box(x,14*j,169,72,2,2,grey);
 box(x,133,176,111,10,48,blue);box(x,137,200,112,5,5,white);
 box(x+58,32,163,21,62,7,orange);
 // Five barrel roofs with raised clerestories and deep fascia shadows.
 box(x,457,-330,269,10,377,blue);
 vault(x,468,-330,270,378,46,0x77a3a6,6);
 box(x,515,-330,64,20,284,ink);
 box(x,528,-330,78,8,301,white);
 for(let j=-3;j<=3;j++){
  box(x+j*31,399,-146,4,96,6,white);
  for(const side of [-1,1])box(x+side*127,348,-325+j*48,6,200,6,steel);
 }
 for(const side of [-1,1]){
  box(x+side*127,416,-330,7,30,350,blue);
  box(x+side*130,434,-330,9,5,360,white);

 }
 // Light, tapered outer jackets leave the orange fuel band and dark lip exposed.
 for(const [lo,hi] of [[12,449],[458,649],[658,789],[881,970]]){
  add(new T.CylinderGeometry(47-hi*.006,47-lo*.006,hi-lo,16,1,true),0xb7ccc9,x,(hi+lo)/2,-610);
 }
 box(x,335,-548,109,110,89,grey);
 add(new T.CylinderGeometry(56,56,93,12).rotateX(Math.PI/2),steel,x,390,-548);
 for(let q of [-1,1]){box(x+q*91,339,-41,8,90,103,grey);box(x+q*96,310,-41,6,15,92,blue)}
 vault(x,387,-40,192,125,29,0xd8dece,2);
 for(let j=-2;j<=2;j++)box(x+j*31,345,17,6,66,4,steel);
 for(let j=0;j<3;j++)box(x,318+j*23,18,168,3,3,grey);
 box(x,259,160,30,7,11,ink);lamp(x,255,165);
 for(let j=0;j<4;j++)box(x+44+j*12,262,155,7,11,5,white);
 }else{
 for(let h of [455,655]){ring(x,h+27,-610,54,2,orange);for(let j=0;j<8;j++){let a=j*Math.PI/4;box(x+54*Math.sin(a),h+12,-610+54*Math.cos(a),3,30,3,steel)}}
 for(let q of [-1,1])box(x+48,514,-610+q*10,3,939,3,steel);
 for(let j=0;j<18;j++)box(x+49,78+j*51,-610,3,3,20,ink);
 for(let j=0;j<2;j++){let u=x+116+j*15;pipe([[u,18,212],[u,165,212],[u,165,177],[u,358,177],[u,358,-112],[u,390,-112],[u,390,-165]],6,j?white:orange)}
 for(let j=-3;j<=3;j++)for(let side of [-1,1]){
  box(x+side*33,515,-330+j*40,4,22,5,white);
 }
 }}
 if(!premium){
 // Projecting curved canopies break up the long southern elevation.
 for(let i=-2;i<=2;i++){
  const x=i*330;
  vault(x,322,89,329,137,32,0x65939d,2);
  box(x,303,152,326,23,9,blue);
  for(let j=-2;j<=2;j++)box(x+60*j,303,157,51,13,5,0x94b8b4);
 }
 // Match the office to the hall and frame the forebay with a pump deck.
 vault(260,124,600,320,145,23,0x648896,2);
 box(260,59,668,54,112,10,blue);
 box(260,39,684,80,6,46,white);
 for(let z of [351,449])box(600,15,z,355,9,8,steel);
 for(let x of [455,492,529]){
  box(x,22,400,16,9,102,grey);
  box(x,33,368,24,19,27,blue);
 }
 // Staggered groups of coastal scrub with a lighter upper crown.
 for(let j=0;j<38;j++){
  const left=j<19, t=j%19;
  const x=(left?-1:1)*(968+24*Math.cos(9*j)),z=-660+t*78+15*Math.cos(2*j);
  const r=24+12*(1+Math.sin(j*7));
  const wx=s.x+s.sc*(x*Math.cos(group.rotation.y)+z*Math.sin(group.rotation.y))/1000;
  const wz=s.z+s.sc*(z*Math.cos(group.rotation.y)-x*Math.sin(group.rotation.y))/1000;
  const ground=groundY(wx,wz);
  if(ground<.07)continue;
  const h=(ground-group.position.y)*1000/s.sc;
  add(new T.IcosahedronGeometry(r,0).scale(.88,1,1.16),0x415f42,x,h+r*.45,z);
  add(new T.IcosahedronGeometry(.79*r,0),[0x729446,0x86a650,0x65884d][j%3],x-6,h+r*.96,z+5);
 }
 for(let j=0;j<68;j++){let u=(j*37%71)/71;let x=j<31?-842+u*865:455+u*395,z=j<31?734+35*Math.sin(j*3):709+Math.sin(j*2)*48;
 add(new T.IcosahedronGeometry(12+j%12,0).scale(1.3,.81,1),[0x587737,0x829549,0x47652f][j%3],x,10,z)}
 }else{
 for(let j=0;j<3;j++){let z=329+j*15;pipe([[-865,12,z],[-865,98,z],[849,98,z],[849,8,z]],6,[steel,white,orange][j])}
 for(let i=-8;i<=8;i++){let x=i*99;box(x,46,344,7,92,8,ink);box(x,90,344,8,7,53,ink)}
 for(let [x,z,l] of [[-460,818,820],[572,818,675]]){for(let j=0;j<=l;j+=52)box(x-l/2+j,24,z,4,48,4,ink);for(let j=1;j<=3;j++)box(x,j*14,z,l,2,2,steel)}
 for(let x of [-860,860]){for(let j=0;j<26;j++)box(x,24,-700+j*58,4,48,4,ink);for(let j=1;j<=3;j++)box(x,j*14,25,2,2,1450,steel)}
 for(let [x,z,col] of [[-283,410,white],[288,410,orange],[-64,412,white]]){
 box(x,20,z,76,26,34,col);box(x-24,35,z,25,12,33,blue);box(x+13,36,z,47,18,34,col);
 for(let dx of [-24,22])for(let dz of [-17,17])add(new T.CylinderGeometry(8,8,5,8).rotateX(Math.PI/2),ink,x+dx,10,z+dz)}
 }
 if(!premium)for(let x of [-793,-458,-115,331,848]){
 box(x,69,466,5,138,5,ink);box(x,137,453,6,6,31,steel);lamp(x,133,439);
 for(let j=0;j<8;j++)add(new T.CircleGeometry(119-j*13,32).rotateX(-Math.PI/2),0xffc381,x,10+j*.04,425,2);
 }
 const mats=[new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),new T.MeshBasicMaterial({vertexColors:true}),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true})];
 bins.forEach((list,k)=>{if(!list.length)return;const pos=[],norm=[],colors=[];for(let [g,c] of list){pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);for(let j=0;j<g.attributes.position.count;j++)colors.push(c.r,c.g,c.b)}
 let G=new T.BufferGeometry();for(let [key,data] of Object.entries({position:pos,normal:norm,color:colors}))G.setAttribute(key,new T.Float32BufferAttribute(data,3));const piece=new T.Mesh(G,mats[k]);piece.receiveShadow=k===0;group.add(piece)});
 return {group,mats};
}
