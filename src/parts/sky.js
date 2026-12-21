/* ---------- painted sky dome and shore foam ---------- */
// FOAM: a height map of the sea floor lets the water shader draw surf where the sea meets the land
const FOAM={t:{value:0},n:{value:0},map:{value:null},b:{value:new THREE.Vector4(0,0,1,0)},sz:{value:new THREE.Vector2(1,1)}};
function foamMap(HY,W,H,x0,z0,st){const D=new Uint8Array(W*H*4),dist=new Float32Array(W*H);
 // chamfer distance (in cells) from each sea cell to the nearest land cell, capped at 5
 for(let k=0;k<W*H;k++)dist[k]=HY[k]>.03?0:5;
 const pass=(j0,j1,dj,i0,i1,di)=>{for(let j=j0;j!==j1;j+=dj)for(let i=i0;i!==i1;i+=di){const k=j*W+i;let d=dist[k];if(!d)continue;
  const pi=i-di,pj=j-dj;if(pi>=0&&pi<W)d=Math.min(d,dist[k-di]+1);if(pj>=0&&pj<H){d=Math.min(d,dist[k-dj*W]+1);if(pi>=0&&pi<W)d=Math.min(d,dist[k-dj*W-di]+1.414);const qi=i+di;if(qi>=0&&qi<W)d=Math.min(d,dist[k-dj*W+di]+1.414)}dist[k]=d}};
 pass(0,H,1,0,W,1);pass(H-1,-1,-1,W-1,-1,-1);
 for(let k=0;k<W*H;k++){const v=Math.round(255*(1-dist[k]/5));D[k*4]=D[k*4+1]=D[k*4+2]=v;D[k*4+3]=255}
 const tx=new THREE.DataTexture(D,W,H,THREE.RGBAFormat);tx.magFilter=tx.minFilter=THREE.LinearFilter;tx.needsUpdate=true;
 FOAM.map.value=tx;FOAM.b.value.set(x0,z0,st,0);FOAM.sz.value.set(W,H)}
const FOAM_GLSL=`uniform sampler2D uFM;uniform vec4 uFB;uniform vec2 uFS;uniform float uFT,uFN;
float foamAt(vec2 w,float nz){vec2 fu=((w-uFB.xy)/uFB.z+.5)/uFS;float c=texture2D(uFM,fu).r;
 // c: 1 on land, about .8 at the shoreline, falling to 0 five cells (12 km) out to sea
 float edge=smoothstep(.64+.08*nz,.78,c);
 float band=smoothstep(.28,.62,c)*(1.-edge);
 float wv=sin(c*30.-uFT*.7+nz*3.);
 // by day a soft pale shoreline with one faint swell; at night the shoreline becomes a thin, dim outline of the coast
 return mix(max(edge*.6,band*smoothstep(.55,1.,wv)*(.35+.65*nz)*.22),max(edge*.85,smoothstep(.45,.72,c)*.22),uFN);}`;
function foamPatch(sh){sh.uniforms.uFM=FOAM.map;sh.uniforms.uFB=FOAM.b;sh.uniforms.uFS=FOAM.sz;sh.uniforms.uFT=FOAM.t;sh.uniforms.uFN=FOAM.n}

// sky: a dome drawn first behind everything; horizon colour = fog colour so the land melts into it,
// a deeper zenith, a soft sun glow and brushy streaks of cloud; stars at night
const SKYU={uH:{value:new THREE.Color()},uZ:{value:new THREE.Color()},uS:{value:new THREE.Vector3(0,1,0)},uSC:{value:new THREE.Color()},uT:FOAM.t,uN:{value:0}};
let skyDome=null;
function buildSky(){
 const m=new THREE.ShaderMaterial({uniforms:SKYU,depthTest:false,depthWrite:false,side:THREE.BackSide,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uH,uZ,uSC,uS;uniform float uT,uN;varying vec3 vD;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float e=d.y;
 vec3 c=mix(uH,uZ,pow(clamp(e/.5,0.,1.),.75));
 float sd=max(dot(d,normalize(uS)),0.);c+=uSC*(pow(sd,6.)*.22+pow(sd,90.)*.35)*(1.-uN*.6);
 if(e>0.){vec2 q=d.xz/(e+.22);
  // painted cloud streaks: stretched noise with a hard-ish edge and two flat tones like brush strokes
  float n=fbm(vec2(q.x*.55+uT*.004,q.y*1.9));float k=smoothstep(.56,.6,n)*smoothstep(.0,.07,e)*(1.-smoothstep(.45,.85,e));
  float tone=step(.5,fbm(q*3.1+7.));vec3 lit=mix(vec3(1.),uSC,.25),shade=mix(uH,vec3(1.),.45);
  vec3 cc=mix(shade,lit,.55+.45*tone)*mix(1.,.35,uN);c=mix(c,cc,k*.85);
  float st=step(.9975,h21(floor(q*90.)))*smoothstep(.05,.3,e)*uN*(1.-k);c+=vec3(st*.8);}
 gl_FragColor=vec4(c,1.);}`});
 skyDome=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),m);skyDome.renderOrder=-1e4;skyDome.frustumCulled=false;scene.add(skyDome)}
const _skc=new THREE.Color();
function skyTick(){FOAM.t.value=performance.now()/1e3;if(!skyDome)return;skyDome.position.copy(camera.position);
 const H=SKYU.uH.value.copy(scene.fog.color);
 // zenith: deeper and bluer than the horizon by day, darker still at night
 const n=SKYU.uN.value;SKYU.uZ.value.setRGB(H.r*(.6-.15*n),H.g*(.76-.1*n),Math.min(1,H.b*(1.02-.05*n)));
 SKYU.uS.value.copy(sun.position).sub(sun.target.position).normalize();SKYU.uSC.value.copy(sun.color);FOAM.n.value=n}
