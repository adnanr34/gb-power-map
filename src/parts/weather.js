/* ---------- weather (live from Open-Meteo, or presets): cotton-wool clouds, rain, storms, fog, snow, wind ---------- */
// cover: share of sky with cloud; grey: how dark and heavy; wind 0..1 and the bearing it blows FROM; rain/snow/fog/storm 0..1
const WX_PRESETS={
 off:{cover:0,grey:0,wind:.3,from:225},
 clear:{cover:.04,grey:0,wind:.2,from:225},
 fair:{cover:.27,grey:.05,wind:.3,from:225},
 cloudy:{cover:.42,grey:.45,wind:.45,from:240},
 overcast:{cover:.58,grey:.9,wind:.35,from:240},
 windy:{cover:.32,grey:.25,wind:1,from:250},
 rain:{cover:.6,grey:1,wind:.55,from:225,rain:1},
 storm:{cover:.64,grey:1,wind:1,from:260,rain:1,storm:1},
 fog:{cover:.02,grey:.35,wind:.06,from:180,fog:1},
 snow:{cover:.55,grey:.7,wind:.35,from:30,snow:1}};
const WX_KEYS=['cover','grey','wind','rain','snow','fog','storm','dx','dz'];
const WX={cur:{},tgt:{},ox:0,oz:0,mesh:null,slots:[]};WX_KEYS.forEach(k=>WX.cur[k]=WX.tgt[k]=0);WX.cur.dx=WX.tgt.dx=.7;WX.cur.dz=WX.tgt.dz=-.7;
// uniforms shared with the terrain, water and every lit material
const WXU={snow:{value:0},wet:{value:0},hf:{value:new THREE.Vector4(0,1.1,0,0)},hfc:{value:new THREE.Color(0xdde6ea)},wc:{value:new THREE.Vector4()}};
const wxHash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function wxNoise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
 const a=wxHash(ix,iz),b=wxHash(ix+1,iz),c=wxHash(ix,iz+1),d=wxHash(ix+1,iz+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const wxField=(x,z,t)=>.55*wxNoise(x*.045+t*.004,z*.045)+.3*wxNoise(x*.11-3.1,z*.11+t*.006)+.15*wxNoise(x*.27+7,z*.27);
const GLSL_N=`float wxh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wxn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wxh(i),wxh(i+vec2(1,0)),f.x),mix(wxh(i+vec2(0,1)),wxh(i+vec2(1,1)),f.x),f.y);}`;

// low-lying haze: fills valleys and the sea, thins with height, drifts with the wind (added to every lit material)
function hfPatch(m){if(!m||m.userData.hf)return;m.userData.hf=1;const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
  sh.uniforms.uHF=WXU.hf;sh.uniforms.uHFc=WXU.hfc;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHFw;').replace('#include <fog_vertex>',`#include <fog_vertex>
  #ifdef USE_INSTANCING
  vHFw=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  #else
  vHFw=(modelMatrix*vec4(transformed,1.)).xyz;
  #endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHFw;uniform vec4 uHF;uniform vec3 uHFc;\n'+GLSL_N).replace('#include <fog_fragment>',`#include <fog_fragment>
  if(uHF.x>.001){float hz=1.-smoothstep(.4,uHF.y+.45,vHFw.y+(wxn(vHFw.xz*.9)-.5)*.25);float nz=wxn(vHFw.xz*.07+uHF.zw)*.65+wxn(vHFw.xz*.19-uHF.zw*1.6)*.35;
   gl_FragColor.rgb=mix(gl_FragColor.rgb,uHFc,clamp(uHF.x*hz*(.45+.75*nz),0.,.93));}`)};
 m.customProgramCacheKey=()=>'hf|'+(prev?prev.toString():'');m.needsUpdate=true}
// white flecks on the sea in strong wind
function waterPatch(m){const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.uWC=WXU.wc;foamPatch(sh);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWCw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWCw=(modelMatrix*vec4(transformed,1.)).xz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWCw;uniform vec4 uWC;\n'+FOAM_GLSL+GLSL_N.replace(/wx([hn])/g,'wc$1')).replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`gl_FragColor = vec4( outgoingLight, diffuseColor.a );
  if(uWC.x>.001){float wn=wcn(vWCw*1.1+uWC.yz)*.55+wcn(vWCw*2.9-uWC.yz*1.9+uWC.w*.25)*.45;float th=.93-.12*uWC.x;
   float cap=smoothstep(th,th+.035,wn)*uWC.x;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.93),cap*.4);gl_FragColor.a=max(gl_FragColor.a,cap*.55);}
  {float fn=wcn(vWCw*2.2+vec2(uFT*.04,0.));float fo=foamAt(vWCw,fn);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.96,.98,1.),vec3(.42,.56,.7),uFN),fo);gl_FragColor.a=max(gl_FragColor.a,fo*.92);}`)};
 m.customProgramCacheKey=()=>'wc|'+(prev?prev.toString():'');m.needsUpdate=true}

// one lumpy cumulus puff: a squashed sphere, flat underneath, bumpy on top
function puffGeo(){const g=new THREE.SphereGeometry(1,16,10),p=g.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=wxNoise(v.x*2.3+5,v.z*2.3+v.y*1.7)*.22+wxNoise(v.x*3.4+1,v.y*3.4+v.z*2)*.05;v.multiplyScalar(1+n-.12);
  v.y=v.y<-.18?-.18-(v.y+.18)*.15:v.y*.82;p.setXYZ(i,v.x,v.y,v.z)}
 // soft sphere normals: the lumps show in the outline, the shading stays smooth like cotton wool
 const nr=new Float32Array(p.count*3),o=g.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(o,i);v.y*=1.15;v.normalize();nr.set([v.x,v.y,v.z],i*3)}g.setAttribute('normal',new THREE.BufferAttribute(nr,3));
 return g}
// rain/snow: a column of streaks under one cloud, animated on the GPU
function precipGeo(K){const pos=new Float32Array(K*12),P=new Float32Array(K*16),idx=[];
 for(let k=0;k<K;k++){const a=wxHash(k,1.7)*6.283,r=Math.sqrt(wxHash(k,3.3)),x=Math.cos(a)*r,z=Math.sin(a)*r;
  [[-1,0],[1,0],[1,1],[-1,1]].forEach(([s,e],j)=>{const i=k*4+j;pos.set([x,wxHash(k,5.1),z],i*3);P.set([s,e,wxHash(k,7.9),0],i*4)});
  const b=k*4;idx.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aP',new THREE.BufferAttribute(P,4));g.setIndex(idx);return g}
const precipMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
 uniforms:{uT:{value:0},uMode:{value:0},uAmt:{value:0},uWind:{value:new THREE.Vector2()},uCol:{value:new THREE.Color(0xd6e2ec)}},
 vertexShader:`attribute vec4 aP;uniform float uT,uMode;uniform vec2 uWind;varying float vA;varying vec2 vUv;
 void main(){vec2 aC=aP.xy;float ph=position.y,jit=aP.z;float H=length(instanceMatrix[1].xyz),R=length(instanceMatrix[0].xyz);
  float spd=mix(6.5,.8,uMode)*(.8+.4*jit);float t=fract(ph+uT*spd/max(H,.01));
  float sl=mix(.16,.5,uMode);vec3 base=(instanceMatrix*vec4(position.x,0.,position.z,1.)).xyz;vec3 w=vec3(uWind.x,0.,uWind.y);
  vec3 p=base+vec3(0.,-t*H,0.)+w*t*H*sl;
  if(uMode>.5)p.xz+=vec2(sin(uT*1.3+ph*40.),cos(uT*1.1+jit*31.))*.18;
  vec3 d=normalize(vec3(w.x*sl,-1.,w.z*sl));float sc=clamp(length(cameraPosition-p)/18.,1.,4.5);float W=mix(.016,.045,uMode)*sc,L=mix(.38*sc,W*2.,uMode);
  vec3 side=normalize(cross(d,normalize(cameraPosition-p)));vec3 q=p-d*L*aC.y+side*W*aC.x;
  vA=smoothstep(0.,.06,t)*(1.-smoothstep(.88,1.,t))*step(.001,R);vUv=aC;
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
 fragmentShader:`uniform float uMode,uAmt;uniform vec3 uCol;varying float vA;varying vec2 vUv;
 void main(){float a;if(uMode>.5){float r=length(vec2(vUv.x,vUv.y*2.-1.));a=1.-smoothstep(.35,1.,r);}else a=(1.-abs(vUv.x))*.55*(.25+.75*vUv.y);
  a*=vA*uAmt;if(a<.01)discard;gl_FragColor=vec4(uCol,a);}`});
// gusts: long faint lines that sweep across in strong wind and end in a small curl, like the windy weather icon
const gustMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uAmt:{value:0}},
 vertexShader:`attribute float aLife,aSeed;varying vec2 vUv;varying float vL;void main(){vUv=uv;vL=aLife;vec3 p=position;if(aSeed>.5)p.z=-p.z;
  p.z+=sin(p.x*3.4+aSeed*6.)*.009*smoothstep(.25,-.2,p.x);p.y+=sin(p.x*5.+aSeed*3.+aLife*4.)*.02;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float uAmt;varying vec2 vUv;varying float vL;void main(){float head=vL*1.7;float a=smoothstep(head-.75,head-.1,vUv.x)*(1.-smoothstep(head-.02,head+.03,vUv.x))*smoothstep(0.,.5,1.-abs(vUv.y*2.-1.))*smoothstep(1.,.72,vL)*smoothstep(0.,.1,vL);
  a*=uAmt*.6;if(a<.005)discard;gl_FragColor=vec4(vec3(1.),a);}`});
const WX_X0=-62,WX_X1=58,WX_Z0=-92,WX_Z1=82,WX_SP=6.2,GUSTS=36;
// a gust line, 1 long: a straight ribbon along +x that rolls up into a curl; uv.x runs evenly along its length
function gustGeo(){const C=[],n1=14,n2=30,T=2*Math.PI*1.15;for(let i=0;i<n1;i++)C.push([-.5+.78*i/n1,0]);
 for(let i=0;i<=n2;i++){const f=i/n2,a=f*T,r=.1*(1-.62*f);C.push([.28+Math.sin(a)*r,-.1+Math.cos(a)*r])}
 const L=[0];for(let i=1;i<C.length;i++)L.push(L[i-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]));
 const pos=[],uv=[],idx=[],W=.02;C.forEach(([x,z],i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,u=L[i]/L[L.length-1],w=W*(1-.45*u);
  for(const s of[-1,1]){pos.push(x-dz/l*w*s,0,z+dx/l*w*s);uv.push(u,(s+1)/2)}if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
function buildWeather(){const geo=puffGeo();
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,envMapIntensity:.35,transparent:true,opacity:.8});
 mat.onBeforeCompile=sh=>{
  // blend each puff's normal towards its cloud's centre so overlapping puffs shade as one mass; darker flat base
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aCen;varying float vRel;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 wpc=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vec3 bn=normalize((wpc-aCen)*vec3(1.,1.8,1.)+vec3(0.,.3,0.));
  #ifndef FLAT_SHADED
  vNormal=normalize(mix(vNormal,normalize((viewMatrix*vec4(bn,0.)).xyz),.75));
  #endif
  vRel=wpc.y-aCen.y;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRel;uniform float hemiFill;')
   // soft light scattering at the edges and a lifted underside, so the cotton never goes black
   .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
#ifdef FLAT_SHADED
vec3 cN=normal;
#else
vec3 cN=normalize(vNormal);
#endif
float rim=1.-abs(dot(cN,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*(pow(rim,2.)*.22+.06)*(.4+.6*hemiFill);outgoingLight*=mix(.74,1.,smoothstep(-.5,.7,vRel/1.6));
#ifdef CEL
// illustrated: soft-edged and slightly see-through, with a hint of sky blue underneath
diffuseColor.a*=.62*smoothstep(.98,.45,rim);outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(vec3(.80,.88,.96),vec3(.97,.98,1.),smoothstep(-.3,.8,vRel/1.6))*(.62+.55*hemiFill),.85);
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
  sh.uniforms.hemiFill=WX.fill};
 const slots=[];let n=0;
 for(let x=WX_X0;x<WX_X1;x+=WX_SP)for(let z=WX_Z0;z<WX_Z1;z+=WX_SP){const r=wxHash(x,z),k=3+Math.floor(r*3),puffs=[];
  for(let i=0;i<k;i++){const a=wxHash(x+i,z-i)*6.283,d=(i?.6+wxHash(z+i,x)*1.3:0);puffs.push({dx:Math.cos(a)*d*1.3,dz:Math.sin(a)*d*.8,dy:(i?wxHash(i,x+z)*.5:.25),s:(i?.75+wxHash(x*i,z)*.6:1.35)})}
  slots.push({bx:x+(wxHash(z,x)-.5)*WX_SP*.8,bz:z+(wxHash(x*3,z)-.5)*WX_SP*.8,y:7.6+wxHash(x,z*2)*2.2,sz:1.05+wxHash(z*2,x)*.8,yaw:r*6.283,puffs,i0:n,a:0,j:slots.length,wx:0,wz:0});n+=k}
 geo.setAttribute('aCen',new THREE.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
 const im=new THREE.InstancedMesh(geo,mat,n);im.castShadow=true;im.receiveShadow=false;im.frustumCulled=false;im.renderOrder=3;
 const zero=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++)im.setMatrixAt(i,zero);im.visible=false;scene.add(im);
 const pr=new THREE.InstancedMesh(precipGeo(70),precipMat,slots.length);pr.frustumCulled=false;pr.renderOrder=6;for(let i=0;i<slots.length;i++)pr.setMatrixAt(i,zero);pr.visible=false;scene.add(pr);
 const gg=gustGeo();gg.setAttribute('aLife',new THREE.InstancedBufferAttribute(new Float32Array(GUSTS),1).setUsage(THREE.DynamicDrawUsage));
 const sd=new Float32Array(GUSTS);for(let i=0;i<GUSTS;i++)sd[i]=wxHash(i,9.1);gg.setAttribute('aSeed',new THREE.InstancedBufferAttribute(sd,1));
 const gm=new THREE.InstancedMesh(gg,gustMat,GUSTS);gm.frustumCulled=false;gm.renderOrder=7;for(let i=0;i<GUSTS;i++)gm.setMatrixAt(i,zero);gm.visible=false;scene.add(gm);
 WX.gusts=[...Array(GUSTS)].map((_,i)=>({life:wxHash(i,2.2),x:0,z:0,y:0,on:false}));
 // lightning: a flash light that is always present (so nothing recompiles) and a bolt rebuilt per strike
 const fl=new THREE.PointLight(0xdfe8ff,0,40,1.6);scene.add(fl);
 const bm=new THREE.MeshBasicMaterial({color:0xf2f6ff,fog:false,transparent:true,opacity:0});
 WX.mesh=im;WX.mat=mat;WX.slots=slots;WX.pr=pr;WX.gm=gm;WX.flash=fl;WX.boltMat=bm;WX.bolt=null;WX.next=3;WX.strike=-1;
 waterPatch(M.sea);scene.traverse(o=>{if(o.isMesh&&o.material&&(o.material.isMeshStandardMaterial||o.material.isMeshBasicMaterial)&&o.material!==mat&&o.material!==bm&&o.material.fog!==false&&o.material.blending===THREE.NormalBlending)hfPatch(o.material)});
 for(const[P]of PALS)P.forEach(hfPatch)}// paints that live in a paint table are on nothing in the scene yet, but the detailed models use them later
WX.fill={value:1};WX.q=0;let wxFrame=0;
const _wm=new THREE.Matrix4(),_wq=new THREE.Quaternion(),_wv=new THREE.Vector3(),_ws=new THREE.Vector3(),_wy=new THREE.Vector3(0,1,0),_wc=new THREE.Color(),_wz=new THREE.Matrix4().makeScale(0,0,0);
let wxTime=0,wxLast=performance.now();const wxMQ=matchMedia('(prefers-reduced-motion: reduce)');let wxReduce=wxMQ.matches;wxMQ.addEventListener?.('change',e=>wxReduce=e.matches);
const WX_GREY=new THREE.Color(0x9aa3ad);
function setWeather(){if(state.wx==='live'&&!WXL.busy&&Date.now()-WXL.tried>WXL_EVERY)wxlFetch();
 const p=state.wx==='live'?(WXL.ok?WXL.w:WX_PRESETS.fair):WX_PRESETS[state.wx]||WX_PRESETS.off,b=(p.from+180)*Math.PI/180;
 Object.assign(WX.tgt,{cover:p.cover,grey:p.grey,wind:p.wind,rain:p.rain||0,snow:p.snow||0,fog:p.fog||0,storm:p.storm||0,dx:Math.sin(b),dz:-Math.cos(b)})}
function strikeBolt(){const live=wxLive(),S=WX.slots.filter(s=>s.a>.6&&(!live||wxlAt(s.wx,s.wz).t>.35));if(!S.length)return;const s=S[Math.floor(Math.random()*S.length)],x=s.wx,z=s.wz;
 const pts=[];let px=x,pz=z;const top=s.y-.3,gy=Math.max(groundY(x,z),0);for(let i=0;i<=12;i++){const f=i/12;pts.push(new THREE.Vector3(px,top+(gy-top)*f,pz));px+=(Math.random()-.5)*.55;pz+=(Math.random()-.5)*.55}
 if(WX.bolt){WX.bolt.geometry.dispose();scene.remove(WX.bolt)}
 WX.bolt=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0),48,.045,4),WX.boltMat);WX.bolt.renderOrder=8;scene.add(WX.bolt);
 WX.flash.position.set(x,top-1.2,z);WX.strike=0}
function stepWeather(){const now=performance.now(),dt=Math.min(.5,(now-wxLast)/1e3);wxLast=now;wxTime+=dt;
 const C=WX.cur,T=WX.tgt,k=Math.min(1,dt*1.2);let moved=false;
 for(const key of WX_KEYS){const d=T[key]-C[key];if(Math.abs(d)>.002){C[key]+=d*k;moved=true}}
 if(moved)applyTod(todCur.el,todCur.az);
 const im=WX.mesh;if(!im)return;const anim=state.flow&&!wxReduce,n=U_NIGHT.value,mv=anim?1:0;
 // wind: drift the cloud field and the haze, slant the rain, sweep gusts, raise whitecaps
 const ws=(.15+1.5*C.wind)*mv;WX.ox+=C.dx*ws*dt;WX.oz+=C.dz*ws*dt;
 WXU.hf.value.z-=C.dx*dt*.05*mv;WXU.hf.value.w-=C.dz*dt*.05*mv;
 const wc=state.wx==='off'?0:clamp((C.wind-.35)/.55,0,1),W4=WXU.wc.value;W4.set(wc,W4.y-C.dx*dt*.25*mv,W4.z-C.dz*dt*.25*mv,wxTime*mv);
 WXU.snow.value=C.snow;WXU.wet.value=Math.max(C.rain,C.storm);
 const zoom=camera.position.distanceTo(controls.target);
 const live=wxLive(),on=C.cover>.01||WX.slots.some(s=>s.a>.01);im.visible=on;
 const cardOpen=(typeof selected!=='undefined'&&selected)||(typeof TOUR!=='undefined'&&TOUR.i>=0);WX.q+=((cardOpen?1:0)-WX.q)*Math.min(1,dt*2.5);wxFrame++;
 const zs=clamp((zoom-25)/45,0,1),hush=zs*zs*(3-2*zs)*(1-.92*WX.q);
 const W=WX_X1-WX_X0,H=WX_Z1-WX_Z0,thr=1-C.cover,pAmt=Math.max(C.rain,C.snow),pr=WX.pr;pr.visible=on&&pAmt>.01;
 if(on){_wc.setHex(0xffffff).lerp(WX_GREY,C.grey);WX.mat.color.copy(_wc).multiplyScalar(1-.42*n);WX.fill.value=(1-.5*C.grey)*(1-.55*n);
  const cen=im.geometry.attributes.aCen.array;let k=0;
  for(const s of WX.slots){let x=s.bx+WX.ox,z=s.bz+WX.oz;x=WX_X0+((x-WX_X0)%W+W)%W;z=WX_Z0+((z-WX_Z0)%H+H)%H;s.wx=x;s.wz=z;
   // fade at the wrap-around edges so clouds never pop
   const edge=Math.min(x-WX_X0,WX_X1-x,z-WX_Z0,WX_Z1-z),ef=clamp(edge/6,0,1);
   if(((wxFrame+s.j)&15)===0)s.land=groundY(x,z)>.08;
   const L=live?wxlAt(x,z):null,cv=live?L.cv:C.cover,f=wxField(s.bx*1.7+s.bz*.3,s.bz*1.7,wxTime),cvE=Math.min(cv,.25)*(s.land?.55:1),tgt=cvE<.01?0:clamp((f-(1-cvE)+.08)/.11,0,1)*ef;s.a+=(tgt-s.a)*Math.min(1,dt*.9);
   // clouds between the camera and what you're looking at dissolve away
   const cd=Math.hypot(x-camera.position.x,s.y-camera.position.y,z-camera.position.z)/zoom,cf=clamp((cd-.5)/.35,0,1);let cs=cf*cf*(3-2*cf);
   // in cloudier weather, open a clear view where you're looking: clouds thin towards the middle of the screen and frame the edges
   if(cv>.03){_wv.set(x,s.y,z).project(camera);if(_wv.z<1){const rr=Math.hypot(_wv.x,_wv.y*.85),h=Math.max(.65,clamp((cv-.16)/.24,0,1)),e=clamp((rr-.26)/.5,0,1);cs*=1-h*(1-e*e*(3-2*e))}}
   cs*=hush
   const g=s.a*s.sz*(.85+.1*C.grey)*cs;
   // only visible puffs are drawn: hidden ones used to be shrunk to nothing but still cost their triangles
   if(g>.004)for(let i=0;i<s.puffs.length;i++){const p=s.puffs[i],c=Math.cos(s.yaw),sn=Math.sin(s.yaw),lx=(p.dx*c-p.dz*sn)*s.sz,lz=(p.dx*sn+p.dz*c)*s.sz,sc=p.s*g;
    _wv.set(x+lx,s.y+p.dy*s.sz*s.a,z+lz);_ws.set(sc*1.1,sc*(.62-.06*C.grey),sc*.95);_wm.compose(_wv,_wq.setFromAxisAngle(_wy,s.yaw+i),_ws);im.setMatrixAt(k,_wm);cen[k*3]=x;cen[k*3+1]=s.y;cen[k*3+2]=z;k++}
   // rain or snow falls from the heavier clouds only (and keeps falling under clouds that dissolve near the camera)
   if(pr.visible){const ps=clamp((s.a-.45)/.4,0,1)*(live?clamp(Math.max(L.r,L.s)*1.6,0,1):1);if(ps>.02){_wv.set(x,s.y-.25,z);_ws.set(1.7*s.sz*ps,s.y-.25,1.7*s.sz*ps);_wm.compose(_wv,_wq.identity(),_ws);pr.setMatrixAt(s.j,_wm)}else pr.setMatrixAt(s.j,_wz)}}
  im.count=k;im.instanceMatrix.needsUpdate=true;im.geometry.attributes.aCen.needsUpdate=true;
  if(pr.visible){pr.instanceMatrix.needsUpdate=true;const snowy=C.snow>C.rain,u=precipMat.uniforms;u.uMode.value=snowy?1:0;u.uAmt.value=pAmt*(snowy?1:.9)*(snowy?1:1-.45*n);
   u.uT.value=wxTime*mv+(mv?0:.37);u.uWind.value.set(C.dx*(.3+C.wind),C.dz*(.3+C.wind));u.uCol.value.setHex(snowy?0xffffff:0xe4ecf4).multiplyScalar(1-.5*n)}}
 // gusts: faint streaks near what you're looking at, only in strong wind
 const gAmt=state.wx==='off'?0:clamp((C.wind-.55)/.4,0,1),gm=WX.gm;gm.visible=gAmt>.01&&anim;
 if(gm.visible){gustMat.uniforms.uAmt.value=gAmt*(1-.5*n);const L=gm.geometry.attributes.aLife,yaw=Math.atan2(-C.dz,C.dx),len=clamp(zoom*.16,2.5,14);
  for(let i=0;i<GUSTS;i++){const g=WX.gusts[i];g.life+=dt*(.35+.25*wxHash(i,4.4));
   if(g.life>=1||!g.on){if(g.on)g.life=0;g.on=true;const a=Math.random()*6.283,r=Math.sqrt(Math.random())*zoom*.75;g.x=controls.target.x+Math.cos(a)*r;g.z=controls.target.z+Math.sin(a)*r*.8;g.y=Math.max(groundY(g.x,g.z),0)+.5+Math.random()*1.2}
   const adv=g.life*len*.6,vis=i<GUSTS*gAmt?1:0;_wv.set(g.x+C.dx*adv,g.y,g.z+C.dz*adv);_ws.set(len*vis,len*vis,len*vis);_wm.compose(_wv,_wq.setFromAxisAngle(_wy,yaw),_ws);gm.setMatrixAt(i,_wm);L.array[i]=g.life}
  gm.instanceMatrix.needsUpdate=true;L.needsUpdate=true}
 // lightning
 let fI=0;if(C.storm>.5&&on){WX.next-=dt;if(WX.next<=0){strikeBolt();WX.next=1.5+Math.random()*4.5}}
 if(WX.strike>=0){WX.strike+=Math.min(dt,.06);const t=WX.strike;fI=t<.07?1:t<.13?.15:t<.22?.8:Math.max(0,1-(t-.22)/.35)*.35;if(t>.6){WX.strike=-1;fI=0}}
 WX.flash.intensity=fI*(1.5+2*n);WX.boltMat.opacity=fI;if(WX.bolt)WX.bolt.visible=fI>.02;WX.mat.emissive.setRGB(.55,.6,.75).multiplyScalar(fI*.22)}
// how the weather changes the light: dimmer, flatter, cooler sun under cloud; haze; snow-bright ground light
function wxLight(){const C=WX.cur,o=clamp(C.cover*.6+C.grey*.7,0,1),n=U_NIGHT.value,dy=1-n;tilt.uniforms.sat.value=1.1;
 const fogA=C.fog+.3*C.rain+.18*C.snow;scene.fog.near=120-70*C.fog+FOGX;scene.fog.far=400-180*C.fog+FOGX;
 // haze colour follows the sky: milky by day, dark blue-grey at night (town lights glow above it)
 WXU.hfc.value.copy(scene.background).lerp(_wc.setHex(0xeef2f4),.45*dy).multiplyScalar(.55+.45*dy+.25*n);WXU.hf.value.x=fogA*(.82-.25*n);WXU.hf.value.y=1.05+.35*C.fog;
 if(o<.001&&fogA<.001)return;
 sun.intensity*=(1-.55*o)*(1-.3*C.storm)*(1-.35*C.fog);hemi.intensity*=(1+.35*o*dy)*(1-.25*C.storm);M.sea.envMapIntensity*=1-.55*o;
 hemi.color.lerp(_wc.setHex(0xd6dde3),o*.6);sun.color.lerp(_wc.setHex(0xdfe6ee),o*.5);
 if(C.snow>.01){sun.color.lerp(_wc.setHex(0xe8f0ff),C.snow*.5);hemi.groundColor.lerp(_wc.setHex(0xc8d2dc),C.snow*.5*dy)}
 const grey=_wc.setHex(C.storm>.5?0x8a939b:0xaab3bb).multiplyScalar(.25+.75*dy);scene.background.lerp(grey,Math.min(1,o*.55+C.fog*.3));scene.fog.color.copy(scene.background);
 document.body.style.background='#'+scene.background.getHexString();M.sea.color.lerp(_wc.setHex(0x55707c).multiplyScalar(.3+.7*dy),o*.8);tilt.uniforms.sat.value=1.1-.3*o*dy}
/* ---------- live weather from Open-Meteo: a coarse regional field that clouds, rain and lightning follow ---------- */
// [lon,lat] spread over GB and Northern Ireland, fetched in one request
const WXL_PTS=[[-1.15,60.15],[-3.09,58.44],[-6.38,58.2],[-4.22,57.48],[-2.1,57.15],[-5.1,56.82],[-3.19,55.95],[-4.25,55.86],[-5.93,54.6],[-7.3,55],[-1.61,54.97],[-2.93,54.89],[-1.55,53.8],[-2.24,53.48],[-4.4,53.3],[-0.54,53.23],[1.3,52.63],[-1.9,52.48],[-4.08,52.41],[-3.18,51.48],[-2.6,51.45],[-0.13,51.51],[1.1,51.2],[-1.4,50.9],[-4.14,50.37]];
const WXL={ok:false,busy:false,tried:0,at:null,got:0,kind:'fair',grid:null,pts:[],w:{}},WXL_GX=24,WXL_GZ=34,WXL_EVERY=15*60e3;
const _wl={cv:0,r:0,s:0,t:0};
// what each WMO weather code means for rain, snow and thunder (0..1)
function wxCode(c){if(c>=95)return{r:1,s:0,t:1};if(c===71||c===85)return{r:0,s:.6,t:0};if(c===73)return{r:0,s:.8,t:0};if(c===75||c===86)return{r:0,s:1,t:0};if(c===77)return{r:0,s:.4,t:0};
 if(c>=51&&c<=57)return{r:c===51?.35:c===53?.45:.55,s:0,t:0};if(c===61||c===66||c===80)return{r:.65,s:0,t:0};if(c===63||c===81)return{r:.85,s:0,t:0};if(c===65||c===67||c===82)return{r:1,s:0,t:0};return{r:0,s:0,t:0}}
async function wxlFetch(){if(WXL.busy)return;WXL.busy=true;WXL.tried=Date.now();
 try{const q=`latitude=${WXL_PTS.map(p=>p[1]).join(',')}&longitude=${WXL_PTS.map(p=>p[0]).join(',')}&current=cloud_cover,precipitation,weather_code,wind_speed_10m,wind_direction_10m,visibility&wind_speed_unit=ms`;
  const r=await fetch('https://api.open-meteo.com/v1/forecast?'+q);if(!r.ok)throw new Error('HTTP '+r.status);let d=await r.json();if(!Array.isArray(d))d=[d];
  const pts=d.map((o,i)=>{const c=o.current||{},k=wxCode(+c.weather_code||0),pr=+c.precipitation||0,vis=c.visibility==null?2e4:+c.visibility,[x,z]=P(WXL_PTS[i][0],WXL_PTS[i][1]);
   const wet=k.s?0:Math.max(k.r,clamp(pr/1.2,0,1)*(pr>.05?1:0));
   return{x,z,c:clamp((+c.cloud_cover||0)/100,0,1),r:wet,s:k.s,t:k.t,f:(c.weather_code===45||c.weather_code===48)?1:clamp((4000-vis)/3500,0,1),ws:+c.wind_speed_10m||0,wd:+c.wind_direction_10m||0,time:c.time}}).filter(p=>isFinite(p.x));
  if(pts.length<8)throw new Error('too few points');wxlApply(pts);WXL.ok=true;WXL.got=Date.now();WXL.at=d[0]?.current?.time||null}
 catch(e){WXL.ok=WXL.ok&&Date.now()-WXL.got<3*WXL_EVERY}
 finally{WXL.busy=false;if(state.wx==='live'){setWeather();syncUI()}}}
function wxlApply(pts){WXL.pts=pts;const G=new Float32Array(WXL_GX*WXL_GZ*4);
 for(let j=0;j<WXL_GZ;j++)for(let i=0;i<WXL_GX;i++){const x=WX_X0+(WX_X1-WX_X0)*i/(WXL_GX-1),z=WX_Z0+(WX_Z1-WX_Z0)*j/(WXL_GZ-1);let W=0,c=0,r=0,s=0,t=0;
  for(const p of pts){const d2=(x-p.x)**2+(z-p.z)**2,w=1/(d2+20)**1.5;W+=w;c+=w*p.c;r+=w*p.r;s+=w*p.s;t+=w*p.t}
  const o=(j*WXL_GX+i)*4;G[o]=c/W;G[o+1]=r/W;G[o+2]=s/W;G[o+3]=t/W}
 WXL.grid=G;const n=pts.length,avg=k=>pts.reduce((a,p)=>a+p[k],0)/n,mx=k=>Math.max(...pts.map(p=>p[k]));
 let u=0,v=0;for(const p of pts){const b=p.wd*Math.PI/180;u+=Math.sin(b)*p.ws;v+=Math.cos(b)*p.ws}
 const c=avg('c'),r=avg('r'),s=avg('s'),t=mx('t'),f=avg('f'),ws=avg('ws'),from=(Math.atan2(u,v)*180/Math.PI+360)%360;
 WXL.w={cover:.6*c,grey:clamp(.75*c*c+1.4*(r+s)+.4*t,0,1),wind:clamp(ws/13,.06,1),from,rain:clamp(r*2.2+.4*mx('r'),0,1),snow:clamp(s*2.2+.4*mx('s'),0,1),storm:t,fog:clamp(f*1.3,0,1)};
 const W=WXL.w;WXL.kind=t>.5?'storm':s>.12?'snow':r>.15?'rain':f>.35?'fog':W.wind>.78?'windy':c>.85?'overcast':c>.55?'cloudy':c>.2?'fair':'clear'}
// regional weather at a world position (bilinear over the grid); cv is the slot's cloud cover
function wxlAt(x,z){const G=WXL.grid,fx=clamp((x-WX_X0)/(WX_X1-WX_X0),0,1)*(WXL_GX-1),fz=clamp((z-WX_Z0)/(WX_Z1-WX_Z0),0,1)*(WXL_GZ-1),i=Math.min(WXL_GX-2,fx|0),j=Math.min(WXL_GZ-2,fz|0),a=fx-i,b=fz-j;
 const g=k=>{const o=(j*WXL_GX+i)*4+k,o2=o+WXL_GX*4;return(G[o]*(1-a)+G[o+4]*a)*(1-b)+(G[o2]*(1-a)+G[o2+4]*a)*b};
 _wl.cv=.66*g(0);_wl.r=g(1);_wl.s=g(2);_wl.t=g(3);return _wl}
const wxLive=()=>state.wx==='live'&&WXL.ok&&WXL.grid;
setInterval(()=>{if(state.wx==='live'&&!document.hidden&&Date.now()-WXL.tried>WXL_EVERY)wxlFetch()},60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.wx==='live'&&Date.now()-WXL.tried>WXL_EVERY)wxlFetch()});
