/* ---------- performance: one mesh per station type and material, batched lines, steam particles, adaptive quality ---------- */
// merge meshes (already placed in the world) into one geometry with position and normal
function mergeList(list){const parts=list.map(o=>shareCorners(o.geometry)),n=parts.reduce((a,g)=>a+g.attributes.position.count,0),m=parts.reduce((a,g)=>a+g.index.count,0);
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),ix=new(n<65536?Uint16Array:Uint32Array)(m),v=new THREE.Vector3(),N3=new THREE.Matrix3();let off=0,q=0;
 parts.forEach((g,k)=>{const P=g.attributes.position,N=g.attributes.normal,X=g.index.array,W=list[k].matrixWorld,c=P.count;N3.getNormalMatrix(W);
  for(let i=0;i<c;i++){const j=(off+i)*3;v.fromBufferAttribute(P,i).applyMatrix4(W);pos[j]=v.x;pos[j+1]=v.y;pos[j+2]=v.z;v.fromBufferAttribute(N,i).applyNormalMatrix(N3);nor[j]=v.x;nor[j+1]=v.y;nor[j+2]=v.z}
  for(let i=0;i<X.length;i++)ix[q++]=X[i]+off;off+=c});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setIndex(new THREE.BufferAttribute(ix,1));geo.computeBoundingSphere();
 const f=list[0],mm=new THREE.Mesh(geo,f.material);mm.castShadow=f.castShadow;mm.receiveShadow=f.receiveShadow;mm.renderOrder=f.renderOrder;return mm}
// Triangles that meet at a smooth corner each kept their own copy of it. Keep each different corner once, with a list of which triangles use it: the same
// shapes in about half the memory, and the chip works out each corner once. A shape used many times is only looked through once
const SHARED=new WeakMap();
function shareCorners(g){if(!g.attributes.normal)(g=g.clone()).computeVertexNormals();if(g.index)return g;let out=SHARED.get(g);if(out)return out;
 const P=new Uint32Array(Float32Array.from(g.attributes.position.array).buffer),N=new Uint32Array(Float32Array.from(g.attributes.normal.array).buffer),n=P.length/3;let size=64;while(size<n*2)size*=2;
 const H=new Int32Array(size).fill(-1),at=new Uint32Array(n),ix=new Uint32Array(n);let c=0;
 for(let i=0;i<n;i++){const j=i*3;let h=Math.imul(P[j],73856093)^Math.imul(P[j+1],19349663)^Math.imul(P[j+2],83492791)^Math.imul(N[j],2654435761)^Math.imul(N[j+1],1597334677)^Math.imul(N[j+2],3812015801);h=(h^h>>>15)&size-1;
  for(;;h=h+1&size-1){const e=H[h];if(e<0){H[h]=c;at[c]=i;ix[i]=c++;break}const a=at[e]*3;if(P[a]===P[j]&&P[a+1]===P[j+1]&&P[a+2]===P[j+2]&&N[a]===N[j]&&N[a+1]===N[j+1]&&N[a+2]===N[j+2]){ix[i]=e;break}}}
 const p=new Float32Array(c*3),m=new Float32Array(c*3),A=g.attributes.position.array,B=g.attributes.normal.array;for(let i=0;i<c;i++)for(let k=0,a=at[i]*3;k<3;k++){p[i*3+k]=A[a+k];m[i*3+k]=B[a+k]}
 out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(p,3));out.setAttribute('normal',new THREE.BufferAttribute(m,3));out.setIndex(new THREE.BufferAttribute(c<65536?Uint16Array.from(ix):ix,1));SHARED.set(g,out);return out}
// surface directions were half of all the models' memory: 16-bit numbers hold them finely enough, in 8 bytes a point (phones like multiples of 4), not 12.
// Only for finished meshes: anything that reads or merges the shape afterwards would see whole numbers
function packNormals(g){if(!g.index&&!g.attributes.color)g=shareCorners(g);const a=g.attributes.normal.array,o=new Int16Array(a.length/3*4);for(let i=0,j=0;i<a.length;i+=3,j+=4){o[j]=Math.round(a[i]*32767);o[j+1]=Math.round(a[i+1]*32767);o[j+2]=Math.round(a[i+2]*32767)}g.setAttribute('normal',new THREE.BufferAttribute(o,4,true));return g}
// Plain paints differ only in colour, shine and reflection, so models in many paints can be one mesh with a table of paints. Each point's place in the
// table sits in the spare fourth number of its packed surface direction, so it costs no memory. `palSync` passes on a change of colour (srcPal).
const PALS=[],PMAX=56;
const plainPaint=m=>m.isMeshStandardMaterial&&!m.transparent&&m.side===THREE.FrontSide&&!m.map&&!m.vertexColors&&!m.emissive.getHex()&&(m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile);
function paintTable(paints){const f=paints[0],m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:f.metalness,flatShading:f.flatShading}),T=Array.from({length:PMAX},()=>new THREE.Vector4()),E=new Float32Array(PMAX);
 m.onBeforeCompile=sh=>{sh.uniforms.uPal={value:T};sh.uniforms.uPalE={value:E};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float pal;uniform vec4 uPal[56];uniform float uPalE[56];varying vec4 vPal;varying float vPalE;').replace('#include <begin_vertex>','#include <begin_vertex>\nint pi=int(pal+.5);vPal=uPal[pi];vPalE=uPalE[pi];');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vPal;varying float vPalE;').replace('#include <color_fragment>','diffuseColor.rgb*=vPal.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vPal.a;')
   .replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g,'vPalE'))};
 PALS.push([paints,T,E]);return m}
function palSync(){for(const[P,T,E]of PALS)P.forEach((m,i)=>{T[i].set(m.color.r,m.color.g,m.color.b,m.roughness);E[i]=m.envMapIntensity})}
// every station of one type shares one mesh for the plain paints and one for each special material; the type toggles show or hide the whole group
const TG={};
function mergeByType(){const B={},seen={},page=(t,M)=>{const L=seen[t]=seen[t]||new Map();if(!L.has(M))L.set(M,L.size);return Math.floor(L.get(M)/PMAX)};// a table holds PMAX paints; more start another
 for(const s of SITES){s.group.updateMatrixWorld(true);s.group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material===hitMat||o.material.map||o.material.vertexColors||!o.visible||o.children.length||Object.keys(o.userData).length)return;
  const M=o.material,k=s.t+'|'+(plainPaint(M)?'p'+page(s.t,M)+'_'+M.metalness+M.flatShading:M.uuid)+'|'+o.castShadow+'|'+o.receiveShadow+'|'+o.renderOrder;o.of=s;(B[k]=B[k]||[]).push(o)})}
 for(const k in B){const t=k.split('|')[0],list=B[k];if(!TG[t]){TG[t]=new THREE.Group();scene.add(TG[t])}const R=[];let off=0;for(const o of list){const c=shareCorners(o.geometry).attributes.position.count;if(typeof HEROSET!=='undefined'&&HEROSET.has(o))R.push([off,c,HEROSET.get(o)]);off+=c}
  const mm=mergeList(list);off=0;for(const o of list){const c=shareCorners(o.geometry).attributes.position.count;olNote(o.of,o,mm,off,c);off+=c}packNormals(mm.geometry);
  if(k.split('|')[1][0]==='p'){const P=[...new Set(list.map(o=>o.material))],a=mm.geometry.attributes.normal.array;let v=0;
   for(const o of list){const i=P.indexOf(o.material),c=shareCorners(o.geometry).attributes.position.count;for(let j=0;j<c;j++)a[v++*4+3]=i}
   const ib=new THREE.InterleavedBuffer(a,4);mm.geometry.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,0,true));mm.geometry.setAttribute('pal',new THREE.InterleavedBufferAttribute(ib,1,3,false));mm.material=paintTable(P)}for(const[a,c,s]of R)HERORANGES.push([mm,a,c,s]);for(const o of list)o.parent.remove(o);TG[t].add(mm)}palSync()}

// lines: one mesh per cable style; each part's colour, flow pulse offset and visibility live in a small data texture
let LB=null;
// how far cables have gone back to their slim look: the journey dims the lines it isn't talking about, and a wide dark-edged cable would stand out instead
const U_SLIM={value:0};
function buildLineBatches(){const P=allParts(),W=Math.max(2,P.length*2),flt=renderer.capabilities.isWebGL2||!!renderer.extensions.get('OES_texture_float');
 const data=flt?new Float32Array(W*4):new Uint8Array(W*4),tex=new THREE.DataTexture(data,W,1,THREE.RGBAFormat,flt?THREE.FloatType:THREE.UnsignedByteType);
 tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;P.forEach((p,i)=>{p.id=i;const L=p.h&&p.h.userData&&p.h.userData.line;p.hi=L&&L.kv===400&&!L.planned?1:0});
 const by={},mesh={};P.forEach(p=>(by[p.style]=by[p.style]||[]).push(p));
 for(const st in by){const list=by[st];let nv=0,ni=0;for(const p of list){nv+=p.g.attributes.position.count;ni+=p.g.index.count}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),ctr=new Float32Array(nv*3),aI=new Float32Array(nv*4),arm=new Float32Array(nv*3),idx=new Uint32Array(ni);let v=0,q=0;
  for(const p of list){const g=p.g,c=g.attributes.position.count;pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);uv.set(g.attributes.uv.array,v*2);ctr.set(g.attributes.ctr.array,v*3);if(g.attributes.arm)arm.set(g.attributes.arm.array,v*3);
   for(let i=0;i<c;i++){const j=(v+i)*4;aI[j]=p.id;aI[j+1]=p.r;aI[j+2]=p.minPx;aI[j+3]=p.len/1.6}
   const ix=g.index.array;p.i0=q;p.i1=ix.length;for(let i=0;i<ix.length;i++)idx[q+i]=ix[i]+v;v+=c;q+=ix.length;g.dispose();p.g=null}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  geo.setAttribute('ctr',new THREE.BufferAttribute(ctr,3));geo.setAttribute('aI',new THREE.BufferAttribute(aI,4));geo.setAttribute('arm',new THREE.BufferAttribute(arm,3));geo.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.ShaderMaterial({uniforms:{uPix:U_PIX,uAmb:U_AMB,uT:{value:tex},uW:{value:W},uDash:{value:STYLE[st].dash},uEdge:{value:STYLE[st].edge||0},uSlim:U_SLIM,uGlow:{value:new THREE.Color(STYLE[st].g)}},
   // buried and undersea cables (uEdge) are wider, with a dark edge down each side. The edge is worked out from the cable's own direction, so it adds no shapes and no drawing steps
   // undersea ones (uEdge 2) are drawn just clear of the water, which would otherwise tint them; their real path (p.xz) stays where it was
   extensions:{derivatives:true},
   vertexShader:`attribute vec3 ctr,arm;attribute vec4 aI;uniform float uPix,uEdge,uSlim;varying vec2 vUv;varying vec3 vN,vC;varying float vId,vRep;
    // the same thickness on screen at every zoom; close up, an overhead line parts into two cables, one on each side of the pylons' arms
    void main(){float d=distance(cameraPosition,ctr);float px=uEdge>0.?mix(max(aI.z*1.5,3.)*mix(1.8,1.25,smoothstep(45.,125.,d)),aI.z,uSlim):aI.z;float r=max(aI.y,d*uPix*px*.5);vec3 c=ctr+arm*(1.-smoothstep(16.,38.,d));if(uEdge>1.)c.y=mix(max(c.y,.09)+r,c.y,uSlim);vC=c;vUv=uv;vN=normal;vId=aI.x;vRep=aI.w;gl_Position=projectionMatrix*viewMatrix*vec4(c+normal*r,1.);}`,
   fragmentShader:`uniform sampler2D uT;uniform float uW,uDash,uAmb,uEdge,uSlim;uniform vec3 uGlow;varying vec2 vUv;varying vec3 vN,vC;varying float vId,vRep;
    void main(){float id=floor(vId+.5);vec4 A=texture2D(uT,vec2((id*2.+.5)/uW,.5)),B=texture2D(uT,vec2((id*2.+1.5)/uW,.5));if(B.g<.5)discard;
     float x=vUv.x*vRep;vec3 cab=vec3(0.);float fat=uEdge>0.?1.-uSlim:0.;if(fat>0.){vec3 a=dFdx(vC),b=dFdy(vC),t=dot(a,a)>dot(b,b)?a:b,k=cross(t,cameraPosition-vC);float e=abs(dot(normalize(vN),k/max(length(k),1e-9))),w=max(fwidth(e),.02),lit=max(A.r,max(A.g,A.b)),am=mix(.8,1.,uAmb);
      vec3 col=uDash>0.&&fract(x*2.)>.58?vec3(1.,.97,.86)*lit:mix(A.rgb,vec3(1.),step(.78,fract(x*.5-B.r))*A.a*.85);cab=mix(col*am,vec3(.05,.12,.18)*mix(.5,1.,uAmb),smoothstep(.56-w,.56+w,e));}
     if(uDash>0.&&fract(x*3.)>.62){gl_FragColor=vec4(mix(vec3(.2,.13,.08)*(.35+.65*uAmb),cab,fat),1.);return;}float s=fract(x*.5-B.r);float p=step(.78,s)*A.a;float l=.62+.38*max(dot(normalize(vN),normalize(vec3(-.4,.85,.5))),0.);float nt=1.-uAmb;
     float hi=B.b;gl_FragColor=vec4(A.rgb*l*uAmb*(.85+.15*p)*(1.+.12*hi)+p*uGlow*(.55+nt)+uGlow*nt*.16+pow(max(vN.y,0.),8.)*.18*A.rgb*uAmb+hi*vec3(1.,.93,.75)*(.06+.12*nt),1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,cab,fat);}`});
  const me=new THREE.Mesh(geo,m);me.frustumCulled=false;scene.add(me);mesh[st]=me}
 LB={P,data,tex,flt,mesh};syncLines()}
// LHL.f, when set (by the guided tour), recolours lines: lit ones glow, the rest dim
const LHL={f:null,a:1,still:false};   // still: no dots along the lines (the 50 Hz step shows a shared pulse instead)
function syncLines(){if(!LB)return;const d=LB.data,k=LB.flt?1:255,H=LHL.f,e=LHL.a;U_SLIM.value=H?e:0;
 for(const p of LB.P){const j=p.id*8;p.off-=Math.floor(p.off);const C=H?H(p):p.col,o=p.col;if(H&&e<1){d[j]=(o.r+(C.r-o.r)*e)*k;d[j+1]=(o.g+(C.g-o.g)*e)*k;d[j+2]=(o.b+(C.b-o.b)*e)*k}else{d[j]=C.r*k;d[j+1]=C.g*k;d[j+2]=C.b*k}d[j+3]=LHL.still?0:p.flow*k;d[j+4]=p.off*k;d[j+5]=p.vis?k:0;d[j+6]=p.hi*k}
 LB.tex.needsUpdate=true}

// steam: all puffs in one particle system
let STEAM=null;const _v2=new THREE.Vector2();
function buildSteam(tex){const N=Math.max(1,emitters.length*4),g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aSA',new THREE.BufferAttribute(new Float32Array(N*2),2).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({uniforms:{uT:{value:tex},uS:{value:1},uC:{value:1},uCel:{value:0}},transparent:true,depthWrite:false,
  vertexShader:`attribute vec2 aSA;uniform float uS;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vA=aSA.y;gl_PointSize=aSA.y<.01?0.:aSA.x*uS/-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D uT;uniform float uC,uCel;varying float vA;void main(){float t=texture2D(uT,gl_PointCoord).a,a=uCel>.5?step(.55,t)*step(.12,vA):t*vA;if(a<.004)discard;vec2 pc=gl_PointCoord-.5;float sh=uCel>.5?mix(.84,1.,step(length(pc+vec2(.07)),.27)):1.;gl_FragColor=vec4(vec3(uC*sh),a);}`});
 const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=3;scene.add(p);return p}
function stepSteam(anim,time){if(!STEAM)return;const P=STEAM.geometry.attributes.position.array,A=STEAM.geometry.attributes.aSA.array;let i=0;
 for(const e of emitters){const a=state.f[e.site.t]?clamp(e.site.out/e.site.mw,0,1):0;
  const k0=.4+.6*Math.sqrt(a),hh=(.55+.45*a)*e.sz;
  for(let k=0;k<4;k++,i++){const t=anim?(k/4+time*.22)%1:k/4,sw=Math.sin(t*5+e.pos.x*3)*.12*t*e.sz;P[i*3]=e.pos.x+t*.8*e.sz+sw;P[i*3+1]=e.pos.y+t*2.1*hh;P[i*3+2]=e.pos.z-t*.35+sw*.5;
   A[i*2]=(.16+t*.7)*e.sz*k0;A[i*2+1]=a>.02?(.22+.4*a)*(1-t)*Math.min(1,t*6+.25):0}}
 STEAM.geometry.attributes.position.needsUpdate=STEAM.geometry.attributes.aSA.needsUpdate=true;
 STEAM.material.uniforms.uS.value=renderer.getDrawingBufferSize(_v2).y/(2*Math.tan(camera.fov*Math.PI/360))}

// adaptive quality: step down after a few seconds of slow frames, back up (at most twice) when there's headroom
const Q={vslow:0,lvl:0,auto:true,acc:0,n:0,slow:0,fast:0,ups:0,noTilt:false,last:0,t0:0},Q_NAMES=['High','Medium','Low','Lowest'];
function applyQuality(l){Q.lvl=l;const base=Math.min(devicePixelRatio,2);DPR=[base,Math.min(base,1.5),1,1][l];renderer.setPixelRatio(DPR);
 const sz=[innerWidth<700?2048:4096,2048,1024,1024][l];if(sun.shadow.mapSize.x!==sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 sun.castShadow=l<3;Q.noTilt=l>=3;dispatchEvent(new Event('resize'));renderer.shadowMap.needsUpdate=true;
 const el=document.getElementById('qNow');if(el)el.textContent=Q.auto?'Now: '+Q_NAMES[l].toLowerCase():''}
function setQuality(v){if(!['auto','high','low'].includes(v))v='auto';state.quality=v;Q.auto=v==='auto';Q.slow=Q.fast=Q.acc=Q.n=0;Q.t0=performance.now();applyQuality(v==='low'?3:v==='high'?0:Q.lvl)}
function watchQuality(){const now=performance.now(),dt=(now-Q.last)/1000;Q.last=now;
 if(!Q.auto||document.hidden||dt>2||dt<=0||now-Q.t0<4000)return;Q.acc+=dt;Q.n++;if(Q.acc<1)return;const fps=Q.n/Q.acc;Q.acc=Q.n=0;
 if(fps<30){Q.fast=0;if(++Q.slow>=3&&Q.lvl<3){Q.slow=0;applyQuality(Q.lvl+1);Q.t0=now}
  // still under 20 fps at the lowest level for about 8 seconds: offer the 2D map
  if(Q.lvl===3&&fps<20){if(++Q.vslow>=8&&typeof liteOffer==='function')liteOffer()}else Q.vslow=0}
 else if(fps>55){Q.slow=0;if(++Q.fast>=8&&Q.lvl>0&&Q.ups<2){Q.fast=0;Q.ups++;applyQuality(Q.lvl-1);Q.t0=now}}else Q.slow=Q.fast=0}
