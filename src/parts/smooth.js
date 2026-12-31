/* ---------- smooth: saved shadows, nothing drawn off screen, and a picture that softens a little only while a slow phone is moving ---------- */
const SMOOTH={on:true,scale:1,keep:1,target:rtA,bands:[],base:null,sun:'',hash:NaN,tick:0,t:0,joined:0,crowds:new Map()};
// Shadows of things that stand still are drawn once and kept. Each time, the kept copy is put back and only what moves (clouds, blades, cars) is drawn on top.
// Anything that changes is spotted by its numbers below and counts as moving until it has been still for about two seconds;
// things join the kept copy together, at most every two seconds, so that stations arriving one by one don't each cause a full redraw.
const SH_STILL=1800,shLayer=n=>{const l=new THREE.Layers();l.mask=n;return{layers:l}},SH_MOVING=shLayer(2),SH_KEPT=shLayer(4),SH_ALL=shLayer(6);
function shadeSort(){const n=performance.now(),join=n-SMOOTH.joined>=SH_STILL;SMOOTH.tick++;if(join)SMOOTH.joined=n;let h=0;
 const walk=o=>{if(!o.visible)return;
  if(o.castShadow&&o.geometry){const g=o.geometry,e=o.matrixWorld.elements,p=g.attributes.position,im=o.instanceMatrix,d=g.drawRange;
   let s=g.id*31+(p?p.version:0);s=s*31%1e9+(g.index?g.index.version:0);s=s*31%1e9+d.start+Math.min(d.count,1e8);s=s*31%1e9+(im?im.version*7+o.count:0);
   for(const k of[0,2,5,6,8,9,10,12,13,14])s=s*31%1e9+e[k];
   if(o.shSig!==s){o.shAt=n;o.shKept=false}else if(join&&n-o.shAt>=SH_STILL)o.shKept=true;o.shSig=s;
   if(o.isInstancedMesh)crowdAdd(o);
   if(!o.shKept){o.layers.enable(1);o.layers.disable(2)}else{o.layers.enable(2);o.layers.disable(1);h=(h*31+o.id*17+s)%1e9}}
  for(const c of o.children)walk(c)};walk(scene);return h}
// a phone may take the graphics away while the page sits in the background; three.js then starts again with a new shadow maker
function shadeSetup(){if(!NOGL)canvas.addEventListener('webglcontextrestored',()=>{SMOOTH.base=null;SMOOTH.sun='';shadeWrap();renderer.shadowMap.needsUpdate=true;OL.key='';if(!LITE.on){renderer.setAnimationLoop(null);SMOOTH.resume()}});shadeWrap()}
// The graphics can be gone a moment before the page is told. A frame drawn then can stop on an error, and the map would never move again, so leave it out
const glGone=()=>!NOGL&&renderer.getContext().isContextLost();
function shadeWrap(){const R=renderer,S=R.shadowMap;if(NOGL||!R.capabilities.isWebGL2)return;const full=S.render,clear=R.clear,gl=R.getContext(),fb=t=>R.properties.get(t).__webglFramebuffer;
 S.render=function(lights,sc,cam){const sh=sun.shadow;if(sc!==scene){full.call(S,lights,sc,cam);return}// the blur is drawn through here too
  if(!S.needsUpdate||!lights.length||!SMOOTH.on){if(S.needsUpdate)SMOOTH.sun='';full.call(S,lights,sc,cam);bandsPick();return}
  const at=[...sun.matrixWorld.elements.slice(12,15),...sun.target.matrixWorld.elements.slice(12,15),sh.mapSize.x].join(),h=shadeSort();
  // while the sun moves every shadow does
  if(at!==SMOOTH.sun){SMOOTH.sun=at;SMOOTH.hash=NaN;full.call(S,lights,sc,SH_ALL);bandsPick();return}
  const front=sh.map,fresh=h!==SMOOTH.hash;
  if(fresh){if(SMOOTH.base&&SMOOTH.base.width!==sh.mapSize.x){SMOOTH.base.dispose();SMOOTH.base=null}
   sh.map=SMOOTH.base;S.needsUpdate=true;full.call(S,lights,sc,SH_KEPT);SMOOTH.base=sh.map;sh.map=front;SMOOTH.hash=h}
  // in place of wiping the shadow picture, copy the kept one over it: only the part that falls on what's in view, unless the kept one is new
  R.clear=()=>{const n=sh.mapSize.x,st=R.state,[x0,y0,x1,y1]=fresh||!front?[0,0,n,n]:shadeArea(sh,n);SMOOTH.area=(x1-x0)*(y1-y0)/n/n;st.bindFramebuffer(gl.FRAMEBUFFER,fb(sh.map));gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(SMOOTH.base));gl.blitFramebuffer(x0,y0,x1,y1,x0,y0,x1,y1,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
   // three.js keeps its own note of what's bound and doesn't know that these two share, so put the reading side back by hand
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(sh.map));st.scissor(_shBox.set(x0,y0,x1-x0,y1-y0));st.setScissorTest(true)};
  try{S.needsUpdate=true;full.call(S,lights,sc,SH_MOVING)}finally{R.clear=clear;R.state.setScissorTest(false);R.setRenderTarget(R.getRenderTarget())}bandsPick()}}
const _shBox=new THREE.Vector4(),_shPt=new THREE.Vector3();
// the part of the shadow picture that falls on the ground in view, with some to spare for a moving map
function shadeArea(sh,n){let x0=1,y0=1,x1=0,y1=0;viewCorners();viewPoints(-2,5,(x,y,z)=>{_shPt.set(x,y,z).applyMatrix4(sh.matrix);x0=Math.min(x0,_shPt.x);x1=Math.max(x1,_shPt.x);y0=Math.min(y0,_shPt.y);y1=Math.max(y1,_shPt.y)});
 const m=.02+Math.max(x1-x0,y1-y0)*.08,f=v=>Math.round(clamp(v,0,1)*n);x0=f(x0-m);y0=f(y0-m);x1=f(x1+m);y1=f(y1+m);return x1>x0&&y1>y0?[x0,y0,x1,y1]:[0,0,1,1]}
// how often shadows are brought up to date: ten times a second, in which clouds drift less than one dot of the shadow picture; up to twenty in strong wind, or close to turning blades
function shadeTick(){const n=performance.now(),zoom=camera.position.distanceTo(controls.target),gap=zoom<30?48:clamp(80/(.15+1.5*WX.cur.wind),48,98);if(n-SMOOTH.t<gap)return;SMOOTH.t=n;renderer.shadowMap.needsUpdate=true}

// The land and the joined-up station models each cover the whole country. Their triangles are put in order from north to south once,
// so that close up only the strip in view is sent to the graphics chip.
const BAND_N=96,_fc=[...Array(8)].map(()=>new THREE.Vector3());
function bandsBuild(){if(!renderer.capabilities.isWebGL2)return;const more=[];scene.updateMatrixWorld(true);scene.traverse(o=>{const g=o.geometry,p=g&&g.attributes.position,x=g&&g.index;
  if(!o.isMesh||o.isInstancedMesh||!x||x.count<24e3||!p||p.isInterleavedBufferAttribute||p.itemSize!==3||!(p.array instanceof Float32Array)||g.drawRange.count!==Infinity||g.groups.length||Array.isArray(o.material))return;
  // see-through things must keep their drawing order, and only models standing in the map's own coordinates can be sliced this way
  if(o.material.transparent||!o.material.isMeshStandardMaterial||o.matrixWorld.elements.some((v,i)=>Math.abs(v-(i%5?0:1))>1e-6))return;
  const P=p.array,I=x.array,n=I.length/3|0,B=new Uint8Array(n),long=[],C=new Uint32Array(BAND_N+1),lo=new Float32Array(BAND_N).fill(1e9),hi=new Float32Array(BAND_N).fill(-1e9);let y0=1e9,y1=-1e9;
  for(let i=0;i<n;i++){const a=I[i*3]*3,b=I[i*3+1]*3,c=I[i*3+2]*3,za=P[a+2],zb=P[b+2],zc=P[c+2],far=Math.max(za,zb,zc)-Math.min(za,zb,zc)>3,k=clamp(((za+zb+zc)/3+80)/160*BAND_N|0,0,BAND_N-1);
   if(far){B[i]=255;long.push(I[i*3],I[i*3+1],I[i*3+2]);continue}B[i]=k;C[k+1]++;
   lo[k]=Math.min(lo[k],za,zb,zc);hi[k]=Math.max(hi[k],za,zb,zc);y0=Math.min(y0,P[a+1],P[b+1],P[c+1]);y1=Math.max(y1,P[a+1],P[b+1],P[c+1])}
  for(let k=0;k<BAND_N;k++)C[k+1]+=C[k];const at=C.slice(),O=new I.constructor(I.length);
  for(let i=0;i<n;i++){if(B[i]===255)continue;const q=at[B[i]]++*3;O[q]=I[i*3];O[q+1]=I[i*3+1];O[q+2]=I[i*3+2]}
  const kept=O.subarray(0,C[BAND_N]*3);g.setIndex(new THREE.BufferAttribute(long.length?kept.slice():kept,1));
  // long triangles, such as the sea floor running out to the horizon, belong to no strip: they're drawn whole, as a second piece
  let rest=null;if(long.length){const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(new Uint32Array(long),1));rest=new THREE.Mesh(q,o.material);rest.castShadow=o.castShadow;rest.receiveShadow=o.receiveShadow;rest.renderOrder=o.renderOrder;more.push([o,rest])}
  SMOOTH.bands.push({m:o,g,C,lo,hi,y0:y0-.5,y1:y1+.5,n:kept.length,rest})});
 for(const[o,rest]of more)o.parent.add(rest)}
// the north-to-south stretch of the view between two heights: the view is a box with straight edges, so its corners and where they cross the two heights are enough
function viewCorners(){for(let i=0;i<8;i++)_fc[i].set(i&1?1.02:-1.02,i&2?1.02:-1.02,i&4?1:-1).unproject(camera)}
function viewPoints(y0,y1,add){for(let i=0;i<8;i++){const p=_fc[i];if(p.y>=y0&&p.y<=y1)add(p.x,p.y,p.z);for(let k=1;k<8;k<<=1)if(!(i&k)){const q=_fc[i|k];for(const y of[y0,y1])if((p.y-y)*(q.y-y)<0){const f=(y-p.y)/(q.y-p.y);add(p.x+(q.x-p.x)*f,y,p.z+(q.z-p.z)*f)}}}}
function viewStrip(y0,y1){let a=1e9,b=-1e9;viewPoints(y0,y1,(x,y,z)=>{if(z<a)a=z;if(z>b)b=z});return[a,b]}
function bandsPick(){if(!SMOOTH.on||!SMOOTH.bands.length)return;viewCorners();
 for(const b of SMOOTH.bands){if(b.m.geometry!==b.g||!b.m.visible)continue;const[z0,z1]=viewStrip(b.y0,b.y1);let i=0,j=BAND_N;while(i<j&&!(b.hi[i]>=z0))i++;while(j>i&&!(b.lo[j-1]<=z1))j--;b.g.setDrawRange(b.C[i]*3,(b.C[j]-b.C[i])*3);b.cut=true}}
// Crowds of the same thing (pylons, turbines, battery containers) are drawn through a stand-in that holds only the ones in view. The real one still casts the shadows.
const _cs=new THREE.Sphere(),_cm=new THREE.Matrix4(),_cf=new THREE.Frustum(),_cw=new THREE.Matrix4();
function crowdAdd(o){if(SMOOTH.crowds.has(o))return;const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3*o.instanceMatrix.count;
 if(n<9e3||o.frustumCulled||o.material.transparent||o.isStandIn||Object.values(g.attributes).some(a=>a.isInstancedBufferAttribute)){SMOOTH.crowds.set(o,null);return}
 const s=new THREE.InstancedMesh(g,o.material,o.instanceMatrix.count);s.instanceMatrix.setUsage(THREE.DynamicDrawUsage);s.count=0;s.frustumCulled=false;s.isStandIn=true;s.visible=false;s.raycast=()=>{};s.receiveShadow=o.receiveShadow;s.renderOrder=o.renderOrder;SMOOTH.crowds.set(o,s);scene.add(s)}
function crowdsPick(){if(!SMOOTH.on)return;camera.updateMatrixWorld();_cf.setFromProjectionMatrix(_cm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const e=camera.matrixWorld.elements,view=e.join()+camera.aspect+camera.fov;
 for(const[o,s]of SMOOTH.crowds){if(!s)continue;let on=o.visible;for(let q=o.parent;on&&q;q=q.parent){if(q===scene)break;on=q.visible;if(!q.parent)on=false}if(!o.parent)on=false;s.visible=on;if(!on)continue;
  s.material=o.material;s.geometry=o.geometry;const key=view+'|'+o.instanceMatrix.version+'|'+o.count+'|'+(o.instanceColor?o.instanceColor.version:0)+o.geometry.id;
  if(s.key!==key){s.key=key;const b=o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere),F=o.instanceMatrix.array,T=s.instanceMatrix.array,c=o.instanceColor;let k=0;s.matrixAutoUpdate=false;s.matrix.copy(o.matrixWorld);
   if(c&&!s.instanceColor)s.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count*3),3);
   for(let i=0;i<o.count;i++){_cw.fromArray(F,i*16).premultiply(o.matrixWorld);_cs.copy(b).applyMatrix4(_cw);if(!_cf.intersectsSphere(_cs))continue;for(let j=0;j<16;j++)T[k*16+j]=F[i*16+j];if(c)for(let j=0;j<3;j++)s.instanceColor.array[k*3+j]=c.array[i*3+j];k++}
   s.count=k;s.instanceMatrix.needsUpdate=true;if(c)s.instanceColor.needsUpdate=true}
  o.layers.disable(0);o.standOut=true;if(!s.count)s.visible=false}
 for(const b of SMOOTH.bands)if(b.rest){b.rest.visible=b.m.visible;b.rest.material=b.m.material}}
function crowdsBack(){for(const[o,s]of SMOOTH.crowds)if(o.standOut){o.layers.enable(0);o.standOut=false}if(!SMOOTH.on)for(const s of SMOOTH.crowds.values())if(s)s.visible=false}
// put back straight after drawing, so that taps, shadows and everything else always see the whole model
function bandsWhole(){crowdsBack();for(const b of SMOOTH.bands)if(b.cut){b.g.setDrawRange(0,Infinity);b.cut=false}}
SMOOTH.saved=()=>{crowdsPick();bandsPick();let n=0;for(const[o,s]of SMOOTH.crowds)if(s&&o.standOut)n+=(o.count-s.count)*(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count);for(const b of SMOOTH.bands)if(b.cut)n+=b.n-b.g.drawRange.count;bandsWhole();return Math.round(n/3e3)};

// Only on Auto: when the map moves at under about 50 frames a second, draw it a little smaller and stretch it until it stops. Full sharpness comes back at rest.
// On a phone what costs the time is the number of dots drawn, so a slow one goes straight to about half of them rather than losing seconds on the way there.
const GLIDE={last:0,moved:0,n:0,sum:0,max:0,skip:0,probe:0,sharp:0,doubt:0,off:0,proven:0,hold:0,good:true,p:new THREE.Vector3(),q:new THREE.Quaternion()};
function glide(now=performance.now()){const G=GLIDE,iv=now-G.last;G.last=now;const d=camera.position.distanceTo(controls.target),moving=G.p.distanceTo(camera.position)>d*2e-4||G.q.angleTo(camera.quaternion)>2e-4;
 G.p.copy(camera.position);G.q.copy(camera.quaternion);const fresh=()=>{G.n=G.sum=G.max=0};
 if(!Q.auto||CEL.on){SMOOTH.scale=1;return}
 if(!moving){if(now-G.moved>220&&G.moved){// next time, start from what suited this phone. After three easy moves, try a little sharper
    if(!G.good)G.hold=3;else if(G.hold)G.hold--;
    if(SMOOTH.scale<1)SMOOTH.keep=G.good&&!G.hold?Math.min(1,SMOOTH.scale+.1):SMOOTH.scale;SMOOTH.scale=1;G.moved=G.probe=G.sharp=0;fresh();G.good=true;if(G.off)G.off--;if(G.proven)G.proven--}return}
 const set=s=>{SMOOTH.scale=s;G.skip=3};// the first frames after a change still belong to the old size
 if(!G.moved){SMOOTH.scale=SMOOTH.keep;G.skip=0}G.moved=now;if(G.off||iv>200)return;if(G.skip){G.skip--;return}G.sum+=iv;G.max=Math.max(G.max,iv);if(++G.n<(G.probe&&!G.sharp?20:10))return;
 // the longest frame is left out: a single hitch says nothing about the size of the picture
 const ms=(G.sum-G.max)/(G.n-1);fresh();if(ms>17.6)G.good=false;
 // at the softest: sharp for a moment, then soft again, to see whether softening is what helps. A phone's own speed drifts as it warms up, so sharp is compared with soft
 // on both sides of it, and softening is only given up (for ten moves) when it gained nothing twice running, as when battery saver holds the phone at 30 frames a second
 if(G.sharp){const gain=G.sharp/((G.probe+ms)/2);G.probe=G.sharp=0;if(gain>1.04){G.proven=10;G.doubt=0}else if(++G.doubt>1){G.doubt=0;G.off=10;SMOOTH.keep=SMOOTH.scale=1}return}
 if(G.probe){G.sharp=ms;set(.7);return}
 if(ms<=19.5)return;if(SMOOTH.scale<.75){if(!G.proven){G.probe=ms;set(1)}return}
 set(PHONE_()?.7:Math.round((SMOOTH.scale-.1)*10)/10)}
const PHONE_=()=>matchMedia('(pointer:coarse)').matches;
SMOOTH.resume=()=>renderer.setAnimationLoop(SMOOTH.loop);

// one frame of the map: the scene, then the tilt-shift blur (two passes) or a plain copy
function drawMap(){const soft=state.tilt&&!Q.noTilt&&!LP.on;if(!soft&&!renderer.capabilities.isWebGL2){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
 const s=SMOOTH.scale,W=Math.max(1,Math.floor(rtA.width*s)),H=Math.max(1,Math.floor(rtA.height*s)),u=tilt.uniforms;
 rtA.viewport.set(0,0,W,H);rtA.scissor.set(0,0,W,H);rtA.scissorTest=s<1;if(s<1){if(STEAM)STEAM.material.uniforms.uS.value*=s;nightMat.uniforms.uS.value*=s}
 crowdsPick();renderer.setRenderTarget(rtA);renderer.render(scene,camera);bandsWhole();
 u.t.value=rtA.texture;u.sc.value.set(W/rtA.width,H/rtA.height);u.fin.value=0;
 if(soft){u.amt.value=7;u.dir.value.set(1,0);renderer.setRenderTarget(rtB);renderer.render(postScene,postCam);u.t.value=rtB.texture;u.sc.value.set(1,1);u.dir.value.set(0,1);u.fin.value=1}else u.amt.value=0;
 renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
SMOOTH.frame=()=>CEL.on?celRender():drawMap();SMOOTH.used=shadeArea;SMOOTH.glide=glide;SMOOTH.pick=crowdsPick;SMOOTH.whole=bandsWhole;
