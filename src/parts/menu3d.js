/* ---------- main menu: an offshore wind farm made from the map's Blender turbines, spinning at Britain's live wind output ---------- */
const MENU3D={r:null,raf:0,on:false};
async function menuTurbineStart(){let cv=$('wlTurb');if(!cv||MENU3D.on)return;MENU3D.on=true;
 // a fresh canvas each time: the last one's WebGL context was released when the menu closed
 {const n=cv.cloneNode(false);cv.replaceWith(n);cv=n}
 let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){MENU3D.on=false;cv.hidden=true;return}
 r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;MENU3D.r=r;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,2,.05,90);
 sc.add(new THREE.HemisphereLight(0xdff2ff,0x2d5f7a,.8));const sun=new THREE.DirectionalLight(0xfff3dc,1.0);sun.position.set(-2,4,3);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.5,far:12});sc.add(sun);
 sc.fog=new THREE.Fog(0xa9d4ee,10,46);
 const white=toy(0xf1f1ee,{roughness:.45}),mats={white,dark:toy(0x3c4247,{roughness:.8}),yellow:toy(0xe2b021,{roughness:.55}),base:toy(0xa9a396,{roughness:.95})};
 // the sea: a faceted low-poly surface with slow swell
 const SG=new THREE.PlaneGeometry(110,110,72,72).rotateX(-Math.PI/2),SP=SG.attributes.position,S0=Float32Array.from(SP.array);
 const sea=new THREE.Mesh(SG,toy(0x2f7d9e,{roughness:.32,metalness:.05,flatShading:true}));sea.position.set(0,-.05,-30);sea.receiveShadow=true;sc.add(sea);
 const swell=t=>{for(let i=0;i<SP.count;i++){const x=S0[i*3],z=S0[i*3+2];SP.array[i*3+1]=.045*Math.sin(x*1.7+t*.9)+.035*Math.sin(z*2.3-t*1.2+x*.6)+.02*Math.sin((x+z)*4.1+t*1.7)}SP.needsUpdate=true;SG.computeVertexNormals()};swell(0);
 let tower=[[tG,white]],rot=rG,hub=new THREE.Vector3(0,1.25,.08);
 try{const raw=Uint8Array.from(atob(TURB_GZ),c=>c.charCodeAt(0)),{G}=await lmGet(null,raw);tower=(G.off||G.on).map(([mk,g])=>[g,mats[mk]||white]);rot=G.rot[0][1];hub.set(0,1.24,.075)}catch(e){}
 if(!MENU3D.on){r.dispose();return}
 const T=[],mk=(x,z)=>{const g=new THREE.Group(),near=!T.length;for(const[geo,m]of tower){const me=new THREE.Mesh(geo,m);me.castShadow=me.receiveShadow=near;g.add(me)}
  const ro=new THREE.Mesh(rot,white);ro.castShadow=near;ro.position.copy(hub);g.add(ro);g.position.set(x,0,z);g.rotation.y=-.35;sc.add(g);T.push({ro,ph:x*3.1+z*1.7})};
 // one turbine up close, then the rest of the farm in staggered rows out to the horizon
 // (a smaller farm on tall phone screens)
 const tall=cv.clientHeight>cv.clientWidth;
 mk(0,0);for(let row=1;row<(tall?5:8);row++)for(let c=(tall?-2:-4);c<=(tall?2:4);c++){const x=c*2.8+(row%2)*1.4-1.2,z=-row*3.4;if(Math.abs(x)<1.4&&row<2||!tall&&x>.5&&row<4)continue;mk(x,z)}
 const sky=new THREE.Mesh(new THREE.SphereGeometry(60,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float h;void main(){vec3 a=vec3(.66,.84,.94),b=vec3(.14,.42,.76);gl_FragColor=vec4(mix(a,b,pow(clamp(h*1.8+.05,0.,1.),.7)),1.);}'}));sc.add(sky);
 const cm=toy(0xffffff,{roughness:1,flatShading:true,emissive:0xd6e3f0,emissiveIntensity:.7,fog:false}),CL=[];
 for(const[x,y,z,s]of[[-6,11,-40,1.8],[3,8.5,-44,1.5],[22,9,-42,2],[-16,8,-40,1.6],[6,15,-44,1.4]]){const g=new THREE.Group();
  for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),cm);const u=i/6-.5;m.position.set(u*3.2,Math.cos(u*2.6)*.7-.2,Math.sin(i*1.7)*.4);m.scale.setScalar(.9+Math.cos(u*3)*.6);g.add(m)}
  g.position.set(x,y,z);g.scale.set(s,s*.8,s);sc.add(g);CL.push(g)}
 const size=()=>{const w=cv.clientWidth||400,h=cv.clientHeight||200;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  // a fixed camera: low over the water, looking up at the nearest turbine (left of centre on wide screens, centred on phones)
  const ph=cam.aspect<1,R0=3.0,an=.2;cam.fov=ph?52:38;cam.updateProjectionMatrix();cam.position.set(Math.sin(an)*R0,ph?.35:.5,Math.cos(an)*R0);
  const fx=ph?0:Math.min(1.7,.62*cam.aspect);cam.lookAt(Math.cos(an)*fx,ph?.5:1.32,-Math.sin(an)*fx)};size();
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;let a=0,last=performance.now(),t0=last;
 const loop=now=>{if(!MENU3D.on)return;MENU3D.raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1e3);last=now;
  const F=typeof windFarms==='function'&&R.byType?windFarms():{o:0,c:1},f=clamp(F.o/(F.c||1),0,1),w=rm?.25:(f<.01?.2:.45+3.1*f);a+=dt*w;
  for(const t of T)t.ro.rotation.z=-(a+t.ph);
  if(!rm){swell((now-t0)/1e3);for(const g of CL){g.position.x+=dt*.05;if(g.position.x>40)g.position.x=-40}}
  if(cv.clientWidth&&Math.abs(cv.clientWidth-r.domElement.width/r.getPixelRatio())>2)size();r.render(sc,cam)};
 MENU3D.raf=requestAnimationFrame(loop);menuWind()}
function menuTurbineStop(){MENU3D.on=false;cancelAnimationFrame(MENU3D.raf);if(MENU3D.r){MENU3D.r.dispose();try{MENU3D.r.forceContextLoss()}catch(e){}MENU3D.r=null}}
// the caption on the picture: what Britain's wind farms are doing now
function menuWind(){const el=$('wlWind');if(!el)return;if(!R.byType){el.textContent='';return}const w=Math.max(0,R.byType.off||0)+Math.max(0,R.byType.on||0),gen=order.reduce((a,k)=>a+Math.max(0,R.byType[k]||0),0)||1;
 el.innerHTML=`<b>${gw(w)} GW</b> from wind${state.scen==='live'?' right now':''} · ${Math.round(w/gen*100)}% of Britain’s power`}
