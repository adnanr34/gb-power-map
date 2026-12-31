/* ---------- time of day: sun from the viewer's clock, night lights ---------- */
// keyframes over sun elevation (degrees): sky, hemisphere, key light, sea, window glow, night lights
const TOD_KEYS=[
 {el:-18,sky:0x0b1430,hemi:.085,hc:0x5a6fae,hg:0x10141f,sun:.11,sc:0x9db6ff,sea:0x0f2c52,em:1.35,n:1},
 {el:-7,sky:0x26366a,hemi:.12,hc:0x6c80bc,hg:0x1c2230,sun:.16,sc:0xa4b8ff,sea:0x1f4f86,em:1.15,n:.9},
 {el:-1.5,sky:0xd59a86,hemi:.24,hc:0xc9b6c8,hg:0x4a4a40,sun:.45,sc:0xff9a62,sea:0x2f7cb4,em:.7,n:.5},
 {el:4,sky:0xf2c9a6,hemi:.31,hc:0xf4e4d4,hg:0x66804a,sun:.85,sc:0xffbe84,sea:0x38a0cf,em:.2,n:.08},
 {el:14,sky:0xcfe3ea,hemi:.34,hc:0xe9f6ff,hg:0x6f8a4a,sun:1.25,sc:0xffe0b0,sea:0x3fb7dd,em:0,n:0}];
const TOD_FIXED={day:{el:24,az:245},dusk:{el:-.5,az:262},night:{el:-18,az:262}};
function todTarget(){const s=state.tod||'auto';if(s!=='auto')return{...TOD_FIXED[s],k:s};
 const m=SCEN[state.scen].mood;if(m!=='live')return{...TOD_FIXED[m],k:m};const c=clockSun(VIEW?new Date(VIEW.at):undefined);return{el:c.el,az:c.az+30,k:'clock'}}
const todCur={el:24,az:245,set:false},todTgt={el:24,az:245};
const _ca=new THREE.Color(),_cb=new THREE.Color(),_sv=new THREE.Vector3(),_mv=new THREE.Vector3(40,70,-30).normalize();
function lerpKey(el){const K=TOD_KEYS;if(el<=K[0].el)return[K[0],K[0],0];if(el>=K[K.length-1].el)return[K[K.length-1],K[K.length-1],0];
 let i=0;while(el>K[i+1].el)i++;const t=(el-K[i].el)/(K[i+1].el-K[i].el);return[K[i],K[i+1],t*t*(3-2*t)]}
const mixHex=(a,b,t,out)=>out.setHex(a).lerp(_cb.setHex(b),t);
function applyTod(el,az){const[A,B,t]=lerpKey(el),f=k=>A[k]+(B[k]-A[k])*t;
 const sky=mixHex(A.sky,B.sky,t,new THREE.Color());scene.background=sky;scene.fog.color.copy(sky);document.body.style.background='#'+sky.getHexString();
 hemi.intensity=f('hemi');mixHex(A.hc,B.hc,t,hemi.color);mixHex(A.hg,B.hg,t,hemi.groundColor);
 sun.intensity=f('sun');mixHex(A.sc,B.sc,t,sun.color);M.sea.color.copy(mixHex(A.sea,B.sea,t,_ca));if(typeof CEL!=='undefined'&&CEL.seaC)M.sea.color.lerp(_cb.setHex(CEL.seaC),.75*(1-f('n')));M.sea.envMapIntensity=.9*(1-.75*f('n'));
 // sun direction (elevation compressed so midday stays a low, modelling light); hands over to moonlight after dusk
 const le=Math.min(Math.max(el,5),14+el*.45)*DEG2;_sv.set(Math.sin(az*DEG2)*Math.cos(le),Math.sin(le),-Math.cos(az*DEG2)*Math.cos(le));
 const mk=clamp((-el-2)/6,0,1);_sv.lerp(_mv,mk).normalize();sun.position.copy(_sv).multiplyScalar(110);
 const n=f('n');bMat.emissiveIntensity=f('em');if(typeof SM!=='undefined')SM.win.emissiveIntensity=f('em')*.7;SKYU.uN.value=f('n');if(typeof tMat!=='undefined')tMat.emissiveIntensity=f('em')*.8;if(typeof LMM!=='undefined'&&LMM.win){LMM.win.emissiveIntensity=f('em')*.75;if(LMM.dial)LMM.dial.emissiveIntensity=f('em')*.9;if(LMM.alu)LMM.alu.emissiveIntensity=f('em')*.22;if(LMM.etfe){LMM.etfe.emissiveIntensity=f('em')*.45;LMM.etfe.color.setHex(0xe9eef0).lerp(new THREE.Color(0x5e4fa8),f('n')*.8)}if(LMM.glz)LMM.glz.emissiveIntensity=f('em')*.55;LMM.lamp.emissiveIntensity=f('em')*1.2}if(STEAM)STEAM.material.uniforms.uC.value=1-.62*n;U_NIGHT.value=n;U_AMB.value=1-.5*n;if(typeof wxLight==='function')wxLight()}
function setMood(){const g=todTarget();todTgt.el=g.el;todTgt.az=g.az;if(!todCur.set){todCur.el=g.el;todCur.az=g.az;todCur.set=true;applyTod(g.el,g.az)}}
let todT=performance.now();
function stepTod(){const now=performance.now(),dt=Math.min(.5,(now-todT)/1e3);todT=now;const de=todTgt.el-todCur.el,da=((todTgt.az-todCur.az+540)%360)-180;if(Math.abs(de)<.02&&Math.abs(da)<.05)return;
 const k=Math.min(1,dt*2.2);todCur.el+=de*k;todCur.az+=da*k;applyTod(todCur.el,todCur.az)}

// night lights: one additive point material; per-point colour, size and blink phase (phase<0 = steady)
const nightMat=new THREE.ShaderMaterial({uniforms:{uN:U_NIGHT,uT:{value:0},uS:{value:400}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:`attribute vec3 color;attribute float size,ph;uniform float uN,uT,uS;varying vec3 vC;varying float vA;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
   float b=ph<0.?1.:step(.55,fract(uT*.55+ph));float tw=ph<0.?.85+.15*sin(uT*1.7+position.x*7.+position.z*3.):1.;
   vA=uN*b*tw;vC=color;gl_PointSize=vA<.01?0.:clamp(size*uS/-mv.z,1.,64.);if(size<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q)*4.;float a=exp(-r*3.5)+.6*exp(-r*18.);if(a<.02)discard;gl_FragColor=vec4(vC*a*vA,1.);}`});
// every light on the map is drawn in one go, made again only when a set is added (landmarks.js) and it's dark. A set the visitor has switched off is given no size
const NIGHT={sets:{},from:{},shown:'',stale:true,lamps:null,pools:null,see:k=>k==='town'||k==='sub'||!!state.f[k.split('_')[0]],shows:k=>!!NIGHT.lamps&&NIGHT.lamps.visible&&NIGHT.shown.includes(k+' ')};
function nightPoints(key,P){if(P.length){NIGHT.sets[key]=P;NIGHT.stale=true}}
function nightLamps(){const P=[];NIGHT.stale=false;NIGHT.shown='';for(const k in NIGHT.sets){NIGHT.from[k]=[P.length,NIGHT.sets[k].length];for(const p of NIGHT.sets[k])P.push(p)}
 const g=new THREE.BufferGeometry(),n=P.length,pos=new Float32Array(n*3),col=new Float32Array(n*3),sz=new Float32Array(n),ph=new Float32Array(n);
 P.forEach((p,i)=>{pos.set([p[0],p[1],p[2]],i*3);_ca.setHex(p[3]);col.set([_ca.r,_ca.g,_ca.b],i*3);ph[i]=p[5]});
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('size',new THREE.BufferAttribute(sz,1));g.setAttribute('ph',new THREE.BufferAttribute(ph,1));
 if(NIGHT.lamps){NIGHT.lamps.geometry.dispose();NIGHT.lamps.geometry=g;return}
 const m=new THREE.Points(g,nightMat);m.frustumCulled=false;m.renderOrder=5;scene.add(m);NIGHT.lamps=m}
// soft warm glow pools lying on the ground under each town
function glowPools(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,178,92,1)');gr.addColorStop(.35,'rgba(255,160,80,.45)');gr.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
 const tex=new THREE.CanvasTexture(c),mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:false,polygonOffset:true,polygonOffsetFactor:-4});
 const geo=new THREE.PlaneGeometry(1,1,6,6).rotateX(-Math.PI/2),all=[];// one mesh for all the towns: they only add light, so the order doesn't matter
 for(const c of CITIES.concat(XTOWNS)){if(c.x===undefined)continue;const w=c[3]||.5,r=1.4+Math.sqrt(w)*2.3,g=geo.clone(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const px=c.x+p.getX(i)*r,pz=c.z+p.getZ(i)*r;p.setXYZ(i,px,Math.max(groundY(px,pz),-.05)+.06,pz)}
  all.push(g)}
 const g=new THREE.BufferGeometry(),n=all[0].index.count,N=all[0].attributes.position.count,ix=[];all.forEach((a,k)=>{for(let i=0;i<n;i++)ix.push(a.index.array[i]+k*N)});
 for(const[k,c]of[['position',3],['uv',2]]){const o=new Float32Array(N*c*all.length);all.forEach((a,i)=>o.set(a.attributes[k].array,i*N*c));g.setAttribute(k,new THREE.BufferAttribute(o,c))}g.setIndex(ix);
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=4;scene.add(m);NIGHT.pools=m;return mat}
let poolMat=null;
function buildNight(){const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),gauss=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
 const town=[];
 for(const c of CITIES.concat(XTOWNS)){if(c.x===undefined)continue;const w=c[3]||.5,n=Math.round(40+w*62),sp=(.9+Math.sqrt(w)*1.25)*(.35+.65*SIZE.town);
  town.push([c.x,c.top+.25,c.z,0xffc47c,.5+Math.min(w,4)*.08,-1]);
  for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.abs(gauss())*sp,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(!isLand(x,z))continue;
   const l=[x,groundY(x,z)+.08,z,rnd()<.82?0xffa64a:0xffe2b0,.06+rnd()*.06,-1];if(!siteKeep(x,z))town.push(l)}// none in a station's yard, river or fields
  // a few lit roads leading out of town
  for(let k=0;k<3+Math.min(3,w|0);k++){const a=rnd()*6.283;for(let j=1;j<9;j++){const r=sp*.6+j*.32,x=c.x+Math.cos(a)*r+gauss()*.05,z=c.z+Math.sin(a)*r+gauss()*.05;if(!isLand(x,z))break;if(!siteKeep(x,z))town.push([x,groundY(x,z)+.07,z,0xffa94d,.05,-1])}}}
 nightPoints('town',town);poolMat=glowPools();
 const per={};const add=(t,p)=>(per[t]=per[t]||[]).push(p);
 for(const s of SITES){if(s.t==='off'||s.t==='on')continue;const G=s.group.position,r=(s.foot||.6)*.85,y0=G.y+.16,k=s.t==='sol'?2:s.t==='nuc'?10:7;
  for(let i=0;i<k;i++){const a=i/k*6.283+rnd()*.4;const D=s.hero&&DRAWN[s.hero.key];if(D){const v=s.group.localToWorld(new THREE.Vector3(D.lights[i][0]*s.sc/1000,.03+.092*s.sc,D.lights[i][1]*s.sc/1000));add('gas',[v.x,v.y,v.z,0xffd8a0,.1,-1]);continue}add(s.t,[G.x+Math.cos(a)*r,y0,G.z+Math.sin(a)*r,s.t==='nuc'?0xdfeeff:0xffd8a0,.1,-1])}}
 for(const e of emitters)if(!e.site.hero)add(e.site.t,[e.pos.x,e.pos.y+.08,e.pos.z,0xff2a1a,.2,rnd()]);
 for(const k of['off','on'])for(const tb of turb[k])add(k,[tb.x,tb.y+1.3*tb.k,tb.z,0xff2a1a,.16,(tb.x*.013+tb.z*.007)%1*.12+(k==='off'?.0:.5)]);
 for(const t in per)nightPoints(t,per[t]);
 const subs=[];for(const n of nodeList){const y=Math.max(groundY(n.x,n.z),.1)+.3;for(let i=0;i<3;i++)subs.push([n.x+(i-1)*.18,y,n.z+(i%2?.1:-.1),0xe8f1ff,.08,-1])}
 nightPoints('sub',subs)}
function stepNight(time){nightMat.uniforms.uT.value=time;nightMat.uniforms.uS.value=innerHeight/(2*Math.tan(camera.fov*DEG/2))*.7;
 const n=U_NIGHT.value,on=n>.01;
 if(on){if(NIGHT.stale)nightLamps();const now=Object.keys(NIGHT.sets).filter(NIGHT.see).join(' ')+' ';
  if(now!==NIGHT.shown){NIGHT.shown=now;const a=NIGHT.lamps.geometry.attributes.size;for(const k in NIGHT.sets){const v=NIGHT.see(k);NIGHT.sets[k].forEach((p,i)=>{a.array[NIGHT.from[k][0]+i]=v?p[4]:0})}a.needsUpdate=true}}
 if(NIGHT.lamps)NIGHT.lamps.visible=on;if(NIGHT.pools)NIGHT.pools.visible=on;
 if(poolMat)poolMat.opacity=n*.68}
