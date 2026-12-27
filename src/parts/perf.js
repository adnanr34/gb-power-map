/* ---------- performance: one mesh per station type and material, batched lines, steam particles, adaptive quality ---------- */
// merge meshes (already placed in the world) into one geometry with position and normal
function mergeList(list){const parts=list.map(o=>{const ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();if(!ge.attributes.normal)ge.computeVertexNormals();ge.applyMatrix4(o.matrixWorld);return ge});
 const n=parts.reduce((a,q)=>a+q.attributes.position.count,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3);let off=0;
 for(const q of parts){const P=q.attributes.position,N=q.attributes.normal,c=P.count;for(let i=0;i<c;i++){const j=(off+i)*3;pos[j]=P.getX(i);pos[j+1]=P.getY(i);pos[j+2]=P.getZ(i);nor[j]=N.getX(i);nor[j+1]=N.getY(i);nor[j+2]=N.getZ(i)}off+=c;q.dispose()}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.computeBoundingSphere();
 const f=list[0],mm=new THREE.Mesh(geo,f.material);mm.castShadow=f.castShadow;mm.receiveShadow=f.receiveShadow;mm.renderOrder=f.renderOrder;return mm}
// surface directions were half of all the models' memory: 16-bit numbers hold them finely enough, in 8 bytes a point (phones like multiples of 4), not 12.
// Only for finished meshes: anything that reads or merges the shape afterwards would see whole numbers
function packNormals(g){const a=g.attributes.normal.array,o=new Int16Array(a.length/3*4);for(let i=0,j=0;i<a.length;i+=3,j+=4){o[j]=Math.round(a[i]*32767);o[j+1]=Math.round(a[i+1]*32767);o[j+2]=Math.round(a[i+2]*32767)}g.setAttribute('normal',new THREE.BufferAttribute(o,4,true));return g}
// every station of one type shares one mesh per material; the type toggles show or hide the whole group
const TG={};
function mergeByType(){const B={};
 for(const s of SITES){s.group.updateMatrixWorld(true);s.group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material===hitMat||o.material.map||o.material.vertexColors||!o.visible||o.children.length||Object.keys(o.userData).length)return;
  const k=s.t+'|'+o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow+'|'+o.renderOrder;(B[k]=B[k]||[]).push(o)})}
 for(const k in B){const t=k.split('|')[0],list=B[k];if(!TG[t]){TG[t]=new THREE.Group();scene.add(TG[t])}const R=[];let off=0;for(const o of list){const c=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count;if(typeof HEROSET!=='undefined'&&HEROSET.has(o))R.push([off,c,HEROSET.get(o)]);off+=c}
  const mm=mergeList(list);packNormals(mm.geometry);for(const[a,c,s]of R)HERORANGES.push([mm,a,c,s]);for(const o of list)o.parent.remove(o);TG[t].add(mm)}}

// lines: one mesh per cable style; each part's colour, flow pulse offset and visibility live in a small data texture
let LB=null;
function buildLineBatches(){const P=allParts(),W=Math.max(2,P.length*2),flt=renderer.capabilities.isWebGL2||!!renderer.extensions.get('OES_texture_float');
 const data=flt?new Float32Array(W*4):new Uint8Array(W*4),tex=new THREE.DataTexture(data,W,1,THREE.RGBAFormat,flt?THREE.FloatType:THREE.UnsignedByteType);
 tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;P.forEach((p,i)=>{p.id=i;const L=p.h&&p.h.userData&&p.h.userData.line;p.hi=L&&L.kv===400&&!L.planned?1:0});
 const by={},mesh={};P.forEach(p=>(by[p.style]=by[p.style]||[]).push(p));
 for(const st in by){const list=by[st];let nv=0,ni=0;for(const p of list){nv+=p.g.attributes.position.count;ni+=p.g.index.count}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),ctr=new Float32Array(nv*3),aI=new Float32Array(nv*4),arm=new Float32Array(nv*3),idx=new Uint32Array(ni);let v=0,q=0;
  for(const p of list){const g=p.g,c=g.attributes.position.count;pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);uv.set(g.attributes.uv.array,v*2);ctr.set(g.attributes.ctr.array,v*3);if(g.attributes.arm)arm.set(g.attributes.arm.array,v*3);
   for(let i=0;i<c;i++){const j=(v+i)*4;aI[j]=p.id;aI[j+1]=p.r;aI[j+2]=p.minPx;aI[j+3]=p.len/1.6}
   const ix=g.index.array;for(let i=0;i<ix.length;i++)idx[q+i]=ix[i]+v;v+=c;q+=ix.length;g.dispose();p.g=null}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  geo.setAttribute('ctr',new THREE.BufferAttribute(ctr,3));geo.setAttribute('aI',new THREE.BufferAttribute(aI,4));geo.setAttribute('arm',new THREE.BufferAttribute(arm,3));geo.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.ShaderMaterial({uniforms:{uPix:U_PIX,uAmb:U_AMB,uT:{value:tex},uW:{value:W},uDash:{value:STYLE[st].dash},uGlow:{value:new THREE.Color(STYLE[st].g)}},
   vertexShader:`attribute vec3 ctr,arm;attribute vec4 aI;uniform float uPix;varying vec2 vUv;varying vec3 vN;varying float vId,vRep;
    // the same thickness on screen at every zoom; close up, an overhead line parts into two cables, one on each side of the pylons' arms
    void main(){float d=distance(cameraPosition,ctr);float r=max(aI.y,d*uPix*aI.z*.5);vec3 c=ctr+arm*(1.-smoothstep(16.,38.,d));vUv=uv;vN=normal;vId=aI.x;vRep=aI.w;gl_Position=projectionMatrix*viewMatrix*vec4(c+normal*r,1.);}`,
   fragmentShader:`uniform sampler2D uT;uniform float uW,uDash,uAmb;uniform vec3 uGlow;varying vec2 vUv;varying vec3 vN;varying float vId,vRep;
    void main(){float id=floor(vId+.5);vec4 A=texture2D(uT,vec2((id*2.+.5)/uW,.5)),B=texture2D(uT,vec2((id*2.+1.5)/uW,.5));if(B.g<.5)discard;
     float x=vUv.x*vRep;if(uDash>0.&&fract(x*3.)>.62){gl_FragColor=vec4(vec3(.2,.13,.08)*(.35+.65*uAmb),1.);return;}float s=fract(x*.5-B.r);float p=step(.78,s)*A.a;float l=.62+.38*max(dot(normalize(vN),normalize(vec3(-.4,.85,.5))),0.);float nt=1.-uAmb;
     float hi=B.b;gl_FragColor=vec4(A.rgb*l*uAmb*(.85+.15*p)*(1.+.12*hi)+p*uGlow*(.55+nt)+uGlow*nt*.16+pow(max(vN.y,0.),8.)*.18*A.rgb*uAmb+hi*vec3(1.,.93,.75)*(.06+.12*nt),1.);}`});
  const me=new THREE.Mesh(geo,m);me.frustumCulled=false;scene.add(me);mesh[st]=me}
 LB={P,data,tex,flt,mesh};syncLines()}
// LHL.f, when set (by the guided tour), recolours lines: lit ones glow, the rest dim
const LHL={f:null,a:1,still:false};   // still: no dots along the lines (the 50 Hz step shows a shared pulse instead)
function syncLines(){if(!LB)return;const d=LB.data,k=LB.flt?1:255,H=LHL.f,e=LHL.a;
 for(const p of LB.P){const j=p.id*8;p.off-=Math.floor(p.off);const C=H?H(p):p.col,o=p.col;if(H&&e<1){d[j]=(o.r+(C.r-o.r)*e)*k;d[j+1]=(o.g+(C.g-o.g)*e)*k;d[j+2]=(o.b+(C.b-o.b)*e)*k}else{d[j]=C.r*k;d[j+1]=C.g*k;d[j+2]=C.b*k}d[j+3]=LHL.still?0:p.flow*k;d[j+4]=p.off*k;d[j+5]=p.vis?k:0;d[j+6]=p.hi*k}
 LB.tex.needsUpdate=true}

// shadows are redrawn by the clock, not by counting frames, or a 120 Hz phone would do the work twice as often as a 60 Hz one:
// at most 30 times a second while clouds drift, otherwise 6. A slow phone still skips frames in between (1 in 2, or 9 in 10), so it never does more than before
let shadowAt=0,shadowGap=0;function shadowDue(){const n=performance.now(),cloud=WX.mesh&&WX.mesh.visible;if(++shadowGap<(cloud?2:10)||n-shadowAt<(cloud?1000/30:1000/6)-4)return false;shadowAt=n;shadowGap=0;return true}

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
