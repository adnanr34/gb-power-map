/* ---------- relief terrain: a smooth, exaggerated miniature relief model from real elevation ---------- */
// geometry from the HM grid; fine detail from baked textures (terrain_c.webp colour with a JPEG fallback, terrain_n.jpg normals; see tools/relief.py)
const HB=Uint8Array.from(atob(HM.d),c=>c.charCodeAt(0)),HW=HM.w,HH=HM.h,HST=HM.st;
const HY=new Float32Array(HW*HH);
const yLand=e=>.3+1.75*Math.pow(Math.min(Math.max(e,0),1400)/1000,.85);
const ySea=d=>-.12-.85*Math.pow(Math.min(Math.max(d,0),400)/400,.55);
const hmElev=v=>((v-96)/159)**2*1345;
function rawY(v){
 if(v<64)return ySea(((63-v)/63)**2*400);
 if(v<96){const c=(v-64)/31;return c*yLand(3)+(1-c)*ySea(2)}
 return yLand(hmElev(v))}
const hIdx=(i,j)=>clamp(j,0,HH-1)*HW+clamp(i,0,HW-1);
const groundY=(x,z)=>{const fx=(x-HM.x0)/HST,fz=(z-HM.z0)/HST;if(fx<0||fz<0||fx>HW-1||fz>HH-1)return-1.3;
 const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j,a=HY[hIdx(i,j)],b=HY[hIdx(i+1,j)],c=HY[hIdx(i,j+1)],d=HY[hIdx(i+1,j+1)];
 return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w};
const isLand=(x,z)=>groundY(x,z)>.05;
const onLand=isLand;
const tileAt=(x,z)=>{const y=groundY(x,z);return{land:y>.05,top:Math.max(y,0)}};
function nearestTile(x,z,land){const ci=Math.round((x-HM.x0)/HST),cj=Math.round((z-HM.z0)/HST);
 for(let r=0;r<40;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;
  const px=HM.x0+(ci+di)*HST,pz=HM.z0+(cj+dj)*HST,y=groundY(px,pz);if(land?y>.15:y<-.15)return{x:px,z:pz,top:y}}
 return null}
// hydro sites sit in steep hills: level the ground under each one (blending out into the slopes) so no peak pokes through its reservoir
function flattenHydro(){for(const[t,,lon,lat,mw]of RAW){if(t!=='hyd')continue;const[x,z]=P(lon,lat),r=Math.min(.4+Math.sqrt(mw)/34,1.6)*1.3;
 let s=groundY(x,z),n=1;for(let a=0;a<12;a++){s+=groundY(x+Math.cos(a*.5236)*r*.85,z+Math.sin(a*.5236)*r*.85);n++}
 const y=Math.max(s/n,.12),R0=r*1.08,R1=r*1.9,ci=(x-HM.x0)/HST,cj=(z-HM.z0)/HST,m=Math.ceil(R1/HST)+1;
 for(let j=Math.floor(cj-m);j<=cj+m;j++)for(let i=Math.floor(ci-m);i<=ci+m;i++){if(i<0||j<0||i>=HW||j>=HH)continue;const k=j*HW+i;if(HB[k]<96)continue;
  const d=Math.hypot(HM.x0+i*HST-x,HM.z0+j*HST-z);if(d>=R1)continue;const f=d<=R0?1:(e=>1-e*e*(3-2*e))((d-R0)/(R1-R0));HY[k]+=(y-HY[k])*f}}}
// every station plot is set into its slope: after the sites are placed, the ground under each plot is levelled (blending out into the hillside)
// so the plot stands only a hand's breadth above the land instead of on a tall stilt of wall
let TERG=null;
// the towns are built before any ground is levelled: ground raised for a station (from `was` to y) stays below a town's lawn, and climbs from beyond its edge
function belowTowns(k,y,was){const x=HM.x0+k%HW*HST,z=HM.z0+Math.floor(k/HW)*HST;
 for(const q of PLAZAS){const d=Math.hypot(x-q.x,z-q.z)-q.R-HST;if(d<HST*2)y=Math.min(y,Math.max(was,q.y+.06*q.R-.01+Math.max(0,d)*2))}return y}
function flattenSites(){if(!TERG)return;const P3=TERG.attributes.position,touched=new Map();
 for(const s of SITES){if(s.x0===undefined)continue;const L=siteLayout(s,s.sc0);if(!L)continue;
  const a=siteRot(s),ca=Math.cos(a),sa=Math.sin(a),x=s.x0,z=s.z0;let sum=0,n=0,hi=-9;
  for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const u=(i/6-.5)*L.w,v=(j/6-.5)*L.d,y=groundY(x+u*ca+v*sa,z-u*sa+v*ca);if(y>.05){sum+=y;n++;hi=Math.max(hi,y)}}
  if(!n)continue;const y=Math.max(sum/n,.1),R0=Math.hypot(L.w,L.d)/2*.82,R1=R0+Math.min(1.1,.35+R0*.5),ci=(x-HM.x0)/HST,cj=(z-HM.z0)/HST,m=Math.ceil(R1/HST)+1;
  for(let j=Math.floor(cj-m);j<=cj+m;j++)for(let i=Math.floor(ci-m);i<=ci+m;i++){if(i<0||j<0||i>=HW||j>=HH)continue;const k=j*HW+i;if(HB[k]<96)continue;
   const d=Math.hypot(HM.x0+i*HST-x,HM.z0+j*HST-z);if(d>=R1)continue;const f=d<=R0?1:(e=>1-e*e*(3-2*e))((d-R0)/(R1-R0));
   if(!touched.has(k))touched.set(k,HY[k]);HY[k]+=(y-HY[k])*f}}
 for(const[k,was]of touched)HY[k]=belowTowns(k,HY[k],was);
 for(const k of touched.keys())P3.setY(k,HY[k]);P3.needsUpdate=true}
function buildTerrain(){
 for(let k=0;k<HW*HH;k++)HY[k]=rawY(HB[k]);
 // sea floor falls away to deep water at the grid edges
 const EDGE=90;for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const k=j*HW+i;if(HB[k]>=64)continue;const t=Math.min(i,j,HW-1-i,HH-1-j)/EDGE;if(t<1){const f=t*t*(3-2*t);HY[k]=HY[k]*f-1.1*(1-f)}}
 flattenHydro();
 const EX=(HW-1)*HST,EZ=(HH-1)*HST;
 // perimeter, walked clockwise, for a skirt that carries the sea floor out to the horizon
 const per=[];for(let i=0;i<HW;i++)per.push(i);for(let j=1;j<HH;j++)per.push(j*HW+HW-1);for(let i=HW-2;i>=0;i--)per.push((HH-1)*HW+i);for(let j=HH-2;j>0;j--)per.push(j*HW);
 // in rings that get wider and coarser outwards: one ring of needle-thin triangles drew as dark stripes from far away
 const RD=[1.5,6,24,96,480],RS=[4,16,64,64,64],rings=[];let rn=HW*HH;
 for(const s of RS){const R=[];for(let n=0;n<per.length;n+=s)R.push([n,rn++]);rings.push(R)}
 const NV=rn;
 const pos=new Float32Array(NV*3),uv=new Float32Array(NV*2),colA=new Uint8Array(NV*3),LANDC=[128,148,102],SEAC=[61,128,163];
 for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const k=j*HW+i,x=HM.x0+i*HST,z=HM.z0+j*HST,y=HY[k];pos.set([x,y,z],k*3);uv.set([i/(HW-1),1-j/(HH-1)],k*2);
  colA.set(HB[k]>=80?LANDC:SEAC,k*3)}
 const cx=HM.x0+EX/2,cz=HM.z0+EZ/2;
 rings.forEach((R,q)=>R.forEach(([n,k])=>{const v=per[n],x=pos[v*3],z=pos[v*3+2],dx=x-cx,dz=z-cz,L=Math.hypot(dx,dz);pos.set([x+dx/L*RD[q],pos[v*3+1],z+dz/L*RD[q]],k*3);uv.set([uv[v*2],uv[v*2+1]],k*2);colA.set(SEAC,k*3)}));
 const idx=new Uint32Array((HW-1)*(HH-1)*6+(per.length+2*rings.reduce((a,R)=>a+R.length,0)-rings[rings.length-1].length)*3);let p=0;
 for(let j=0;j<HH-1;j++)for(let i=0;i<HW-1;i++){const a=j*HW+i,b=a+1,c=a+HW,d=c+1;
  if((i+j)&1){idx[p++]=a;idx[p++]=c;idx[p++]=b;idx[p++]=b;idx[p++]=c;idx[p++]=d}else{idx[p++]=a;idx[p++]=c;idx[p++]=d;idx[p++]=a;idx[p++]=d;idx[p++]=b}}
 let inn=per.map((v,n)=>[n,v]);
 for(const R of rings){let a=0;R.forEach(([n0,o0],q)=>{const nx=R[(q+1)%R.length],n1=q+1<R.length?nx[0]:per.length,o1=nx[1],mid=(n0+n1)/2;let turned=false;
  const turn=v=>{idx[p++]=v;idx[p++]=o1;idx[p++]=o0;turned=true};
  while(a<inn.length&&inn[a][0]<n1){const v=inn[a][1],w=inn[(a+1)%inn.length][1];if(!turned&&inn[a][0]>=mid)turn(v);idx[p++]=v;idx[p++]=w;idx[p++]=turned?o1:o0;a++}
  if(!turned)turn(inn[a%inn.length][1])});inn=R}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(colA,3,true));g.setIndex(new THREE.BufferAttribute(idx,1));TERG=g;// its shading waits until the stations have shaped their ground (start)
 // shown until the relief textures arrive
 const ter=new THREE.Mesh(g,toy(0xffffff,{vertexColors:true,roughness:.9,envMapIntensity:.1}));ter.receiveShadow=ter.castShadow=true;scene.add(ter);
 const ld=new THREE.TextureLoader(),aniso=renderer.capabilities.getMaxAnisotropy();let got=0;
 // colour as WebP (smaller, same look) with the JPEG as fallback; the normal map stays JPEG, since lossy WebP softens its fine relief
 const done=t=>{t.anisotropy=Math.min(8,aniso);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;if(++got===2)ready()};
 const tex=(f,alt)=>{const t=ld.load(f,done,undefined,()=>alt&&new THREE.ImageLoader().load(alt,img=>{t.image=img;t.needsUpdate=true;done(t)}));return t};
 const cT=tex('terrain_c.webp','terrain_c.jpg'),nT=tex('terrain_n.jpg');
 function ready(){
  const mat=toy(0xffffff,{map:cT,roughness:.88,envMapIntensity:.14});mat.extensions={derivatives:true};
  mat.onBeforeCompile=sh=>{sh.uniforms.nMap={value:nT};sh.uniforms.uSnow=WXU.snow;sh.uniforms.uWet=WXU.wet;sh.uniforms.uNt=U_NIGHT;
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D nMap;uniform float uSnow,uWet,uNt;varying vec3 vWP;float gNear,gRock,gGrain;
float th(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(th(i),th(i+vec2(1,0)),f.x),mix(th(i+vec2(0,1)),th(i+vec2(1,1)),f.x),f.y);}`)
   .replace('#include <map_fragment>','#include <map_fragment>\n #ifdef CEL\n if(vWP.y>.0){vec3 tc=diffuseColor.rgb;float v=vWP.y*.62+(tc.r-tc.g)*1.6+(tn(vWP.xz*.8)-.5)*.12;\n  // four flat tones: lowland, pasture, moor and high ground, with a crisp but unjagged edge between them\n  vec3 f=vec3(.43,.545,.36);f=mix(f,vec3(.355,.475,.31),smoothstep(.36,.38,v));f=mix(f,vec3(.45,.475,.35),smoothstep(.60,.62,v));f=mix(f,vec3(.555,.535,.46),smoothstep(.92,.94,v));\n  diffuseColor.rgb=mix(tc,f,.88);}\n #endif\n'+` gNear=0.;gRock=0.;gGrain=.5;
 #ifndef CEL
 {float cd=distance(cameraPosition,vWP);gNear=step(.05,vWP.y)*(1.-smoothstep(12.,34.,cd));
 // close-up detail: grass tufts on soft ground, layered rock where it is steep or bare; it fades in below about 34 units and is skipped further out
 if(gNear>.004){float sl=1.-texture2D(nMap,vUv).b,fine=1.-smoothstep(5.,16.,cd);vec3 tc=diffuseColor.rgb;
  float patchy=tn(vWP.xz*2.3),tuft=tn(vWP.xz*13.)*.55+tn(vWP.xz*37.)*.45,blade=tn(vWP.xz*vec2(120.,74.));
  gRock=clamp(smoothstep(.10,.30,sl)+smoothstep(.02,-.05,tc.g-tc.r)*.45,0.,1.)*smoothstep(.25,.6,patchy*.5+tuft*.5+.12);
  vec2 rq=vWP.xz*mat2(.8,.6,-.6,.8);float layer=tn(rq*vec2(7.,19.)+vWP.y*2.),crack=tn(rq*43.)*.6+tn(rq*97.)*.4;
  gGrain=mix(mix(tuft,blade,.4*fine),layer*.55+crack*.45,gRock);
  vec3 g=tc*mix(vec3(.86,.9,.84),vec3(1.12,1.12,1.02),gGrain)*(.95+.1*patchy),rk=mix(tc,vec3(dot(tc,vec3(.34,.46,.2)))*vec3(1.05,1.,.93),.45)*(.74+.5*gGrain);
  diffuseColor.rgb=mix(tc,mix(g,rk,gRock),gNear);}}
 #endif
`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>

 #ifdef CEL
 vec3 tnr=texture2D(nMap,vUv,3.5).xyz;
 #else
 vec3 tnr=texture2D(nMap,vUv).xyz;
 #endif
vec3 nw=normalize(vec3(tnr.r*2.-1.,tnr.b,tnr.g*2.-1.));

 #ifndef CEL
 if(gNear>.004){float e=.3;vec2 q=vWP.xz*21.;nw=normalize(nw+vec3(tn(q+vec2(e,0.))-tn(q-vec2(e,0.)),0.,tn(q+vec2(0.,e))-tn(q-vec2(0.,e)))*mix(.4,.75,gRock)*gNear);float nf=gNear*(1.-smoothstep(5.,14.,distance(cameraPosition,vWP)));if(nf>.01){q=vWP.xz*67.;nw=normalize(nw+vec3(tn(q+vec2(e,0.))-tn(q-vec2(e,0.)),0.,tn(q+vec2(0.,e))-tn(q-vec2(0.,e)))*mix(.45,.7,gRock)*nf);}}
 #endif
 #ifdef CEL
 nw=normalize(mix(nw,vec3(0.,1.,0.),.8));
 #endif
 normal=normalize((viewMatrix*vec4(nw,0.)).xyz);
 float land=step(.05,vWP.y);
 float sn=uSnow*smoothstep(.72,1.12,vWP.y+(tn(vWP.xz*3.)-.5)*.35)*smoothstep(.45,.8,nw.y);
 sn=max(sn,uSnow*land*.3*smoothstep(.65,.9,nw.y)*smoothstep(.45,.75,tn(vWP.xz*6.)));
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*uWet*land),vec3(.93,.95,.98),sn);
 roughnessFactor=mix(roughnessFactor,.42,uWet*.65*land*(1.-sn));`)
   // illustrated: a soft ink line round the coast, about two pixels wide at any zoom
   .replace('#include <dithering_fragment>',`#ifdef CEL
 {float cy=vWP.y+.02,cw=max(fwidth(vWP.y),1e-5);float ink=(1.-smoothstep(.9,2.4,abs(cy)/cw))*(1.-smoothstep(60.,190.,distance(cameraPosition,vWP))*.45);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.13,.2,.27),ink*.6*(1.-.7*uNt));}
 #endif
 #include <dithering_fragment>`)
   // night: lift the land a little above the sea so its shape can be read
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=(diffuseColor.rgb*.6+vec3(.16,.2,.26))*.1*uNt*step(.05,vWP.y);')};
  ter.material.dispose();ter.material=mat;M.ter=ter;if(typeof hfPatch==='function')hfPatch(mat);if(typeof ciPatch==='function')ciPatch(mat)}
 // water: a clear sheet over the sea floor, catching the low sun
 const water=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000,40,40),toy(0x4490ae,{transparent:true,opacity:.42,roughness:.16,envMapIntensity:.7}));
 water.rotation.x=-Math.PI/2;water.receiveShadow=true;scene.add(water);M.sea=water.material;foamMap(HY,HW,HH,HM.x0,HM.z0,HST);
 // Northern Ireland border: a fine dashed line
 if(NI_BORDER.length){const pts=[];for(let k=0;k<NI_BORDER.length-2;k+=2){const[a,b]=P(NI_BORDER[k],NI_BORDER[k+1]),[c,d]=P(NI_BORDER[k+2],NI_BORDER[k+3]),n=Math.ceil(Math.hypot(c-a,d-b)/.15);
   for(let s=0;s<n;s++){const x=a+(c-a)*s/n,z=b+(d-b)*s/n;pts.push(new THREE.Vector3(x,groundY(x,z)+.06,z))}}
  const bl=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:0xfff6dc,dashSize:.3,gapSize:.22,transparent:true,opacity:.75}));bl.computeLineDistances();scene.add(bl)}
 return{trees:[]};
}
