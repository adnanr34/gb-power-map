/* ---------- how it's made: a small working model of each source, opened up, floating above a real station (scene 4 of the journey) ----------
   Built from simple shapes when the visitor picks a source. In the model's units, x runs from the fuel (left) to the visitor's kettle (right), y is up.
   Spots of light show what moves: fuel, heat, steam, water or wind, then power along the cable to the kettle. Simplified, and not to scale. */
const MACH={g:null,k:'',site:null,lv:0,run:0,t:0,rot:[],fl:[],dots:null,sun:null,cloud:null,ket:null,led:null,sc:.2,ctl:[0,0,0],at:{},mats:null};
// each source: what to touch first, the three settings, how much each one makes, and the words
const MACHS={
 gas:{on:'Light the gas',lv:['Off','Half','Full'],f:[0,.5,1],t:'Burning gas spins one turbine. Its leftover heat makes steam to spin another.',
  L:[['fire','Burner','Gas burns here'],['t1','Gas turbine','The hot gas spins this one'],['boil','Boiler','Leftover heat makes steam'],['t2','Steam turbine','That steam spins this one'],['gen','Generator','Spinning magnets make electricity']],
  ask:['Why do we still use gas?',()=>`<p>Because it’s there when it’s needed. Gas stations can start up in hours or less, run for as long as they’re wanted, and turn up or down as wind and sunshine change.</p><p>But burning gas releases carbon dioxide. Britain wants to use it less, which means more storage, more cables and other steady sources to fill the gaps.</p>`]},
 bio:{on:'Light the furnace',lv:['Off','Half','Full'],f:[0,.5,1],t:'Burning wood pellets boils water. The steam spins a turbine.',
  L:[['fuel','Wood pellets','The fuel, stored in domes'],['fire','Furnace','Pellets burn and boil water'],['t2','Steam turbine','Steam pushes the blades'],['gen','Generator','Spinning magnets make electricity']],
  ask:['Is burning wood really green?',()=>`<p>People disagree. Burning wood releases carbon dioxide at the chimney, just as burning gas does. The official count treats it as low carbon, because new trees can take that carbon back in.</p><p>Critics say regrowing can take decades. It depends on which wood is burnt, and what would have happened to it otherwise. Most of Britain’s pellets are shipped from North America.</p>`]},
 nuc:{on:'Start the reactor',lv:['Off','Half','Full'],f:[0,.5,1],t:'Splitting atoms makes heat. The heat makes steam, and the steam spins a turbine.',
  L:[['fire','Reactor','Splitting atoms makes heat'],['boil','Steam maker','The heat turns water to steam'],['t2','Steam turbine','Steam pushes the blades'],['gen','Generator','Spinning magnets make electricity']],
  ask:['Why can’t nuclear go up and down like gas?',()=>`<p>It could, a little, but it rarely makes sense. A nuclear station costs a fortune to build and very little to fuel, so slowing down saves almost nothing.</p><p>That’s why Britain’s run flat out, day and night. They give off almost no carbon, and leave the quick changes to gas, water and batteries.</p>`]},
 hyd:{on:'Open the gate',lv:['Shut','Half','Open'],f:[0,.5,1],t:'Falling water spins a turbine.',ps:'Water pumped uphill when power is plentiful falls back down, and spins a turbine.',
  L:[['fuel','Upper lake','Water waits up high'],['fire','Pipe','The water rushes down'],['t2','Turbine','Water pushes the blades'],['gen','Generator','Spinning magnets make electricity']],
  ask:['Why not build more of these?',()=>`<p>It needs mountains, plenty of rain and a valley to hold a lake, so most of Britain’s hydro is in Scotland. New ones cost a lot and take years to build.</p><p>Some stations are more like giant batteries. They pump water back up when power is plentiful, then let it fall when it’s needed. Most new plans are for that kind.</p>`]},
 wind:{on:'Bring some wind',lv:['Calm','Breezy','Strong'],f:[0,.3,1],t:'Wind turns the blades, and the blades turn a generator.',
  L:[['t2','Blades','Wind pushes them round'],['boil','Gearbox','Makes the spin faster'],['gen','Generator','Spinning magnets make electricity']],
  ask:['Why not use only wind and solar?',()=>{const w=srcP('wind'),s=srcP('sol');return`<p>${tWhenC()}, wind ${tIs()} making ${w}% of our electricity${noSol()?'':` and solar ${s}%`}. Some days are calm, and every night is dark, so something else has to be ready: storage, cables from abroad, or stations that can run any time.</p><p>Getting it here matters too. Much of the wind is in Scotland and out at sea, and the lines south can only carry so much.</p>`}]},
 sol:{on:'Bring out the sun',lv:['Night','Cloudy','Sunny'],f:[0,.2,1],t:'Sunlight makes electricity directly. Nothing turns.',
  L:[['fuel','Sunlight','Weaker on cloudy days'],['fire','Solar cells','Sunlight sets electricity flowing'],['gen','Inverter','Turns it into mains electricity']],
  ask:['Does solar work in winter?',()=>`<p>Yes, but much less. Panels need light, not warmth, so they still work on a cold, bright day. Winter days are short, though, and the sun is low, which is just when Britain uses the most electricity.</p><p>Wind usually blows harder in winter, so the two help each other out.</p>`]}};
const MKEYS=['gas','wind','nuc','sol','hyd','bio'];
function machMats(){if(MACH.mats)return MACH.mats;const B=(c,o={})=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,...o}),T=(c,o={})=>toy(c,{roughness:.55,envMapIntensity:.3,emissive:c,emissiveIntensity:.22,side:THREE.DoubleSide,...o});
 return MACH.mats={stand:T(0x6f8f86,{roughness:.9,emissiveIntensity:.1}),base:T(0xd9d0ba,{emissiveIntensity:.12}),edge:T(0xe0a02e),steel:T(0x6f8794),dark:T(0x3d484f),blade:T(0xb9cbd4,{emissiveIntensity:.15}),shaft:T(0x55636b),copper:T(0xd07a3c),red:T(0xd8432f),blue:T(0x3a78c9),brick:T(0xb0644a),teal:T(0x2f7d78),grass:T(0x86ad5c),rock:T(0x9a9484),
  water:T(0x3aa6dc,{roughness:.2}),pipe:T(0xc9d2d6,{transparent:true,opacity:.35,depthWrite:false}),glass:T(0xbfe3ee,{transparent:true,opacity:.28,depthWrite:false}),panel:T(0x1f3f78,{roughness:.2,metalness:.2}),grid:B(0x9fc4ea),wood:T(0xc79a5e),
  fire:B(0xff8a2a),fire2:B(0xffd34d),core:B(0x7df0c8),sun:B(0xffd23c),cloud:T(0xf7f9fa),cable:T(0x3a4248),kettle:T(0xd8432f,{roughness:.3}),led:B(0x5a2a22),beam:B(0xffffff,{transparent:true,opacity:.22,depthWrite:false})}}
const machKind=(s,k)=>!!s&&(k==='wind'?/^o[nf]/.test(s.t):s.t===k)&&s.status!=='closed';
const machSite=k=>machKind(TOUR.srcS,k)?TOUR.srcS:machKind(TOUR.srcC,k)&&(TOUR.srcC.out||0)>20?TOUR.srcC:k==='hyd'?SITES.filter(s=>s.t==='hyd'&&s.sub!=='ps').reduce((a,s)=>(s.out||0)>(a.out||0)?s:a):srcTop(k);
function machBuild(k){machClear();const M=machMats(),g=MACH.g=new THREE.Group(),add=(geo,m,x=0,y=0,z=0,par=g)=>{const o=new THREE.Mesh(geo,M[m]);o.position.set(x,y,z);par.add(o);return o},
  box=(w,h,d,m,x,y,z,par)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,par),cyl=(r1,r2,h,m,x,y,z,ax,par,n=20,open=false,a0=0,a1=Math.PI*2)=>{const q=new THREE.CylinderGeometry(r1,r2,h,n,1,open,a0,a1);if(ax==='x')q.rotateZ(-Math.PI/2);if(ax==='z')q.rotateX(Math.PI/2);return add(q,m,x,y,z,par)},
  tube=(P,r,m)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),false,'centripetal'),40,r,10),m),flow=(P,c,n,sp,o={})=>MACH.fl.push({c:new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),false,'centripetal'),col:new THREE.Color(c),n,sp,r:.075,j:0,...o});
 MACH.k=k;MACH.rot=[];MACH.fl=[];MACH.sun=MACH.cloud=null;MACH.fires=[];const A=MACH.at={};
 // the stand
 const pl=new THREE.CylinderGeometry(1,1,.3,48);add(pl,'stand',0,-.15,0).scale.set(5.6,1,2.6);add(pl.clone(),'edge',0,-.36,0).scale.set(5.35,.45,2.4);
 const Y=1.5;   // height of the shaft
 // a turbine: rings of angled blades on the shaft, in a casing with its top half cut away
 const turbine=(x,L,r0,r1,rings,Y1=Y,cut=true)=>{const R=new THREE.Group();R.position.set(x,Y1,0);g.add(R);MACH.rot.push([R,1]);for(let i=0;i<rings;i++){const f=rings>1?i/(rings-1):.5,r=r0+(r1-r0)*f,xx=-L/2+L*(rings>1?.1+.8*f:.5),n=11;
    cyl(.17,.17,L/rings*.5,'dark',xx,0,0,'x',R);for(let b=0;b<n;b++){const q=new THREE.BoxGeometry(L/rings*.55,r-.12,.05).translate(0,(r+.12)/2,0).rotateY(.6).rotateX(b/n*Math.PI*2);add(q,b===0?'edge':'blade',xx,0,0,R)}}
   if(cut)cyl(r1+.12,r0+.12,L,'steel',x,Y1,0,'x',g,28,true,Math.PI/2,Math.PI);box(L*.7,Y1-r0-.1,.5,'dark',x,(Y1-r0-.1)/2,0)},
 // a generator: magnets turning inside copper coils, also cut away
 generator=(x,Y1=Y,s=1,leg=true)=>{const R=new THREE.Group();R.position.set(x,Y1,0);g.add(R);MACH.rot.push([R,1]);for(let b=0;b<4;b++){const q=new THREE.BoxGeometry(1.1*s,.42*s,.36*s).translate(0,.3*s,0).rotateX(b*Math.PI/2);add(q,b%2?'red':'blue',0,0,0,R)}
   for(let i=-2;i<=2;i++)add(new THREE.TorusGeometry(.78*s,.1*s,8,20,Math.PI).rotateY(Math.PI/2).rotateX(Math.PI),'copper',x+i*.26*s,Y1,0);cyl(.92*s,.92*s,1.5*s,'teal',x,Y1,0,'x',g,28,true,Math.PI/2,Math.PI);if(leg)box(1*s,Y1-.9*s,.9*s,'dark',x,(Y1-.9*s)/2,0)},
 shaft=(a,b,Y1=Y)=>{const R=new THREE.Group();g.add(R);cyl(.09,.09,b-a,'shaft',(a+b)/2,Y1,0,'x',R)},
 fire=(x,y,z,s,n=3)=>{for(let i=0;i<n;i++){const f=add(new THREE.ConeGeometry(.2*s,.8*s,8).translate(0,.4*s,0),i%2?'fire2':'fire',x+(i-(n-1)/2)*.27*s,y,z+(i%2)*.12);MACH.fires.push([f,i*1.7])}};
 let out=[2.75,.75,.55];   // where the power leaves
 if(k==='gas'||k==='bio'||k==='nuc'||k==='hyd'){generator(2.25);A.gen=[2.25,Y+.8,0]}
 if(k==='gas'){shaft(-2.6,2.9);turbine(-1.75,1,.45,.75,2);turbine(.45,1.5,.45,.95,3);A.t1=[-1.75,Y+.75,0];A.t2=[.45,Y+.9,0];
  cyl(.5,.5,1.1,'glass',-3.1,Y,0,'x');cyl(.52,.52,.1,'steel',-3.65,Y,0,'x');for(let i=0;i<3;i++){const f=add(new THREE.ConeGeometry(.16,.85,8).rotateZ(-Math.PI/2),i%2?'fire2':'fire',-3.1,Y+(i-1)*.2,(i%2)*.15);MACH.fires.push([f,i*1.7,1])}
  A.fire=[-3.1,Y+.45,0];box(.5,Y-.5,.4,'dark',-3.1,(Y-.5)/2,0);tube([[-5,.5,.6],[-4.6,Y,.3],[-3.65,Y,0]],.12,'edge');
  box(1.5,1.7,.9,'brick',-.9,.85,-1.55);A.boil=[-.9,1.75,-1.5];tube([[-1.2,Y,-.6],[-1.2,1.2,-1.1]],.24,'pipe');tube([[-.6,1.7,-1.55],[-.4,2.8,-1.3],[-.35,2.7,-.4],[-.3,Y+.5,0]],.18,'pipe');cyl(.18,.24,1.5,'steel',-1.35,2.4,-1.7);
  flow([[-5,.5,.6],[-4.6,Y,.3],[-3.5,Y,0]],0xffc93c,9,.5);flow([[-3.3,Y,0],[-2.2,Y+.45,.1],[-1.2,Y+.5,.1],[-1.2,Y,-.6],[-1.1,1.2,-1.3]],0xff6a2a,30,.75,{j:.22});flow([[-.6,1.7,-1.55],[-.4,2.8,-1.3],[-.35,2.7,-.4],[-.2,Y+.6,.1],[1.2,Y+.75,.1]],0xffffff,24,.7,{j:.14})}
 if(k==='bio'){shaft(-.6,2.9);turbine(.45,1.6,.45,1,3);A.t2=[.45,Y+.95,0];
  box(1.7,.15,1.5,'dark',-2.5,.1,0);box(1.7,2.5,.15,'brick',-2.5,1.35,-.7);box(.15,2.5,1.5,'brick',-3.35,1.35,0);box(.15,2.5,1.5,'brick',-1.65,1.35,0);box(1.55,2.4,.04,'glass',-2.5,1.35,.72);cyl(.34,.34,1.6,'water',-2.5,2.45,0,'x');cyl(.42,.42,1.75,'glass',-2.5,2.45,0,'x');box(1.8,.12,1.6,'dark',-2.5,2.95,0);
  fire(-2.5,.2,.1,1.35,5);A.fire=[-2.5,1.1,.7];add(new THREE.SphereGeometry(.75,20,10,0,Math.PI*2,0,Math.PI/2),'wood',-4.5,0,.2);A.fuel=[-4.5,.75,.2];tube([[-4.4,.7,.2],[-4,1.3,.2],[-3.3,.9,.1]],.13,'edge');cyl(.16,.22,1.6,'steel',-3,3.7,-.45);
  tube([[-2.2,2.6,0],[-1.6,3.3,0],[-.6,3.1,0],[-.35,Y+.6,0]],.19,'pipe');flow([[-4.4,.7,.2],[-4,1.3,.2],[-3.3,.9,.1],[-2.8,.5,.1]],0xd9a765,12,.4,{r:.09,j:.05});flow([[-2.2,2.6,0],[-1.6,3.3,0],[-.6,3.1,0],[-.3,Y+.7,.1],[1.2,Y+.8,.1]],0xffffff,34,.7,{j:.15})}
 if(k==='nuc'){shaft(-.6,2.9);turbine(.45,1.6,.45,1,3);A.t2=[.45,Y+.95,0];
  cyl(1.05,1.05,2,'base',-3.8,1,0,0,g,28,true,Math.PI*.35,Math.PI*1.3);add(new THREE.SphereGeometry(1.05,24,10,Math.PI*.85,Math.PI*1.3,0,Math.PI/2),'base',-3.8,2,0);cyl(.62,.62,1.5,'glass',-3.8,.95,.1);
  for(let i=0;i<7;i++){const a=i*Math.PI/3,r=i<6?.33:0,f=cyl(.09,.09,1.05,'core',-3.8+Math.cos(a)*r,.85,.1+Math.sin(a)*r,0,g,8);MACH.fires.push([f,i,2])}A.fire=[-3.8,1.5,.6];
  cyl(.42,.42,1.9,'steel',-1.85,1,-.3);add(new THREE.SphereGeometry(.42,16,8,0,Math.PI*2,0,Math.PI/2),'steel',-1.85,1.95,-.3);A.boil=[-1.85,2.2,-.2];tube([[-3.3,1.3,.1],[-2.7,1.5,0],[-2.2,1.3,-.2]],.15,'pipe');tube([[-2.2,.45,-.2],[-2.7,.3,0],[-3.3,.45,.1]],.15,'pipe');
  tube([[-1.85,2.35,-.3],[-1.5,3,-.2],[-.7,2.9,0],[-.35,Y+.6,0]],.18,'pipe');flow([[-3.3,1.3,.1],[-2.7,1.5,0],[-2.1,1.3,-.2]],0xff7a3a,8,.6);flow([[-2.1,.45,-.2],[-2.7,.3,0],[-3.3,.45,.1]],0x3aa6dc,8,.6);flow([[-1.85,2.35,-.3],[-1.5,3,-.2],[-.7,2.9,0],[-.3,Y+.7,.1],[1.2,Y+.8,.1]],0xffffff,34,.7,{j:.15})}
 if(k==='hyd'){shaft(-.3,2.9,Y);turbine(.3,1,.95,.95,1);A.t2=[.3,Y+.9,0];
  const hill=new THREE.CylinderGeometry(1.1,1.6,3.6,9);add(hill,'grass',-3.6,1.8,-.2);cyl(.92,.92,.12,'water',-3.6,3.6,-.2);box(.2,.5,1.3,'base',-2.62,3.5,-.2);A.fuel=[-3.7,3.7,-.2];tube([[-2.65,3.4,-.1],[-1.9,2.7,0],[-1.1,1.4,0],[-.3,1.1,.1]],.24,'pipe');A.fire=[-1.6,2.3,.2];
  cyl(1,1,.1,'water',.3,.06,1.25).scale.set(2,1,.8);flow([[-2.9,3.6,-.1],[-2.65,3.4,-.1],[-1.9,2.7,0],[-1.1,1.4,0],[-.3,1.1,.1],[.3,.6,.4],[.6,.2,1.2],[1.6,.15,1.4]],0x9fe0ff,60,.55,{r:.1,j:.16})}
 if(k==='wind'){const YH=3.3;cyl(.2,.34,YH-.4,'base',0,(YH-.4)/2,0);box(3,.14,1.1,'steel',.55,YH-.5,0);box(3,1.15,.05,'glass',.55,YH+.1,.55);box(3,1.1,.06,'base',.55,YH+.1,-.55);box(3,.1,1.1,'base',.55,YH+.72,-.0).scale.z=.45;shaft(-1.3,1.7,YH);
  box(.55,.8,.7,'dark',-.1,YH-.02,0);cyl(.44,.44,.18,'edge',-.42,YH,0,'x');A.boil=[-.1,YH+.4,.3];generator(1.2,YH,.55,false);A.gen=[1.2,YH+.4,.3];
  const R=new THREE.Group();R.position.set(-1.35,YH,0);g.add(R);MACH.rot.push([R,.16]);add(new THREE.SphereGeometry(.34,16,12),'base',0,0,0,R);for(let b=0;b<3;b++){const q=new THREE.BoxGeometry(.1,2.75,.42),p=q.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setZ(i,p.getZ(i)*.28);p.setX(i,p.getX(i)*.4)}q.translate(0,1.5,0).rotateY(.25).rotateX(b*Math.PI*2/3);add(q,'blade',0,0,0,R)}
  A.t2=[-1.35,YH+1.5,0];A.fire=[-1.35,YH,.3];for(let i=0;i<9;i++){const y=1.1+i*.55,z=((i*7)%5-2)*.55;flow([[-5.2,y,z],[-1.6,y+.1,z],[3.5,y-.05,z*1.1]],0xe8f7ff,7,.3,{r:.055})}out=[0,YH-.6,.3]}
 if(k==='sol'){for(let i=0;i<2;i++)for(let j=0;j<2;j++){const p=new THREE.Group();p.position.set(-2.2+i*2.3,1.15,-.75+j*1.7);p.rotation.set(.55,0,0);g.add(p);box(2.1,.08,1.45,'panel',0,0,0,p);for(let a=-2;a<=2;a++)box(.025,.02,1.45,'grid',a*.42,.05,0,p);for(let b=-1;b<=1;b++)box(2.1,.02,.025,'grid',0,.05,b*.48,p);box(.1,1.1,.1,'steel',0,-.6,-.1,p)}
  MACH.sun=add(new THREE.SphereGeometry(.6,24,16),'sun',-3.4,4.4,-.6);A.fuel=[-3.4,4.4,-.6];A.fire=[-1.05,1.5,.3];const c=MACH.cloud=new THREE.Group();c.position.set(-1.7,3.7,0);g.add(c);for(const[x,y,r]of[[-.7,0,.45],[0,.2,.62],[.7,0,.48],[.2,-.12,.5]])add(new THREE.SphereGeometry(r,14,10),'cloud',x,y,0,c);
  box(.9,1.3,.6,'teal',2.5,.65,0);box(.5,.35,.05,'base',2.5,.9,.32);A.gen=[2.5,1.3,.2];for(let i=0;i<10;i++){const x=-3+(i%5)*1.05,z=i<5?-.7:1;flow([[-3.2+i*.06,4,-.5],[x,1.25,z]],0xffe066,5,.45)}for(let i=0;i<2;i++)flow([[-2.4+i*2.2,1.1,.9],[0,.35,1.6],[2.3,.4,.5]],0x7fd0ff,7,.45);out=[2.8,.4,.35]}
 // the cable to the visitor's kettle
 const c2=[out,[k==='wind'?.35:3.3,.16,.9],[3.9,.12,.8],[4.35,.35,.45]];if(k==='wind')c2.splice(1,0,[.1,1,.42]);tube(c2,.07,'cable');flow(c2,0xffe14d,k==='wind'?26:13,k==='wind'?.42:.6,{r:.12});
 const K=MACH.ket=new THREE.Group();K.position.set(4.55,0,.2);g.add(K);cyl(.42,.46,.12,'dark',0,.06,0,0,K);cyl(.27,.42,.75,'kettle',0,.5,0,0,K);add(new THREE.SphereGeometry(.27,16,8,0,Math.PI*2,0,Math.PI/2),'kettle',0,.87,0,K);add(new THREE.TorusGeometry(.3,.06,8,16,Math.PI).rotateZ(-Math.PI/2),'dark',.36,.55,0,K);cyl(.05,.09,.4,'kettle',-.42,.72,0,0,K).rotation.z=.8;cyl(.06,.06,.1,'dark',0,1.15,0,0,K);box(.16,.09,.05,'led',0,.24,.42,K);A.ket=[4.55,1.2,.2];
 for(let i=0;i<2;i++)flow([[4.1,.95,.2],[3.95,1.5,.2],[4.1+i*.2,2.3,.1]],0xffffff,5,.45,{r:.13,j:.1});
 // light spots, one batch
 const N=MACH.fl.reduce((a,f)=>a+f.n,0),D=MACH.dots=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({toneMapped:false}),N);D.frustumCulled=false;let i=0;for(const f of MACH.fl)for(let n=0;n<f.n;n++)D.setColorAt(i++,f.col);g.add(D);MACH.n=N;
 MACH.ctl=k==='wind'?A.fire:k==='sol'?A.fuel:A.fire;
 // the scenery behind is dimmed, so the model stands out
 MACH.dim=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{a:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float a;void main(){gl_FragColor=vec4(.03,.08,.11,a);}',transparent:true,depthTest:false,depthWrite:false}));MACH.dim.frustumCulled=false;MACH.dim.renderOrder=2;scene.add(MACH.dim);
 g.traverse(o=>{if(!o.isMesh)return;const soft=o.material.depthWrite===false;o.renderOrder=soft?4:3;o.material.transparent=true});
 // a faint line down to the station it belongs to
 const s=MACH.site,w=Math.max(0,groundY(s.x,s.z)),[cx,cz]=tCentre(s);MACH.base=new THREE.Vector3(cx,w,cz);MACH.h=(s.top||.8)-w+.55;if(!(MACH.h>.8&&MACH.h<5))MACH.h=2;MACH.h=clamp(MACH.h,1,3);
 MACH.beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,.06,1,20,1,true).translate(0,.5,0),M.beam);MACH.beam.position.copy(MACH.base);scene.add(MACH.beam);g.rotation.y=machAz();scene.add(g);machPose(0)}
const machAz=()=>MACH.site&&MACH.site.t==='off'?.12:.22;
function machClear(){if(!MACH.g)return;for(const o of[MACH.g,MACH.beam,MACH.dim]){scene.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose()})}MACH.dots.material.dispose();MACH.dim.material.dispose();MACH.g=null;MACH.k=''}
// it rises out of the station as it appears, and sinks back when the scene closes
function machPose(a){const e=a<=0?0:1-(1-a)**3,h=MACH.h*e;MACH.g.visible=MACH.beam.visible=MACH.dim.visible=a>0;MACH.dim.material.uniforms.a.value=(MACH.k==='wind'?.74:.5)*e;if(a<=0)return;MACH.g.position.copy(MACH.base);MACH.g.position.y+=h;MACH.g.scale.setScalar(Math.max(1e-3,MACH.sc*e));MACH.beam.scale.set(e,Math.max(.001,h-.08),e)}
// a point on the model, on the map, once it has fully risen
const machAt=p=>()=>{if(!MACH.g)return[MACH.site.x,.3,MACH.site.z];const v=new THREE.Vector3(...(p||[0,1.5,0])).multiplyScalar(MACH.sc).applyAxisAngle(new THREE.Vector3(0,1,0),machAz());return[MACH.base.x+v.x,MACH.base.y+MACH.h+v.y,MACH.base.z+v.z]};
const _mcm=new THREE.Matrix4(),_mcq=new THREE.Quaternion(),_mcv=new THREE.Vector3(),_mcs=new THREE.Vector3();
function machTick(dt,a){if(!MACH.g)return;machPose(a);if(a<=0)return;const rm=RM(),f=MACHS[MACH.k].f[MACH.lv],on=MACH.lv>0;
 // it speeds up and slows down gently
 MACH.run=rm?f:MACH.run+(f-MACH.run)*Math.min(1,dt*1.6);const r=MACH.run,vis=clamp(r*6,0,1),sp=.35+.65*Math.sqrt(Math.max(0,r));if(!rm)MACH.t+=dt*(r>.01?sp:0);
 for(const[R,k]of MACH.rot)if(!rm)R.rotation.x-=dt*5.2*Math.sqrt(Math.max(0,r))*k;
 for(const[m,ph,kind]of MACH.fires){const s=vis*(.55+.45*r);m.visible=kind===2||s>.02;if(kind===2)m.scale.set(1,1,1);else{const w=rm?1:.85+.15*Math.sin(MACH.t*9+ph);kind===1?m.scale.set(s*w,s,s):m.scale.set(s,s*w,s)}}
 const M=MACH.mats;if(MACH.k==='nuc')M.core.color.setHex(0x3f6f66).lerp(_dim.setHex(0x9dffe0),r);M.led.color.setHex(vis>.5?0xffb02e:0x5a2a22);
 if(MACH.sun){MACH.sun.scale.setScalar(.35+.65*clamp(r*4,0,1));M.sun.color.setHex(0x8c97a6).lerp(_dim.setHex(0xffd23c),clamp(r*4,0,1));const c=MACH.lv===1?1:0;MACH.cv=rm?c:(MACH.cv||0)+(c-(MACH.cv||0))*Math.min(1,dt*2.5);MACH.cloud.scale.setScalar(Math.max(.001,MACH.cv));MACH.cloud.visible=MACH.cv>.02;MACH.cloud.position.x=-1.7-1.2*MACH.cv}
 let i=0;for(const F of MACH.fl){const shown=MACH.k==='sol'&&!on?0:Math.ceil(F.n*(.35+.65*r));for(let n=0;n<F.n;n++){const u=((n/F.n)+MACH.t*F.sp*.6)%1;F.c.getPoint(u,_mcv);if(F.j){const h=n*2.4;_mcv.y+=Math.sin(h)*F.j;_mcv.z+=Math.cos(h)*F.j}
   const s=n<shown?F.r*vis*clamp(Math.min(u,1-u)*12,0,1):0;MACH.dots.setMatrixAt(i++,_mcm.compose(_mcv,_mcq,_mcs.setScalar(Math.max(1e-4,s))))}}MACH.dots.instanceMatrix.needsUpdate=true}
// a low, three-quarter view, as close as the space the pop-out leaves allows, wherever the drift has got to
const MCA=-.6,MCP=1.3,MDR=.15,machTop=()=>MACH.k==='wind'||MACH.k==='sol'?5.6:MACH.k==='nuc'||MACH.k==='gas'?3.5:4.4;
const machPts=()=>{const o=[],h=machTop();for(let a=0;a<12;a++)o.push([5.6*Math.cos(a*Math.PI/6),-.4,2.6*Math.sin(a*Math.PI/6)]);for(const x of[-4.6,0,4.6])for(const z of[-1,1])o.push([x,x>3?1.4:h,z]);return o.map(q=>machAt(q)())};
function machCam(){if(LITE.on||!MACH.g)return[MACH.site.x,MACH.site.z,34,.8];const[a,b,c,d]=tourSpace(),L=machPts(),A=machAz()+MCA,D=Math.max(...[-MDR,0,MDR].map(f=>fitPts(L,MCP,A+f,a,b,c,d)[2])),q=fitPts(L,MCP,A,a,b,c,d,D*1.02);MACH.dr=0;MACH.dv=0;return q}
// while the words are up, the view drifts slowly from side to side; it stops when the visitor takes hold of the map
const _mup=new THREE.Vector3(0,1,0);
function machDrift(dt){if(!MACH.g||LITE.on||RM()||TOUR.i<0||!FX.V||FX.V.camK!=='mach'||tween||FX.q||TOUR.moved)return;const go=SAY.on&&!SAY.bye?1:0;MACH.dv=(MACH.dv||0)+(go-(MACH.dv||0))*Math.min(1,dt*1.2);const a0=MDR*Math.sin(MACH.dr||0);MACH.dr=(MACH.dr||0)+dt*.24*MACH.dv;
 camera.position.sub(controls.target).applyAxisAngle(_mup,MDR*Math.sin(MACH.dr)-a0).add(controls.target);camera.lookAt(controls.target)}
// where the model is on the screen, so the pop-out can keep clear of it
function machRect(){let q=[1e9,1e9,-1e9,-1e9];for(const p of machPts()){const[a,b]=tXY(p);q=[Math.min(q[0],a),Math.min(q[1],b),Math.max(q[2],a),Math.max(q[3],b)]}return q}
function machPick(k){TOUR.mk=k;MACH.lv=0;MACH.run=0;MACH.t=0;MACH.site=TOUR.site=machSite(k)}
function machSet(lv){MACH.lv=lv;LITE.dirty=true;tourText(true);sayNew(4)}
// the words that depend on the source
const machWhy=s=>TOUR.srcS===s?'the one you tapped':TOUR.srcC===s?`the ${siteBig(s,TOUR.mk)} you just saw`:(s.out||0)>20?`the ${s.cl?`group of ${TOUR.mk==='sol'?'solar':'wind'} farms`:{gas:'gas station',bio:'biomass station',nuc:'nuclear station',hyd:'hydro station',wind:'wind farm',sol:'solar site'}[TOUR.mk]} making the most ${tWhen()}`:s.cl?`one of the biggest groups of ${TOUR.mk==='sol'?'solar':'wind'} farms`:'one of the biggest';
const machRow=()=>`<div class="tsrc mini six" role="group" aria-label="Choose a source to see inside">${MKEYS.map(k=>`<button type="button" id="m-${k}" data-mk="${k}" aria-pressed="${k===TOUR.mk}" title="${SRCS[k][0]}"><img src="${srcImg(k)}" alt=""><span class="nm">${SRCS[k][0]}</span></button>`).join('')}</div>`;
const machLv=()=>`<div class="tseg" role="group" aria-label="${{wind:'Wind',sol:'Sunshine',hyd:'Water gate'}[TOUR.mk]||'Power'}">${MACHS[TOUR.mk].lv.map((n,i)=>`<button type="button" id="l-${i}" data-lv="${i}" aria-pressed="${i===MACH.lv}">${n}</button>`).join('')}</div>`;
function machMade(){const m=MACHS[TOUR.mk],s=MACH.site,f=m.f[MACH.lv];return f?`Example: at this setting, ${esc(s.name)} could boil <b>${kettles(s.mw*f)} kettles</b> at once.`:TOUR.mk==='wind'?'No wind, no power.':TOUR.mk==='sol'?'No light, no power.':'Nothing turns, so there’s no power.'}
