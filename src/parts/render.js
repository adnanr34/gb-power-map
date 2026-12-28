/* ---------- renderer: full resolution, soft shadows, glossy toy materials, tilt-shift pass ---------- */
const canvas=$('c');
// no WebGL (old device, or turned off): a stand-in renderer that draws nothing, so the data model still builds and the 2D map takes over
let NOGL=(()=>{try{const c=document.createElement('canvas');return!(c.getContext('webgl2')||c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return true}})();
const glStub=()=>({domElement:canvas,isStub:true,setPixelRatio(){},getPixelRatio:()=>1,setSize(){},render(){},setRenderTarget(){},setAnimationLoop(){},compile(){},dispose(){},
 shadowMap:{enabled:false,autoUpdate:false,needsUpdate:false,type:0},capabilities:{isWebGL2:false,getMaxAnisotropy:()=>1},extensions:{get:()=>null},getDrawingBufferSize:v=>v.set(innerWidth,innerHeight),
 info:{autoReset:true,reset(){},render:{calls:0,triangles:0,frame:0},memory:{geometries:0,textures:0},programs:[]}});
let renderer;if(NOGL)renderer=glStub();else // edges are smoothed in rtA below, so the page's own canvas needn't do it again (only very old browsers lack that)
try{renderer=new THREE.WebGLRenderer({canvas,antialias:!window.WebGL2RenderingContext})}catch(e){NOGL=true;renderer=glStub()}
const DPR=Math.min(devicePixelRatio,2);renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(34,1,.5,700);
const controls=new THREE.MapControls(camera,canvas);
Object.assign(controls,{enableDamping:true,dampingFactor:.1,screenSpacePanning:false,maxPolarAngle:1.36,minDistance:6,maxDistance:210,zoomSpeed:1.1});
const hemi=new THREE.HemisphereLight(0xe9f6ff,0x6f8a4a,.38);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1d6,.95);sun.position.set(-45,85,50);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<700?2048:4096,innerWidth<700?2048:4096);sun.shadow.radius=3;
Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,near:10,far:330});sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
scene.fog=new THREE.Fog(0xcfe3ea,120,400);
// soft studio environment so plastic surfaces pick up gentle highlights
if(!NOGL){const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,12),c=[],col=new THREE.Color();
 for(let i=0;i<g.attributes.position.count;i++){const y=g.attributes.position.getY(i)/10;col.setHex(y>.2?0xdff3ff:y>-.1?0xfff4dc:0x9fb37a).multiplyScalar(y>.6?1.25:1);c.push(col.r,col.g,col.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.BackSide,vertexColors:true})));
 scene.environment=pm.fromScene(es,.02).texture;pm.dispose()}
// tilt-shift: separable blur that grows towards the top and bottom edges, then a soft vignette and colour lift
const rtA=new THREE.WebGLMultisampleRenderTarget(2,2),rtB=new THREE.WebGLRenderTarget(2,2);
const tilt=new THREE.ShaderMaterial({uniforms:{t:{value:null},dir:{value:new THREE.Vector2(1,0)},res:{value:new THREE.Vector2(2,2)},sc:{value:new THREE.Vector2(1,1)},amt:{value:7},fin:{value:0},sat:{value:1.1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D t;uniform vec2 dir,res,sc;uniform float amt,fin,sat;varying vec2 vUv;
 // sc: the part of the picture in use, while a slow phone is moving
 vec4 T(vec2 u){return texture2D(t,clamp(u*sc,.5/res,sc-.5/res));}
 void main(){float b=smoothstep(.1,.46,abs(vUv.y-.47))*amt;vec4 c=vec4(0.);float ws=0.;
  if(b<.2)c=T(vUv);else{// nothing to blur here
  for(int i=-6;i<=6;i++){float f=float(i),w=exp(-f*f/14.);c+=T(vUv+dir*f*b/6./res)*w;ws+=w;}c/=ws;}
  if(fin>.5){vec2 q=vUv-.5;c.rgb*=1.-dot(q,q)*.45;float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,sat);}
  gl_FragColor=c;}`,depthTest:false,depthWrite:false});
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),tilt));
const U_PIX={value:.003};

const toy=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:0,envMapIntensity:.28,...o});
const std=toy;
const M={slab:toy(0xf3ead2,{roughness:.55}),earth:toy(0x9b7652,{roughness:.7}),concrete:toy(0xf4efe2),white:toy(0xffffff,{roughness:.3}),grey:toy(0xa9b1b8),ruin:toy(0x7d7a76,{roughness:.8}),dark:toy(0x5d5a58,{roughness:.8}),
 water:toy(0x26709b,{roughness:.3,envMapIntensity:.3}),panel:toy(0x2c58b8,{roughness:.15,metalness:.2,envMapIntensity:.6}),yellow:toy(0xffcf3a),red:toy(0xe9503f),
 ghost:toy(0xffffff,{transparent:true,opacity:.45}),trunk:toy(0x9a6a43,{roughness:.7}),rock:toy(0xc2a07c,{roughness:.6}),snow:toy(0xffffff,{roughness:.35})};
const TM={};for(const k in TYPES)TM[k]=toy(new THREE.Color(TYPES[k].c));
const merge=geos=>{const gs=geos.map(g=>g.index?g.toNonIndexed():g);let n=0;for(const g of gs)n+=g.attributes.position.array.length;const pos=new Float32Array(n),nor=new Float32Array(n);let o=0;for(const g of gs){pos.set(g.attributes.position.array,o);nor.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));return g};
const mesh=(geo,mat,x=0,y=0,z=0,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;return m};
// rounded hexagon cap (bevelled) and rounded box helpers for the toy look
function hexCap(r,h,bev=.07,n=6){const s=new THREE.Shape();for(let k=0;k<n;k++){const a=k*Math.PI*2/n,x=Math.sin(a)*r,y=Math.cos(a)*r;k?s.lineTo(x,y):s.moveTo(x,y)}
 const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:1});g.rotateX(-Math.PI/2);g.translate(0,-(h+bev),0);g.computeVertexNormals();return g}
function rbox(w,h,d,r=.06){const s=new THREE.Shape(),x=-w/2+r,y=-d/2+r,W=w-2*r,D=d-2*r;s.moveTo(x,y);s.lineTo(x+W,y);s.lineTo(x+W,y+D);s.lineTo(x,y+D);s.lineTo(x,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:2});g.rotateX(-Math.PI/2);g.translate(0,r,0);g.computeVertexNormals();return g}
