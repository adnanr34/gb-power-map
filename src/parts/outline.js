/* ---------- outline: a thin gold line with a faint dark edge round whatever is selected (item 116) ----------
 After the finished frame is on the screen, in any art style, the selected thing's own shapes are drawn again, flat, into a small picture (the mask).
 Two short passes turn that into "how far is this point from the shape?", and the last one draws a line a set distance out. The line stands just clear
 of the shape, so narrow gaps between buildings close up and nothing on the model is tinted. Only the part of the screen that the shape covers is worked on.
 The shapes are the ones already on the graphics chip: only a short list of which triangles to use is new.
   olShapes   what to draw for the selection; asked again whenever olKey changes (a detailed model arriving, a layer switched off)
   outline    one frame */
const OL={sel:null,key:'',scene:new THREE.Scene(),mask:null,h:null,d:null,quad:null,mats:null,live:null,hull:null,dot:null,box:null,cam:new Float32Array(32),drawn:0,warm:0,n:0,on:true};
const OL_GAP=1.3,OL_GOLD=2,OL_EDGE=1.2,OL_PAD=7;   // pixels: clear of the shape, the gold line, its dark edge, and all of them with some to spare
// where each site's main buildings sit in the joined-up meshes: [mesh, first point, points]. Noted by mergeByType (perf.js)
const OLR=new Map();
const OL_LOW=new Set(['lawn','landside','road','line','tree','tree2','trunk','gravel','tarmac','water','pond','pondE','shore','deep'].map(k=>SM[k]).concat(Object.values(SRING)));
// main buildings only: trees, roads, pipes, fences and yard equipment would make the line ragged. Sizes are fractions of a station's scale
// Anything that starts well above the ground belongs to a building or a chimney, however small
const olMain=(w,h,d,top)=>top>.06&&(top-h>.12&&Math.min(w,d)>=.02||Math.min(w,d)>=.05&&Math.max(w,d)>=.14&&h>=.065||h>=.25&&Math.min(w,d)>=.02);
function olNote(s,o,mm,at,n){if(OL_LOW.has(o.material)||o.name==='gantry'||s.t==='bat')return;
 if(s.x0!==undefined||s.t==='nuc'){const b=_olB.setFromObject(o),k=s.sc;if(!olMain((b.max.x-b.min.x)/k,(b.max.y-b.min.y)/k,(b.max.z-b.min.z)/k,(b.max.y-s.group.position.y)/k))return}
 const L=OLR.get(s)||OLR.set(s,[]).get(s),e=L[L.length-1];if(e&&e[0]===mm&&e[1]+e[2]===at)e[2]+=n;else L.push([mm,at,n])}
const _olB=new THREE.Box3(),_olV=new THREE.Vector3(),_olM=new THREE.Matrix4();

/* the shapes */
function olMats(){const px=U_PIX,V=(d,u={},side=THREE.DoubleSide)=>new THREE.ShaderMaterial({uniforms:{uPix:px,...u},defines:d,side,depthTest:false,depthWrite:false,vertexShader:`uniform float uPix;
#ifdef LINE
attribute vec3 ctr,arm;attribute vec4 aI;uniform float uEdge,uSlim;
// the same sums as the lines themselves (buildLineBatches in perf.js), so the outline follows what is really drawn
void main(){float d=distance(cameraPosition,ctr);float px=uEdge>0.?mix(max(aI.z*1.5,3.)*mix(1.8,1.25,smoothstep(45.,125.,d)),aI.z,uSlim):aI.z;float r=max(aI.y,d*uPix*px*.5);vec3 c=ctr+arm*(1.-smoothstep(16.,38.,d));if(uEdge>1.)c.y=mix(max(c.y,.09)+r,c.y,uSlim);gl_Position=projectionMatrix*viewMatrix*vec4(c+normal*r,1.);}
#else
#ifdef BONE
attribute vec3 end;attribute float side;uniform vec2 uRes;
#endif
void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;
gl_Position=projectionMatrix*viewMatrix*p;
#ifdef BONE
// a line from one end (position) to the other, a pixel and a half wide whatever the distance: 'side' says which way this corner goes
vec4 q=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(end,1.);vec2 k=(q.xy/q.w-gl_Position.xy/gl_Position.w)*uRes;k/=max(length(k),1e-6);gl_Position.xy+=vec2(-k.y,k.x)*side*1.6/uRes*gl_Position.w;
#endif
}
#endif`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
 const post=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f});
 // across: how many pixels to the nearest covered one in this row (whole pixels, plus how much of it is uncovered). Then the same down the column
 const across=post({t:{value:null},s:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 s;void main(){vec2 u=gl_FragCoord.xy*s;float m=8.;for(int i=-7;i<=7;i++){float c=texture2D(t,u+vec2(float(i)*s.x,0.)).r;if(c>.02)m=min(m,abs(float(i))+1.-c);}gl_FragColor=vec4(m/8.);}`);
 const down=post({t:{value:null},s:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 s;void main(){vec2 u=gl_FragCoord.xy*s;float m=8.;for(int j=-7;j<=7;j++){float v=texture2D(t,u+vec2(0.,float(j)*s.y)).r*8.;if(v<7.9){float i=floor(v+.02);m=min(m,length(vec2(i,float(j)))+max(v-i,0.));}}gl_FragColor=vec4(m/8.);}`);
 const draw=post({t:{value:null},s:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 s;void main(){float d=texture2D(t,gl_FragCoord.xy*s).r*8.;if(d<.2||d>${(OL_GAP+OL_GOLD+OL_EDGE+.6).toFixed(1)})discard;
  float a=smoothstep(${(OL_GAP-.35).toFixed(2)},${(OL_GAP+.35).toFixed(2)},d),b=1.-smoothstep(${(OL_GAP+OL_GOLD-.35).toFixed(2)},${(OL_GAP+OL_GOLD+.35).toFixed(2)},d),gold=a*b;
  float dark=(1.-smoothstep(${(OL_GAP+OL_GOLD+OL_EDGE-.6).toFixed(2)},${(OL_GAP+OL_GOLD+OL_EDGE+.5).toFixed(2)},d))*mix(.3*smoothstep(.2,1.,d),.62,a);
  float al=gold+dark*(1.-gold);gl_FragColor=vec4(mix(vec3(.13,.1,.03),vec3(1.,.812,.227),gold/max(al,.001)),al);}`);
 draw.transparent=true;
 return{flat:V({}),bone:V({BONE:1},{uRes:{value:new THREE.Vector2()}}),line:{oh:V({LINE:1},{uSlim:U_SLIM,uEdge:{value:0}}),ug:V({LINE:1},{uSlim:U_SLIM,uEdge:{value:STYLE.ug.edge||0}}),ss:V({LINE:1},{uSlim:U_SLIM,uEdge:{value:STYLE.ss.edge||0}})},across,down,draw}}
// a second geometry over the same points, with its own list of triangles
function olGeo(g,index){const q=new THREE.BufferGeometry();q.setAttribute('position',g.attributes.position);if(index)q.setIndex(index);return q}
function olAdd(g,mat,n){const m=n?new THREE.InstancedMesh(g,mat,n):new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;OL.scene.add(m);return m}
// let go of the last selection. The points belong to the map's own meshes, so take them out first: disposing would delete them from the graphics chip
function olClear(){for(const m of OL.scene.children.slice()){OL.scene.remove(m);const g=m.geometry;if(!g.own){for(const k of Object.keys(g.attributes))g.deleteAttribute(k);if(m.keepIndex)g.setIndex(null)}g.dispose();if(m.isInstancedMesh)m.dispose()}OL.live=OL.hull=OL.dot=null}
// triangles of a big mesh whose points pass a test, looking only through the north-to-south strips they can be in (bandsBuild in smooth.js)
function olPick(m,z0,z1,test,out){const X=m.geometry.index;if(!X)return;const I=X.array,b=SMOOTH.bands.find(b=>b.m===m&&b.g===m.geometry);
 const scan=(i,e)=>{for(;i<e;i+=3)if(test(I[i],I[i+1],I[i+2]))out.push(I[i],I[i+1],I[i+2])};
 if(!b)scan(0,I.length);else for(let k=0;k<BAND_N;k++)if(b.hi[k]>=z0&&b.lo[k]<=z1)scan(b.C[k]*3,b.C[k+1]*3)}
// a model from a file is one mesh for each paint, so split its triangles into separate solids and keep the ones with some body:
// scaffolding, cranes, railings and yard equipment are long and thin or tiny, and would make the line ragged
function olSolid(P,ix){if(!ix.length)return ix;/* corners in the same place, found by one number made from all three positions: much quicker than text */const O=[P.getX(ix[0]),P.getY(ix[0]),P.getZ(ix[0])],q=(v,j)=>Math.round((v-O[j])*2e3)+65536,id=new Map(),up=[],at=i=>{const k=(q(P.getX(i),0)*131072+q(P.getY(i),1))*131072+q(P.getZ(i),2);let n=id.get(k);if(n===undefined){n=up.length;up.push(n);id.set(k,n)}return n},top=n=>{while(up[n]!==n)n=up[n]=up[up[n]];return n};
 const own=new Map(),V=ix.map(i=>{let n=own.get(i);if(n===undefined)own.set(i,n=at(i));return n});for(let i=0;i<V.length;i+=3){const a=top(V[i]);up[top(V[i+1])]=a;up[top(V[i+2])]=a}
 const C=new Map();for(let i=0;i<ix.length;i++){const k=top(V[i]);let c=C.get(k);if(!c)C.set(k,c=[1e9,1e9,1e9,-1e9,-1e9,-1e9,0]);const p=[P.getX(ix[i]),P.getY(ix[i]),P.getZ(ix[i])];for(let j=0;j<3;j++){c[j]=Math.min(c[j],p[j]);c[j+3]=Math.max(c[j+3],p[j])}}
 // how much it holds, from its middle, and how thick that makes it along its length
 for(let i=0;i<ix.length;i+=3){const c=C.get(top(V[i])),m=[0,1,2].map(j=>(c[j]+c[j+3])/2),[a,b,d]=[0,1,2].map(q=>[P.getX(ix[i+q])-m[0],P.getY(ix[i+q])-m[1],P.getZ(ix[i+q])-m[2]]);c[6]+=(a[0]*(b[1]*d[2]-b[2]*d[1])-a[1]*(b[0]*d[2]-b[2]*d[0])+a[2]*(b[0]*d[1]-b[1]*d[0]))/6}
 for(const c of C.values()){const v=Math.abs(c[6]),L=Math.hypot(c[3]-c[0],c[4]-c[1],c[5]-c[2]);c.ok=v>.0009&&v/L>.0016}
 return ix.filter((_,i)=>C.get(top(V[i-i%3])).ok)}
const olTris=(m,ix)=>{if(ix.length){m.updateWorldMatrix(true,false);const o=olAdd(olGeo(m.geometry,new THREE.BufferAttribute(new Uint32Array(ix),1)),OL.mats.flat);o.matrix.copy(m.matrixWorld)}};
// a patch of ground: corners laid on the land
function olPatch(P,y){const p=[0,0,0],ix=[],c=P.reduce((a,b)=>[a[0]+b[0]/P.length,a[1]+b[1]/P.length],[0,0]);p[0]=c[0];p[2]=c[1];p[1]=y??Math.max(0,groundY(...c));P.forEach(([x,z],i)=>{p.push(x,Math.max(0,groundY(x,z))+.03,z);ix.push(0,i+1,(i+1)%P.length+1)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.own=true;return olAdd(g,OL.mats.flat)}
const olRing=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,z+Math.sin(i/n*6.2832)*r]);
// the smallest fence round a set of points
function olHull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=L=>{const h=[];for(const p of L){while(h.length>1){const a=h[h.length-2],b=h[h.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;h.pop()}h.push(p)}h.pop();return h};return half(P).concat(half(P.reverse()))}
// thin lines between pairs of points
function olBones(B){const p=[],e=[],s=[],ix=[];B.forEach(([a,b],i)=>{for(const[u,v]of[[a,b],[b,a]])for(const q of[-1,1]){p.push(...u);e.push(...v);s.push(q)}ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});const g=new THREE.BufferGeometry();g.own=true;for(const[k,a,n]of[['position',p,3],['end',e,3],['side',s,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(ix);return g}
// some of the copies in a crowd
function olCrowd(im,list,mat='flat'){if(!list.length)return;const m=olAdd(olGeo(im.geometry,im.geometry.index),OL.mats[mat],list.length);m.keepIndex=true;list.forEach((k,i)=>{for(let j=0;j<16;j++)m.instanceMatrix.array[i*16+j]=im.instanceMatrix.array[k*16+j]});m.matrix.copy(im.matrixWorld);return m}
function olSite(s){const z0=s.z-s.foot-1,z1=s.z+s.foot+1,p=sitePlaces.find(p=>p.s===s),done=s.hero&&s.hero.state==='detailed';
 if(!done){const by=new Map();for(const[m,a,n]of OLR.get(s)||[])(by.get(m)||by.set(m,[]).get(m)).push([a,a+n]);
  for(const[m,R]of by){const ix=[];olPick(m,z0,z1,i=>R.some(([a,b])=>i>=a&&i<b),ix);olTris(m,ix)}}
 else{
  // drawn by script: its shapes were sorted into buildings and clutter as they were joined (bake in sitekit.js)
  if(p)for(const g of p.groups)if(g.visible)g.traverse(m=>{const R=m.isMesh&&m.visible&&m.geometry.userData.main;if(!R)return;const X=m.geometry.index.array,ix=[];for(let i=0;i<R.length;i+=2)for(let j=R[i];j<R[i+1];j++)ix.push(X[j]);olTris(m,ix)});
  // from the model file: one mesh for each paint. Leave out what lies flat
  const y=s.group.position.y+.031+.05*s.sc;
  for(const m of TG[s.t].children)if(m.userData.of===s.name&&m.visible&&!m.material.transparent&&!OL_LOW.has(m.material)&&m.geometry.index){const Y=m.geometry.attributes.position,ix=[];olPick(m,-1e9,1e9,(a,b,c)=>Math.max(Y.getY(a),Y.getY(b),Y.getY(c))>y,ix);olTris(m,olSolid(Y,ix))}}
 if(s.t==='sol')olPatch(olHull(s.rows.flatMap(([u,v])=>[-.34,.34].flatMap(a=>[-.12,.12].map(b=>[s.x+u+a*SIZE.sol,s.z+v+b*SIZE.sol])))));
 if(s.t==='bat')for(const m of BATS.meshes)if(m.userData.of&&['cont','tx','build','roof'].includes(m.userData.of.k))olCrowd(m,m.userData.of.S.flatMap((x,i)=>x.s===s?[i]:[]));
 if(turb[s.t]){const T=turbMesh[s.t],mine=T.L.filter(t=>t.site===s),L=[];
  for(const k of['s','d'])if(T[k]){for(const im of[...T[k].meshes,T[k].rotor])L.push([im,k,olCrowd(im,mine.map(()=>0))]);
   // a far or edge-on blade is thinner than a pixel and would come and go as it turns, so a line runs down the middle of each blade and mast
   const tip=(T[k].rotor.geometry.boundingBox||(T[k].rotor.geometry.computeBoundingBox(),T[k].rotor.geometry.boundingBox)).max.y*.97,z=T[k].hub.z;
   for(const[im,B]of[[T[k].rotor,[0,1,2].map(i=>[[0,0,0],[-Math.sin(i*2.0944)*tip,Math.cos(i*2.0944)*tip,0]])],[T[k].meshes[0],[[[0,0,0],[0,T[k].hub.y,0]]]]])if(mine.length)L.push([im,k,olAdd(olBones(B),OL.mats.bone,mine.length)])}
  OL.live={T,s,L,n:mine.length};if(mine.length){OL.hull=olPatch(olHull(mine.flatMap(t=>olRing(t.x,t.z,.42*SIZE.turb,8))));OL.hull.visible=false}}
 if(s.t==='ic')olLines(s.parts||[])}
function olLines(parts){for(const p of parts){const m=LB.mesh[p.style];if(!m||!p.vis)continue;const g=new THREE.BufferGeometry();for(const k of['position','normal','ctr','aI','arm'])g.setAttribute(k,m.geometry.attributes[k]);g.setIndex(m.geometry.index);g.setDrawRange(p.i0,p.i1);const o=olAdd(g,OL.mats.line[p.style]);o.keepIndex=true}}
function olTown(c){const R=c.r||c.foot||.7;olPatch(olRing(c.x,c.z,R),c.y);if(!c.r)return;
 // its houses, towers and landmarks stand up out of the circle
 for(const im of[...HOUSES.slice(0,2),TOWERS[0]]){if(!im)continue;const A=im.instanceMatrix.array,L=[];for(let i=0;i<im.count;i++)if(A[i*16]||A[i*16+2])if(Math.hypot(A[i*16+12]-c.x,A[i*16+14]-c.z)<R)L.push(i);olCrowd(im,L)}
 const p=PLAZAS.find(p=>Math.hypot(p.x-c.x,p.z-c.z)<.01);if(p)for(const m of lmMesh)if(!m.isInstancedMesh&&m.visible&&!['tree','tree2','trunk'].some(k=>m.material===LMM[k])){const P=m.geometry.attributes.position,ix=[];
  const at=i=>Math.hypot(P.getX(i)-p.x,P.getZ(i)-p.z)<p.R;olPick(m,p.z-p.R,p.z+p.R,(a,b,e)=>at(a)&&Math.max(P.getY(a),P.getY(b),P.getY(e))>p.y+.08,ix);olTris(m,ix)}}
function olNode(n){_olM.compose(new THREE.Vector3(n.x,subY(n),n.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,subRot(n),0)),new THREE.Vector3(1,1,1).multiplyScalar(SIZE.sub));
 for(const[k,g]of OL.sub||(OL.sub=subGeos()))if(['slab','dark','steel','hut','roof'].includes(k)){const m=olAdd(olGeo(g,g.index),OL.mats.flat);m.keepIndex=true;m.matrix.copy(_olM)}}
const olKind=s=>s.group?'site':s.a&&s.b?'line':s.kv!==undefined||nodeList.includes(s)?'node':'town';
// whatever this says, the shapes are asked for again when it changes
function olKey(s){const k=olKind(s);if(k==='site')return[s.hero&&s.hero.state,(sitePlaces.find(p=>p.s===s)||{groups:[]}).groups.map(g=>g.children.reduce((a,c)=>a*2+c.visible,+g.visible)),s.t==='bat'&&BATS.meshes[0]&&BATS.meshes[0].id,!!(turbMesh[s.t]&&turbMesh[s.t].d),(s.parts||[]).map(p=>+p.vis)].join();
 return k==='line'?s.parts.map(p=>+p.vis).join():k==='town'?lmMesh.length+','+Object.values(LMC).map(C=>!!C.plain&&C.meshes[0].visible):k}
function olShapes(s){olClear();const k=olKind(s);if(k==='site')olSite(s);else if(k==='line')olLines(s.parts);else if(k==='node')olNode(s);else olTown(s);
 // from far off a small thing is a speck, so it gets a circle that the outline grows out of
 if(k!=='line'){const g=new THREE.CircleGeometry(1,32);g.own=true;OL.dot=olAdd(g,OL.mats.flat)}}

/* one frame */
const olAt=s=>_olV.set(s.x,(s.group?s.group.position.y:s.y??groundY(s.x,s.z))+.14,s.z);
// each turbine's tower and blades, exactly as they stand this frame; from far off, one line round the whole farm instead of one round every mast
function olTurbines(u){const{T,s,L}=OL.live,ix={s:0,d:0},at={s:[],d:[]};let near=!OL.hull||!OL.hull.visible,h=0;
 for(const t of T.L){const k=t.near&&T.d?'d':'s';if(t.site===s){at[k].push(ix[k]);h=Math.max(h,t.k*1.9)}ix[k]++}
 const px=h/u;if(OL.hull)OL.hull.visible=near?px<105:px<120;
 for(const[im,k,m]of L){if(!m)continue;const A=im.instanceMatrix.array,B=m.instanceMatrix.array;m.count=at[k].length;m.visible=m.count>0;at[k].forEach((q,i)=>{for(let j=0;j<16;j++)B[i*16+j]=A[q*16+j]});m.instanceMatrix.needsUpdate=true}}
// the part of the screen it covers, in pixels from the bottom left
function olBox(s){const W=innerWidth,H=innerHeight;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,behind=false;const add=(x,y,z)=>{_olV.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);if(_olV.z>-camera.near){behind=true;return}_olV.applyMatrix4(camera.projectionMatrix);const a=(_olV.x+1)/2*W,b=(_olV.y+1)/2*H;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)};
 const k=olKind(s);if(s.x!==undefined&&k!=='line'){const y=olAt(s).y,r=Math.max(s.r||0,s.foot||.6)+.35,top=Math.max(y+.5,s.group?s.top+.35:s.top||0);for(const a of[-r,r])for(const b of[-r,r])for(const c of[y-.4,top])add(s.x+a,c,s.z+b)}
 for(const p of k==='line'||s.t==='ic'?s.parts||[]:[])if(p.vis)for(const[x,z]of p.xz){const g=Math.max(0,groundY(x,z));add(x,g-.2,z);if(p.style==='oh')add(x,g+1.6,z)}
 if(behind){x0=y0=0;x1=W;y1=H}const m=OL_PAD+(k==='line'||OL.dot?14:4);x0=Math.max(0,Math.floor(x0-m));y0=Math.max(0,Math.floor(y0-m));x1=Math.min(W,Math.ceil(x1+m));y1=Math.min(H,Math.ceil(y1+m));return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null}
function olTargets(){const W=innerWidth,H=innerHeight,o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,format:renderer.capabilities.isWebGL2?THREE.RedFormat:THREE.RGBAFormat};
 if(!OL.mask){OL.mask=new THREE.WebGLRenderTarget(W*2,H*2,o);OL.h=new THREE.WebGLRenderTarget(W,H,{...o,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});OL.d=new THREE.WebGLRenderTarget(W,H,o);for(const t of[OL.mask,OL.h,OL.d])t.scissorTest=true}
 else if(OL.d.width!==W||OL.d.height!==H){OL.mask.setSize(W*2,H*2);OL.h.setSize(W,H);OL.d.setSize(W,H);OL.key=''}
 OL.mats.bone.uniforms.uRes.value.set(W,H)}
function olPass(mat,from,to,w,h){mat.uniforms.t.value=from;mat.uniforms.s.value.set(1/w,1/h);OL.quad.children[0].material=mat;renderer.setRenderTarget(to);renderer.render(OL.quad,postCam)}
function olStart(){if(OL.mats)return;OL.mats=olMats();OL.quad=new THREE.Scene();OL.quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),OL.mats.draw))}
function olDraw(box,fresh){const R=renderer,ac=R.autoClear,[x,y,w,h]=box,W=OL.d.width,H=OL.d.height,p=8;
 // the passes read up to seven pixels past the edge of the box, so clear that much more than they draw
 if(fresh){OL.mask.scissor.set((x-p)*2,(y-p)*2,(w+p*2)*2,(h+p*2)*2);R.setRenderTarget(OL.mask);R.autoClear=true;R.render(OL.scene,camera);R.autoClear=false;
  OL.h.scissor.set(x,Math.max(0,y-p),w,h+p*2);olPass(OL.mats.across,OL.mask.texture,OL.h,W,H);OL.d.scissor.set(x,y,w,h);olPass(OL.mats.down,OL.h.texture,OL.d,W,H)}
 R.autoClear=false;const c=R.getDrawingBufferSize(_olS);R.setScissor(x,y,w,h);R.setScissorTest(true);olPass(OL.mats.draw,OL.d.texture,null,c.x,c.y);R.setScissorTest(false);R.autoClear=ac}
const _olS=new THREE.Vector2();
// make the drawing recipes soon after the map opens, one a frame and out of sight, so that the first tap doesn't wait for them
function olWarm(){if(OL.warm<0||++OL.n<90||OL.n%3)return;olStart();olTargets();const M=OL.mats,L=[[M.flat],[M.flat,1],[M.bone,1],[M.line.oh],[M.across],[M.down],[M.draw]],q=L[OL.warm++];if(!q){OL.warm=-1;return}
 const s=new THREE.Scene(),g=new THREE.BufferGeometry();g.own=true;for(const[k,n]of[['position',3],['normal',3],['ctr',3],['arm',3],['end',3],['side',1],['aI',4]])g.setAttribute(k,new THREE.Float32BufferAttribute(new Float32Array(3*n),n));
 const m=q[1]?new THREE.InstancedMesh(g,q[0],1):new THREE.Mesh(g,q[0]);m.frustumCulled=false;s.add(m);if(q[0].uniforms.t)q[0].uniforms.t.value=OL.d.texture;OL.mask.scissor.set(0,0,1,1);renderer.setRenderTarget(OL.mask);renderer.render(s,camera);renderer.setRenderTarget(null);g.dispose();if(m.dispose)m.dispose()}
function outline(){if(NOGL||!OL.on)return;const s=selected;if(!s){if(OL.sel){olClear();OL.sel=null;OL.key=''}olWarm();return}
 if(s.group&&!state.f[s.t])return;
 olStart();olTargets();const key=olKey(s);let fresh=false;if(s!==OL.sel||key!==OL.key){OL.sel=s;OL.key=key;olShapes(s);fresh=true}
 const E=camera.matrixWorld.elements,F=camera.projectionMatrix.elements,C=OL.cam;for(let i=0;i<16;i++){const a=Math.fround(E[i]),b=Math.fround(F[i]);if(C[i]!==a||C[16+i]!==b){C[i]=a;C[16+i]=b;fresh=true}}
 if(OL.slim!==U_SLIM.value){OL.slim=U_SLIM.value;fresh=true}if(OL.live&&state.flow)fresh=true;
 if(fresh){if(OL.dot||OL.live){const u=olAt(s).distanceTo(camera.position)*U_PIX.value;if(OL.live)olTurbines(u);
   const r=10*(1-smooth01(((s.r||s.foot||.6)/u-9)/16));OL.dot.visible=r>.5;OL.dot.matrix.compose(olAt(s),camera.quaternion,new THREE.Vector3(r*u,r*u,1))}
  OL.box=olBox(s)}
 if(OL.box){olDraw(OL.box,fresh);OL.drawn++}}
const smooth01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
