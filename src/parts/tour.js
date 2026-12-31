/* ---------- Your power's journey (v5, "The map is the journey"): where the electricity for your kettle comes from, and how it gets home.
   There's no card and no Next button. The visitor touches something on the map (a glowing button, #thot, or a choice in the pop-out),
   the map answers, and then a pop-out (#tsay) beside the thing says what happened. The strip #tour only moves between scenes.
   Fuel pins show each source on the map; what each scene lights up fades out before the camera moves and the next fades in after.
   Household comparisons use Ofgem's typical household figure: 2,500 kWh of electricity a year (from July 2026),
   an average of about 285 watts; a kettle is taken as 3 kW. */
const TOUR={i:-1,k:0,more:false,ph:0,rsv:0,far:0,ret:null,street:[8,0],site:null,moved:false,last:0,freq:null,fqAt:0,sim:null,ring:null,ringS:0,streams:null,html:'',town:null,guess:null,src:null,fill:1,app:null,pin:null,l0:null,srcC:null,late:0,taught:0};
// the kitchen, at the start and at the end
const tKit=()=>TOUR.i>=0&&!!TOUR_STEPS[TOUR.i].kit;
const HOME_W=2500e3/8760;   // watts, a typical home's average use
const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmtN=n=>n>=1e6?`${(n/1e6).toFixed(n>=1e7?0:1)} million`:n>=1e3?`${Math.round(n/1e3).toLocaleString('en-GB')},000`:String(Math.round(n));
const homes=mw=>fmtN(mw*1e6/HOME_W),kettles=mw=>fmtN(mw*1e6/3000);
const tGW=mw=>`${gw(Math.abs(mw))} GW`;
// an animated figure: the screen shows it counting up, screen readers get the final value once
const cnt=mw=>`<b><span class="cnt" aria-hidden="true" data-v="${(Math.abs(mw)/1000).toFixed(1)}">${gw(Math.abs(mw))}</span><span aria-hidden="true"> GW</span><span class="vh">${tGW(mw)}</span></b>`;
const tGen=()=>{const bt=R.byType||{};return order.reduce((a,k)=>a+Math.max(0,bt[k]||0),0)||1};
const tPct=mw=>Math.round(Math.max(0,mw)/tGen()*100);
// " now" after a figure, or nothing when the figures are from earlier or made up
// older figures are talked about in the past
const tIs=()=>isPast()?'was':'is',tAre=()=>isPast()?'were':'are',tTheyre=()=>isPast()?'they were':'they’re',tMaking=()=>isPast()?'which was making':'making';
const orNow=()=>state.scen==='live'&&!isPast()?' now':'';
const tWhen=()=>state.scen==='live'?(isPast()?`at ${dataAt()}`:'right now'):'in this what-if';
const tWhenC=()=>{const w=tWhen();return w[0].toUpperCase()+w.slice(1)};
const tTop=t=>SITES.filter(s=>s.t===t&&s.status!=='build'&&s.status!=='closed').sort((a,b)=>(Math.abs(b.out||0)-Math.abs(a.out||0))||(b.mw-a.mw))[0];
const tSite=n=>SITES.find(s=>s.name===n);
const tB=k=>(R.byType||{})[k]||0;
// the live mix, with onshore and offshore wind together
function tMix(){const bt=R.byType||{},c={wind:Math.max(0,bt.off||0)+Math.max(0,bt.on||0)};for(const k of['nuc','gas','sol','hyd','bio','ic','oth'])c[k]=Math.max(0,bt[k]||0);
 const tot=Object.values(c).reduce((a,b)=>a+b,0)||1,nm={wind:'Wind',nuc:'Nuclear',gas:'Gas',sol:'Solar',hyd:'Hydro',bio:'Biomass',ic:'Imports',oth:'Other'},col=k=>k==='wind'?TYPES.off.c:META[k].c;
 return Object.keys(c).filter(k=>c[k]>0).sort((a,b)=>c[b]-c[a]).map(k=>({k,n:nm[k],v:c[k],p:c[k]/tot,c:col(k)}))}

/* ---------- small pictures for the card ---------- */
const LADDER=[['Generator','about 20,000 V'],['Transmission','400,000 V'],['Transmission','275,000 V'],['Regional','132,000 V'],['Local','33,000 V'],['Street','11,000 V'],['Your sockets','230 V']];
function vLadder(on,fade=[]){return`<ol class="tvis tlad" aria-label="Voltage steps">${LADDER.map(([a,b],k)=>`<li class="${on.includes(k)?'on':fade.includes(k)?'fade':''}"${on.includes(k)?' aria-current="step"':''}><span>${a}</span><b>${b}</b></li>`).join('')}</ol>`}
// the beat has its own clock: if its readings stop coming, the last one stops being called live
const fqOld=()=>!!TOUR.freq&&Date.now()-Date.parse(TOUR.freq.at)>=NOW_FOR;
function vFreq(k=0){const f=TOUR.freq,test=k>0,v=test?TOUR.sim??50:f?f.v:50,a=clamp((v-50)/.5,-1,1)*80,arc=(a0,a1)=>{const p=t=>[60+46*Math.sin(t*Math.PI/180),62-46*Math.cos(t*Math.PI/180)];const[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${x0.toFixed(1)} ${y0.toFixed(1)}A46 46 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`};
 return`<div class="tvis tfq"><svg viewBox="0 0 120 74" width="112" height="69" role="img" aria-label="${test?`Dial for the kettle test, a simplified example: the beat ${k===1?'falls from 50':'climbs from '+FQ_AT[1]} to ${FQ_AT[k]} hertz`:`Grid frequency ${v.toFixed(2)} hertz`}. The normal range is 49.8 to 50.2 hertz">
  <path d="${arc(-80,80)}" fill="none" stroke="rgba(127,140,150,.3)" stroke-width="9"/><path d="${arc(-32,32)}" fill="none" stroke="#3fb37a" stroke-width="9"/>
  <line id="fqNeedle" x1="60" y1="62" x2="60" y2="18" transform="rotate(${a.toFixed(1)} 60 62)" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="62" r="4" fill="currentColor"/>
  <text x="8" y="72" class="tdu">49.5</text><text x="112" y="72" text-anchor="end" class="tdu">50.5</text></svg>
  <div><p class="tbig"${test?' aria-hidden="true"':''}><span id="fqVal">${v.toFixed(2)}</span> <small>Hz</small></p><p class="mute">${test?'Simplified example, not live':f?`${fqOld()?'From Elexon at':'Live from Elexon,'} ${ukTime(f.at)}`:'Typical value'}</p></div></div>`}
const KETTLE='<path d="M7 9h13l2 13H5z"/><path d="M20 11c4 0 5 5 1 8" fill="none" stroke-width="2.2"/><path d="M9 9V7a4.5 4.5 0 0 1 9 0v2" fill="none" stroke-width="2"/><path d="M6 12 1 9"/>';
function vKettles(){const M=tMix(),n=M.map(m=>({...m,q:m.p*10,f:Math.floor(m.p*10)}));let left=10-n.reduce((a,m)=>a+m.f,0);
 n.slice().sort((a,b)=>(b.q-b.f)-(a.q-a.f)).forEach(m=>{if(left>0){m.f++;left--}});const K=n.filter(m=>m.f>0).flatMap(m=>Array(m.f).fill(m));
 return`<div class="tvis tket" role="img" aria-label="Of every 10 kettles boiled${orNow()}: ${n.filter(m=>m.f).map(m=>`${m.f} ${m.n.toLowerCase()}`).join(', ')}">${K.map((m,i)=>`<svg viewBox="0 0 26 26" style="--k:${i}"><g fill="${m.c}" stroke="${m.c}">${KETTLE}</g></svg>`).join('')}</div>
  <ul class="tkey">${n.filter(m=>m.f).map(m=>`<li><svg viewBox="0 0 26 26" width="16" height="16" aria-hidden="true"><g fill="${m.c}" stroke="${m.c}">${KETTLE}</g></svg>${m.n} ${Math.round(m.p*100)}%</li>`).join('')}</ul>`}

/* ---------- lines lit up on the map ---------- */
let _lineOf=null;const _hl=new THREE.Color(),_hl2=new THREE.Color(),_hl3=new THREE.Color(0x4fd6ff),_dim=new THREE.Color();
function lineOf(p){if(!_lineOf){_lineOf=new Map();for(const l of lines)for(const q of l.parts)_lineOf.set(q,l)}return _lineOf.get(p)}
const HL={
 net:()=>p=>{const l=lineOf(p);return!l?_dim.copy(p.col).multiplyScalar(.15):l.kv==='HVDC'&&!l.planned?_hl3:l.kv===400?_hl:l.kv===275?_hl2:_dim.copy(p.col).multiplyScalar(.2)},
 ics:()=>p=>_dim.copy(p.col).multiplyScalar(.15),
 route:()=>p=>RIDE.L.has(lineOf(p))?_hl:_dim.copy(p.col).multiplyScalar(.3)};

// thick glowing tubes over the selected lines, with pulses running the way the power flows
const GLOW={m:null,t:null,p:{value:.7},a:{value:0},mix:{value:0},w:{value:1}};   // w: tubes slim down as the camera moves in, so they never swallow the map; a: fades it in and out; p: brightness of the shared pulse; mix: 0 dots run along the lines, 1 they pulse together
const CABLE_PINK='#ff5fae';
function tourGlow(pick,w=1){if(GLOW.m){scene.remove(GLOW.m);GLOW.m.geometry.dispose();GLOW.m=null}if(!pick)return;const G=[];
 for(const l of pick.extra?[...lines,...pick.extra]:lines){const c=pick(l);if(!c||l.planned)continue;const dc=l.mode==='dc';if(dc&&!l.poly)continue;const n=Math.max(8,Math.ceil(l.len*2)),H=l.kv===400?1.0:.75,pts=[];
  if(dc){// undersea: follow the cable's route just above the water
   const P0=l.poly,seg=[];let tot=0;for(let i=1;i<P0.length;i++){const d=Math.hypot(P0[i][0]-P0[i-1][0],P0[i][1]-P0[i-1][1]);seg.push(d);tot+=d}
   for(let i=0;i<=n;i++){let d=tot*i/n,j=0;while(j<seg.length-1&&d>seg[j]){d-=seg[j];j++}const f=seg[j]?Math.min(1,d/seg[j]):0,x=P0[j][0]+(P0[j+1][0]-P0[j][0])*f,z=P0[j][1]+(P0[j+1][1]-P0[j][1])*f;pts.push(new THREE.Vector3(x,Math.max(0,groundY(x,z))+.35,z))}}
  else for(let i=0;i<=n;i++){const f=i/n,x=l.a.x+(l.b.x-l.a.x)*f,z=l.a.z+(l.b.z-l.a.z)*f;pts.push(new THREE.Vector3(x,groundY(x,z)+H*(.55+.45*Math.sin(Math.PI*Math.min(1,f*8,(1-f)*8)/2)),z))}
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*2,(l.ic?.24:l.ride?.13:dc?.16:l.kv===400?.13:.1)*w,6,false),N=g.attributes.position.count,col=new Float32Array(N*3),aux=new Float32Array(N*2),rad=new Float32Array(N).fill((l.ic?.24:l.ride?.13:dc?.16:l.kv===400?.13:.1)*w),cc=new THREE.Color(c);
  for(let i=0;i<N;i++){col.set([cc.r,cc.g,cc.b],i*3);aux[i*2]=l.len/1.4;aux[i*2+1]=(pick.dir?pick.dir(l):l.flow<0?-1:1);g.attributes.uv.setY(i,dc?1:0)}g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aux',new THREE.BufferAttribute(aux,2));g.setAttribute('rad',new THREE.BufferAttribute(rad,1));G.push(g)}
 if(!G.length)return;GLOW.t=GLOW.t||{value:0};
 // merge, keeping the attributes the glow needs
 const A={position:3,normal:3,uv:2,color:3,aux:2,rad:1},out={},idx=[];let nv=0;for(const k in A)out[k]=[];
 for(const g of G){for(const k in A)out[k].push(g.attributes[k].array);const ix=g.index.array;for(let i=0;i<ix.length;i++)idx.push(ix[i]+nv);nv+=g.attributes.position.count;g.dispose()}
 const MG=new THREE.BufferGeometry();for(const k in A){const L=out[k].reduce((a,b)=>a+b.length,0),arr=new Float32Array(L);let o=0;for(const a of out[k]){arr.set(a,o);o+=a.length}MG.setAttribute(k,new THREE.BufferAttribute(arr,A[k]))}
 MG.setIndex(nv>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));
 GLOW.m=new THREE.Mesh(MG,new THREE.ShaderMaterial({uniforms:{uT:GLOW.t,uP:GLOW.p,uA:GLOW.a,uM:GLOW.mix,uW:GLOW.w},transparent:true,depthWrite:false,blending:pick.solid?THREE.NormalBlending:THREE.AdditiveBlending,
  vertexShader:`uniform float uW;attribute vec3 color;attribute vec2 aux;attribute float rad;varying vec3 vC;varying float vX,vS;void main(){vC=color;vS=uv.y;vX=uv.x*aux.x*aux.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*rad*(uW-1.),1.);}`,
  fragmentShader:`uniform float uT,uP,uA,uM;varying vec3 vC;varying float vX,vS;void main(){
   // the shared pulse: every line brightens and dims together; direct-current cables stay steady
   float b=vS>.5?.6:uP;vec4 q=vec4(vC*(.3+.95*b),.45+.5*b);
   float s=fract(vX-uT*.9);float p=smoothstep(.55,1.,s);vec4 f=vec4(vC*(${pick.solid?'.92+.6*p':'.7+1.2*p'}),${pick.solid?'.95+.05*p':'.7+.3*p'});
   gl_FragColor=mix(f,q,uM);gl_FragColor.a*=uA;}`}));
 GLOW.m.frustumCulled=false;GLOW.m.renderOrder=3;GLOW.m.material.depthTest=!VEIL.t;scene.add(GLOW.m)}
const GLOWS={net:()=>{const f=l=>l.ic?CABLE_PINK:l.kv==='HVDC'?'#4fd6ff':l.kv===400?'#ffd34d':l.kv===275?'#ff9a3c':null;f.extra=tIcLines();return f},ics:()=>{const f=l=>l.ic?CABLE_PINK:null;f.extra=tIcLines();return f},
 route:()=>{const f=l=>l.ride?srcCol(RIDE.k):RIDE.L.has(l)?'#ffd34d':null;f.extra=rideLink();f.dir=l=>RIDE.L.get(l)||1;return f}};

/* ---------- the stops ----------
   cam: [x, z, distance, tilt from straight down, turn (0 = north up), height looked at]. Wide shots pull back on phones. */
const ISO=Math.PI/4,ISW=-Math.PI/4,ISOP=.95,PH=()=>innerHeight>innerWidth;   // ISO looks from the south-east, ISW from the south-west
// the long view: from Land's End towards John o' Groats (south-south-west to north-north-east), so the fuel pins stand up
const ISSW=()=>{const[a,b]=P(-5.71,50.07),[c,d]=P(-3.07,58.64);return-Math.atan2(c-a,b-d)};
const MAJOR=new Set(['London','Birmingham','Manchester','Glasgow','Edinburgh','Cardiff','Belfast']);
const tKey=K=>`<ul class="tkey tlines">${K.map(([c,t])=>`<li>${`<i style="background:${c}"></i>`}${t}</li>`).join('')}</ul>`;
const _pins={},_pcan={},pinCan=(k,c,r='')=>_pcan[k+c+r]||(_pcan[k+c+r]=pinTex(k,c,r).image),pinImg=(k,c,r='')=>_pins[k+c+r]||(_pins[k+c+r]=pinCan(k,c,r).toDataURL());
let tWindCol=TYPES.off.c;
function tCountries(){const C={};for(const s of SITES.filter(s=>s.t==='ic'&&s.status!=='build'&&s.status!=='closed'&&s.country))C[s.country]=(C[s.country]||0)+(s.out||0);
 return Object.entries(C).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))}
function tScotWind(){return SITES.filter(s=>(s.t==='off'||s.t==='on')&&SCOT.has(s.n)).reduce((a,s)=>a+Math.max(0,s.out||0),0)}
// pick a named station if it's running, otherwise the busiest running one of that kind
const tPick=(n,t)=>{const s=tSite(n);return s&&(s.out||0)>20?s:tTop(t)||s};
// the middle of what's actually drawn for a solar farm (panels are skipped where the ground isn't suitable)
function tCentre(s){if(s.t!=='sol')return[s.x,s.z];if(s._c)return s._c;let g=null;scene.traverse(o=>{if(!g&&o.userData&&o.userData.site===s&&o.parent)g=o.parent});
 if(!g)return[s.x,s.z];g.updateMatrixWorld(true);const b=new THREE.Box3(),t=new THREE.Box3();for(const c of g.children){if(c.userData&&c.userData.site)continue;t.setFromObject(c);if(!t.isEmpty())b.union(t)}
 if(b.isEmpty())return[s.x,s.z];const v=b.getCenter(new THREE.Vector3());return s._c=[v.x,v.z]}
const tOf=(s,n)=>s&&s.name===n;
// by the time of the figures, not the clock: ones from before dawn may still be on show after it
const tDay=()=>sunK(state.scen==='live'?new Date((VIEW||LIVE).at):new Date())>.08;
const tBat=()=>{const n=typeof batNational==='function'?batNational():null;return n==null?'':Math.abs(n)<50?'nearly idle':n>0?`sending out ${cnt(n)}`:`charging with ${cnt(n)}`};
// undersea links to other countries, for the glow
const tIcLines=()=>SITES.filter(s=>s.t==='ic'&&s.status!=='build'&&s.status!=='closed'&&s.cx!=null).map(s=>({ic:1,mode:'dc',poly:[[s.cx,s.cz],[s.x,s.z]],len:Math.hypot(s.x-s.cx,s.z-s.cz),flow:(s.out||0)>=0?1:-1,kv:'IC'}));
const tNPS=()=>!VIEW&&state.scen==='live'&&R.hy?R.hy.nps:null;
const tCI=()=>{if(state.scen!=='live'||typeof CI==='undefined'||!CI)return null;try{return ciNow()}catch(e){return null}};
// places for the labels: a station, a point on a hero station's own model, or a point in the example street (both in Blender units)
const atSite=(s,h=.9)=>()=>{const[x,z]=tCentre(s);return[x,Math.max(0,groundY(x,z))+h,z]};
const atHero=(s,x,y,z)=>()=>{s.group.updateMatrixWorld(true);const v=s.group.localToWorld(new THREE.Vector3(x*.001*s.sc,z*.001*s.sc+.031,-y*.001*s.sc));return[v.x,v.y,v.z]};
const atHome=(x,y,z)=>()=>[HOME.x+x*.001*HOME.sc,HOME.y+z*.001*HOME.sc,HOME.z-y*.001*HOME.sc];
const atMap=(x,z)=>()=>[x,Math.max(0,groundY(x,z))+.6,z];
const midLine=l=>{const p=l.poly;if(p){const[a,b]=p[Math.floor(p.length/2)];return atMap(a,b)}return atMap((l.a.x+l.b.x)/2,(l.a.z+l.b.z)/2)};
const tNow=s=>(s.out||0)>=20?`Making ${tGW(s.out)} ${tWhen()}`:s.status==='build'||s.status==='closed'?`Not generating ${tWhen()}`:offNow(s)&&!/^Not/.test(offNow(s))?offNow(s):knownOut(s)?`Not generating ${tWhen()}`:`About ${fmt(Math.max(0,s.out||0))} MW (our estimate)`;
const tBig=()=>SITES.filter(s=>s.status!=='build'&&s.status!=='closed'&&!s.cl&&s.t!=='ic'&&s.t!=='bat'&&s.out>=100).sort((a,b)=>b.out-a.out)[0];
const tHz=f=>f.v.toFixed(2)+' Hz';
const tList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
// "44% gas, 21% wind": the two biggest sources running now
const tTop2=()=>tMix().filter(m=>m.k!=='oth').slice(0,2).map(m=>`<b>${Math.round(m.p*100)}% ${m.n.toLowerCase()}</b>`).join(', ');
// every source's pin, name and share, biggest first: the key to the pins' and streams' colours
function vMixKey(){return`<ul class="tkey tpins">${tMix().filter(m=>m.p>=.01).map(m=>`<li><img src="${pinImg(m.k,m.c)}" alt="" width="16" height="20">${m.n} <b>${Math.round(m.p*100)}%</b></li>`).join('')}</ul>`}
// what each light's colour means, in a line or two
// the lights: 2,000 of them, shared over the stations sending power out. Every kind of source sending any gets at least five together, enough for one to show on the flat map, which draws every fifth.
// The key is made from the same list, so it names each colour that's there and no other
const kindOf=s=>s.t==='on'||s.t==='off'?'wind':s.t;
function lightMix(){const src=SITES.filter(s=>(s.out||0)>20&&s.status!=='build'&&s.status!=='closed'),tot=src.reduce((a,s)=>a+s.out,0)||1,top={};let acc=0,k=0;
 for(const s of src){const q=kindOf(s);if(!top[q]||s.out>top[q].out)top[q]=s}
 const L=src.map(s=>{acc+=s.out/tot*2000;const n=Math.round(acc)-k;k+=n;return[s,top[kindOf(s)]===s?Math.max(5,n):n]});return{L,K:Object.keys(top)}}
function vFlow(){const K=TOUR.streams&&FX.cur.streams?TOUR.streams.K:lightMix().K,M=tMix().map(m=>m.k);
 return`<ul class="tkey tflow" aria-label="What the colours mean">${K.slice().sort((a,b)=>(M.indexOf(a)+1||99)-(M.indexOf(b)+1||99)).map(k=>`<li><i style="background:${srcCol(k)}"></i>${k==='bat'?'Batteries':k==='ic'?'Imports':SRCS[k][0]}</li>`).join('')}</ul>`}
const VOLTS=['400,000','132,000','33,000','11,000','230'];
function vVolts(on){return`<ol class="tvis tvolt" aria-label="Voltage steps, in volts">${VOLTS.map((v,k)=>`<li class="${on.includes(k)?'on':''}"${on.includes(k)?' aria-current="step"':''}>${v}</li>`).join('')}</ol>`}
// what the last day did to gas, for scene 3's caption
function dayGas(){const H=DAY.H;if(!H)return null;const g=[...Array(H.n)].map((_,i)=>{const t=H.t0+i*H.step,F=natFuel(natWhen(t)??t);return(F.CCGT||0)+(F.OCGT||0)});return[Math.min(...g),Math.max(...g)]}
const SRC=['off','on','nuc','gas','sol','hyd','bio','oth','ic'];
// where the kettle stands in the kitchen, in the model's units (as KET in tools/blender/street.py)
const KETP=[HOUSE_X[3]+12,89,34];
// where the kettle glows: in the kitchen, or on the 2D map (which has no kitchen) on the visitor's own town
const ketAt=()=>{if(!LITE.on)return atHome(...KETP)();const[x,z]=TOUR.town?P(TOUR.town[1],TOUR.town[2]):[HOME.x,HOME.z];return[x,0,z]};
/* ---------- the sources, as the journey names them ---------- */
const SRCS={gas:['Gas','It can be turned up and down, so it often fills the gaps other sources leave.'],
 wind:['Wind','From wind farms on land and out at sea. How much they make follows the weather.'],
 nuc:['Nuclear','It runs day and night at a steady rate.'],
 sol:['Solar','From solar farms and rooftop panels. They only work in daylight, and their figure is an estimate.'],
 hyd:['Hydro','Falling water. Some of it was pumped uphill earlier, when power was plentiful.'],
 bio:['Biomass','Made by burning wood pellets and other plant matter.'],
 ic:['Abroad','Power made in neighbouring countries, arriving through cables under the sea.'],
 oth:['Other','Mostly big batteries giving back power they stored earlier, with some small generators. Elexon, which publishes the figures, counts them together, so there are no pins to show.']};
const SRC_N={gas:'the gas power stations',wind:'the wind farms',nuc:'the nuclear power stations',sol:'the solar farms',hyd:'the hydro stations',bio:'the biomass stations',ic:'the cables from abroad'};
const SRC_ONE={gas:'a big gas power station',wind:'a big wind farm',nuc:'a nuclear power station',sol:'a solar site',hyd:'a hydro station',bio:'a biomass station',ic:'a cable from abroad'};
const srcCol=k=>k==='wind'?tWindCol:(META[k]||TYPES[k]).c,srcImg=k=>pinImg(k,srcCol(k)),srcP=k=>{const m=tMix().find(m=>m.k===k);return m?Math.round(m.p*100):0};
const srcName=k=>k==='ic'?'power from abroad':SRCS[k][0].toLowerCase(),capF=t=>t[0].toUpperCase()+t.slice(1);
// big stations report their own output; the rest are our share-out of the national total, so say which
const tEst=s=>/stimate/.test(TV_SRC(s))?' (our estimate)':'';
const tTopK=()=>{const m=tMix().find(m=>m.k!=='oth');return m?m.k:'gas'};
// the biggest pins in words, for anyone who can't see their size
const srcVh=k=>{const L=SITES.filter(s=>s.status!=='build'&&s.status!=='closed'&&(k==='wind'?s.t==='off'||s.t==='on':s.t===k)&&(s.out||0)>=100).sort((a,b)=>b.out-a.out).slice(0,3);return L.length?`<span class="vh"> The biggest${orNow()}: ${tList(L.map(s=>`${esc(s.name)}, ${tGW(s.out)}`))}.</span>`:''};
const srcTop=k=>{const L=SITES.filter(s=>s.status!=='build'&&s.status!=='closed'&&(k==='wind'?s.t==='off'||s.t==='on':s.t===k)).sort((a,b)=>(b.out||0)-(a.out||0));return L[0]};
// a big station of that kind near the visitor's town, so both fit in a close view, but not right beside it, so the glowing pin doesn't sit on top of it
const srcFar=k=>{const[x,z]=tourTo(),L=SITES.filter(s=>s.status!=='build'&&s.status!=='closed'&&(s.out||0)>100&&(k==='wind'?s.t==='off'||s.t==='on':s.t===k)).sort((a,b)=>b.out-a.out);const d=s=>Math.hypot(s.x-x,s.z-z);return L.find(s=>d(s)>7&&d(s)<20)||L.filter(s=>d(s)>7).sort((a,b)=>d(a)-d(b))[0]||L[0]||srcTop(k)};
// the glowing pin in scene 2: chosen once, so new figures don't move it while it's on the screen, unless another source takes the lead (see tourTick)
const tPin=()=>{if(!TOUR.pin)TOUR.pin={k:tTopK(),s:srcFar(tTopK())};return TOUR.pin};
// what scene 3 is looking at: the station that was tapped, or a big one of that kind near the visitor's town
const srcAt=()=>TOUR.srcS||TOUR.srcC||srcFar(TOUR.src);
const lnT0=()=>TOUR.l0||(TOUR.l0=lnTop());
const pinTop=s=>()=>[s.x,Math.max(0,groundY(s.x,s.z)),s.z];
const srcBtns=(at,sel,pc)=>`<div class="tsrc${pc?' mini':''}" role="group" aria-label="${pc?'Sources':'Your guess'}">${['gas','wind','nuc','sol','hyd','bio','ic',pc?'oth':''].map(k=>`<button type="button" ${k?`id="s-${k}" `:''}data-${at}="${k||'none'}"${pc?` aria-pressed="${k===sel}"`:''}>${k?`<img src="${srcImg(k)}" alt=""><span${pc?' class="nm"':''}>${SRCS[k][0]}</span>`:'<span class="tns" aria-hidden="true">?</span>Not sure'}${pc?(k==='sol'&&noSol()?'<span><span aria-hidden="true">–</span><span class="vh">no figure</span></span>':`<span>${srcP(k)}%</span>`):''}</button>`).join('')}</div>`;
/* ---------- the scenes ----------
   Each has one or more moments (B). A moment can change anything its scene sets.
   t: the words; hd: a heading; v: something in the pop-out to choose or look at; at: the map point it's about;
   act: the thing on the map to touch {at, label, ic: an icon}; go: otherwise, the button that carries on (null: a choice in v does); do: what either does (the next moment);
   ask: the learn-more question and its answer (null for none); pick: pins can be tapped; L: small labels [where, name, one line, 1 if on a pin];
   camK, cam: the camera view (moments with the same camK share one, so the map stays still); pins, glow, streams, ring, veil: what lights up on the map; fill: the mix bar fills;
   m: the longer explanation, for scenes without an ask; g: words from the glossary used here. */
const CAMS={
 // the whole country: only for "See all the lines", and the opening question on the 2D map
 gb:()=>tourFit(PH()?.6:.66,PH()?ISSW():ISSW()*.6),
 // closer views, each centred on what's being talked about. Dragging the map shows the rest
 flow:()=>{const[x,z]=tourTo(),s=tPin().s;return nearFit([[x,z],[s.x,s.z],[x-(s.x-x)*.5,z-(s.z-z)*.5]],PH()?52:44,1.02,tTight()?40:20)},
 src:()=>{const s=srcAt();return nearAt(s.x,s.z,PH()?72:58)},
 lines:()=>{const p=lnPts(lnT0());return nearFit(p.map(q=>[q[0],q[2]]),PH()?52:42)},
 day:()=>nearAt(...P(-1.6,53),PH()?112:92,.88),
 beat:()=>{const s=tSite('Dinorwig'),[x,z]=P(-1.2,53.6),[u,v]=P(-2.2,52.4);return nearFit([[s.x,s.z],[x,z],[u,v]],PH()?72:58)},
 ride:()=>nearAt(RIDE.site.x,RIDE.site.z,PH()?52:42),rideEnd:()=>rideEndCam(),
 kettle:()=>LITE.on&&!TOUR.i&&!TOUR.k?CAMS.gb():LITE.on&&TOUR.town?(q=>[q[0],q[2],...CAMS.kettle0().slice(2)])(ketAt()):CAMS.kettle0(),
 kettle0:()=>[HOME.x+KETP[0]*.001*HOME.sc,HOME.z-.08*HOME.sc,(PH()?.36:tourLow()?.26:.3)*HOME.sc,1.25,.3,HOME.y+.034*HOME.sc],
 gsp:()=>[HOME.x-1.03,HOME.z-.36,PH()?3.5:2.9,ISOP,ISO,HOME.y+.12],
 street:()=>[HOME.x-.3,HOME.z-.12,PH()?3.9:3.1,ISOP,ISW,HOME.y+.05],
 prim:()=>atCam(-640,180,PH()?1.9:1.6,.95,ISW*.5,60),box:()=>atCam(-330,20,PH()?.8:.62,1.05,.35,24),meter:()=>atCam(HOUSE_X[3]-46,30,PH()?.42:.34,1.2,.3,34),
 line:()=>lineCam(),ctry:()=>ctryCam(),mach:()=>machCam()};
// a view of a point in the example street, in the model's units
const atCam=(x,y,d,p,az,h)=>[HOME.x+x*.001*HOME.sc,HOME.z-y*.001*HOME.sc,d*HOME.sc,p,az,HOME.y+h*.001*HOME.sc];
// a battery site near the middle of that view, to name in the kettle test
const tBatS=()=>{const[x,z]=P(-1.7,53);return SITES.filter(s=>s.t==='bat'&&s.status!=='build'&&s.status!=='closed').sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]};
const BOLT='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13 2 5 14h6l-1 8 9-13h-6z"/></svg>';
const TOUR_STEPS=[
 {h:'Your kettle, your guess',camK:'kettle',kit:true,nofig:true,g:['power','grid','energy'],
  B:[{at:()=>null,go:null,nud:()=>TOUR.town?'Pick one to carry on':'Type your town, or use the example street',hd:()=>TOUR.town&&!TOUR.ask?`Is your kettle still in ${esc(tTown())}?`:'Where’s your kettle?',
    t:()=>TOUR.town&&!TOUR.ask?`That’s the town you chose last time.`:`Choose a town and follow the power that boils your kettle.`,v:vTown,
    ask:['Does my town change the answer?',()=>`<p>Only a little. This journey uses the mix for Great Britain as a whole. The mix near you can be different. Your town shows where the power is heading on the map.</p><p>Northern Ireland is different: it shares a separate grid with Ireland.</p><p>Your choice is kept in this browser only.</p>`]},
   {apps:true,hd:()=>TOUR.app?APPL[TOUR.app].n:'',t:()=>TOUR.app?`${APPL[TOUR.app].t}</p><p class="tsrcn">${TOUR.app==='phone'?'It depends on the phone.':APPL_SRC}`:TOUR.town?`Let’s say this kitchen is in <b>${esc(tTown())}</b>. Tap the kettle to switch it on.`:LITE.on?`Say your kitchen is here. Tap the kettle to switch it on.`:`This is your kitchen. Tap the kettle to switch it on.`,at:()=>TOUR.app&&!LITE.on?atHome(...APPL[TOUR.app].at)():null,v:vApps,
    act:{label:'Switch the kettle on',at:ketAt,ic2:()=>`<svg viewBox="0 0 26 26"><g fill="currentColor" stroke="currentColor">${KETTLE}</g></svg>`},
    ask:['How much power does a kettle need?',()=>`<p>About 3,000 watts while it boils. That’s around ten times what a typical home uses on average.</p><p>It needs all of it the moment you press the switch. So somewhere, right then, something has to be making that much more electricity.</p>`]},
   {t:()=>`It’s on. So what’s boiling it? Tap the source you think ${tIs()} making the most electricity ${tWhen()}.`,v:()=>srcBtns('guess'),at:ketAt,go:null,ask:null}]},
 {h:'It comes from everywhere',camK:'flow',streams:true,fill:true,/* room for the longest names with every source making something: fits.js */low:()=>tTight()?288:innerWidth<388?392:376,g:['power','grid'],
  B:[{at:()=>{const[x,z]=tourTo();return[x,Math.max(0,groundY(x,z)),z]},
    hd:()=>{const k=tTopK(),g=TOUR.guess&&TOUR.guess!=='none'?TOUR.guess:null,/* earlier figures: the step before gave the time, and the date too would make a phone's card scroll */p=isPast(),w=p?'':' '+tWhen(),n=srcName(k);return`<img src="${srcImg(k)}" alt="">${g===k?`You’re right: ${p?'it was':'it’s'} ${n}${w}`:g?`Not quite: ${p?'it was':'it’s'} ${n}${w}`:`${p?'It was':'It’s'} mostly ${n}${w}`.replace('mostly ',srcP(k)>50?'mostly ':'')}`},
    t:()=>{const{k,s}=tPin(),g=TOUR.guess&&TOUR.guess!=='none'&&TOUR.guess!==k?TOUR.guess:null,of=tNI()?'Britain’s':'our';
     return`${g?`${g==='sol'&&noSol()?`There’s no solar figure ${isPast()?'for that time':'just now'}`:`${capF(srcName(g))} ${tIs()} making ${srcP(g)?`${srcP(g)}%`:'almost nothing'}`}. `:''}${capF(srcName(k))} ${tIs()} making the most: ${g?`${srcP(k)}%`:`${srcP(k)}% of ${of} electricity`}.</p><p>The moving lights are electricity from every source, heading for ${TOUR.town&&!tNI()?`<b>${esc(tTown())}</b>`:'the example street'}. It’s a picture, not a route${tNI()?`. ${esc(tTown())} is on a separate grid, shared with Ireland, which this map can’t show live`:`: it all joins one shared grid, so your kettle gets some of everything`}.${tTight()?'':`</p><p>The glowing pin is <b>${esc(s.name)}</b>, ${s.cl?`a group of ${k==='sol'?'solar':'wind'} farms`:SRC_ONE[k]}.`}`},v:vFlow,
    tags:()=>{const[x,z]=tourTo(),t=TOUR.town&&!tNI()?tTown():'Example street';return[{t,g:t,on:1,at:[[x,Math.max(0,groundY(x,z)),z]]}]},
    act:{label:()=>`Meet the sources, starting with ${srcName(tPin().k)}`,at:()=>pinTop(tPin().s)(),ic:()=>`<img src="${srcImg(tPin().k)}" alt="">`},do:()=>{TOUR.src=tPin().k;TOUR.srcS=tPin().s;TOUR.srcN=0;tourNext()},
    ask:['Is it really a mix?',()=>`<p>Yes. Every power station feeds the same network, all at once. It’s like many taps filling one pool: once the water’s in, you can’t tell which tap a cupful came from.</p><p>So no kettle has its own power station. Wherever you live in Great Britain, the fairest answer is the whole mix, and it changes minute by minute.</p>${CB?'':'<p>Are the lights’ colours hard to tell apart? Turn on <b>Colour-blind-friendly colours</b> in Settings.</p>'}`]}]},
 {h:'Meet the sources',camK:'src',pins:{types:SRC,stag:1},veil:.2,g:['power','demand','capacity','interconnector'],
  B:[{pick:true,at:()=>{const k=TOUR.src;if(k==='oth')return null;const s=srcAt();return s&&(TOUR.srcS||(s.out||0)>=20)?[s.x,Math.max(0,groundY(s.x,s.z)),s.z,pinPx(s.out)+8]:null},
    hd:()=>`<img src="${srcImg(TOUR.src)}" alt="">${SRCS[TOUR.src][0]}: ${TOUR.src==='sol'&&noSol()?`no figure ${isPast()?'for that time':'just now'}`:`${srcP(TOUR.src)}% of Britain’s power`}`,
    t:()=>{const k=TOUR.src,s=TOUR.srcS;return`${k==='sol'&&noSol()?`${isPast()?'There’s no reading for that time':'The latest readings haven’t arrived'}, so the totals here leave solar out. `:srcP(k)<1&&k==='sol'&&!tDay()?`${isPast()?'It was':'It’s'} dark, so solar ${tIs()} resting. `:''}${SRCS[k][1]}${s&&TOUR.srcN?` This pin is <b>${esc(s.name)}</b>, ${isRest(s)?`${restWord(s)} ${tWhen()}`:offNow(s)?`with ${offNow(s)[0].toLowerCase()+offNow(s).slice(1)}`:`${tMaking()} ${s.out>=100?tGW(s.out):fmt(s.out)+' MW'}${tEst(s)}`}.`:''}${TOUR.srcN?'':' The bigger the pin, the more it’s making.'}${srcVh(k)}`},
    v:()=>{const k=TOUR.src,L=k==='oth'?[]:SITES.filter(s=>(k==='wind'?s.t==='off'||s.t==='on':s.t===k)&&s.status!=='build'&&s.status!=='closed'&&isRest(s)),w=[...new Set(L.map(restWord))].sort((a,b)=>(b==='resting')-(a==='resting'));return srcBtns('src',k,1)+(L.length?`<ul class="tkey trest"><li><img src="${pinImg(k,srcCol(k),1)}" alt="" width="16" height="20">${L.length} ${L.length>1?tAre():tIs()} ${w.join(' or ')} (hollow pin${L.length>1?'s':''})</li></ul>`:'')},go:()=>MKEYS.includes(TOUR.src)?'See how it’s made':'See how power is made',
    ask:['How much power is that altogether?',()=>{const s=tBig();return`<p>Great Britain ${tIs()} using about ${tGW(R.demand||0)} ${tWhen()}. That’s like ${kettles(R.demand||0)} kettles boiling at once.</p>${s?`<p>The busiest station on this map ${tIs()} ${esc(s.name)}, making about ${tGW(s.out)}${tEst(s)}: enough for ${kettles(s.out)} kettles. One gigawatt (GW) is a billion watts.</p>`:''}`}]}]},
 {h:'How it’s made',camK:'mach',hero:true,site:true,mach:true,lbl:'none',g:['power','capacity','carbon','pumped'],
  B:[{hd:()=>`<img src="${srcImg(TOUR.mk)}" alt="">Inside: ${SRCS[TOUR.mk][0].toLowerCase()}`,at:()=>machAt(MACH.ctl)(),
    t:s=>`This is <b>${esc(s.name)}</b>, ${machWhy(s)}${LITE.on?'.':'. Here’s what’s inside.'}`,v:machRow,
    act:{label:()=>MACHS[TOUR.mk].on,at:()=>LITE.on?[MACH.site.x,0,MACH.site.z]:machAt(MACH.ctl)(),ic2:()=>`<img src="${srcImg(TOUR.mk)}" alt="">`},do:()=>{MACH.lv=2;tourNext()},ask:null},
   {hd:()=>`<img src="${srcImg(TOUR.mk)}" alt="">Inside: ${SRCS[TOUR.mk][0].toLowerCase()}`,at:()=>null,low:()=>innerHeight<=700?276:0,t:()=>`${MACH.site.sub==='ps'?MACHS.hyd.ps:MACHS[TOUR.mk].t}${TOUR.mk==='wind'&&MACH.lv<2?' Try more wind.':''}</p><p class="tmade">${machMade()}`,v:()=>machLv()+machRow(),L:()=>MACHS[TOUR.mk].L.map(([p,a,b])=>[()=>machAt(MACH.at[p])(),a,b]),
    go:()=>'See how it reaches you',ask:s=>MACHS[TOUR.mk].ask}]},
 {h:'The lines that join it all up',camK:'lines',glow:'net',gw:2.4,veil:.5,lbl:'cities',g:['transmission','voltage','interconnector','hvdc','curtail'],
  B:[{at:()=>lnMid(lnT0()),t:()=>`Most power is made far from homes. These high-voltage lines join every power station, so any of them can help boil ${tNI()?'a kettle anywhere in Great Britain':'your kettle'}.</p><p>The busiest ${tWhen()} (our estimate) ${tIs()} the line from <b>${esc(lnT0().a.name)}</b> to <b>${esc(lnT0().b.name)}</b>.`,
    act:{label:()=>`The busiest line, by our estimate: ${lnName(lnT0())}`,at:()=>lnMid(lnT0()),ic:()=>`<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 2 7 22M12 2l5 20M9.8 11h4.4M8.4 17h7.2M5 7h14M6.5 11h11"/></svg>`},do:()=>{TOUR.ln=lnT0();TOUR.lnFar=0;tourNext()},ask:null},
   {camK:'line',lines:true,hl:true,low:318,at:()=>TOUR.lnFar?null:lnMid(TOUR.ln||lnTop()),hd:()=>TOUR.lnFar?'All the big lines':esc(lnName(TOUR.ln||lnTop())),tags:()=>lnTags(),
    t:()=>{if(TOUR.lnFar)return`Together they carry power from wherever it’s made to wherever it’s needed ${tWhen()}.`;const l=TOUR.ln||lnTop(),f=Math.abs(l.flow),[a,b]=l.flow>=0?[l.a,l.b]:[l.b,l.a];return`${f<20?`Almost nothing ${tIs()} flowing here`:`About ${tGW(f)} ${tIs()} flowing ${l.kv==='HVDC'?'through this undersea cable':`along this ${l.kv},000-volt line`}, from ${esc(a.name)} to ${esc(b.name)},`} ${tWhen()}${f<20?'':`: enough for ${kettles(f)} kettles`} (estimated).`},
    v:()=>(TOUR.lnFar?LNKEY([['#ffd34d','400,000 volts'],['#ff9a3c','275,000 volts'],['#4fd6ff','Undersea'],['#ff5fae','Abroad']]):'')+`<div class="tln"><button type="button" id="lnAll">${TOUR.lnFar?'Back to that line':'See all the lines'}</button><button type="button" id="lnNext">Another line</button></div>`,go:()=>'Follow the cables abroad',
    ask:['Why do we need such big lines?',()=>{const f=R.b6||0,w=tScotWind();return`<p>Because power is often made a long way from where it’s used. Much of the wind is in Scotland and out at sea, but most people live further south.</p><p>Scottish wind farms ${tAre()} making about ${tGW(w)} ${tWhen()}, and ${Math.abs(f)<50?`power crossing the border ${tIs()} roughly balanced`:`about ${tGW(f)} ${tIs()} heading ${f>0?'south to England':'north into Scotland'}`} (estimated). When the lines are full, some wind farms are paid to make less, and stations nearer the homes make more instead.</p>`}]},
   {camK:'ctry',glow:'ics',gw:3,tags:()=>icTags(),veil:.45,ctry:true,low:()=>tTight()?322:372,at:()=>ctryAt(TOUR.cty||ctryTop()),
    hd:()=>'Into and out of Britain',
    t:()=>{const ic=R.ic||0,c=TOUR.cty||ctryTop(),v=(tCountries().find(a=>a[0]===c)||[c,0])[1],n=icN(SITES.filter(s=>s.t==='ic'&&s.country===c&&s.status!=='build'&&s.status!=='closed'));
     return`Undersea cables join ${tNI()?'Britain to its':'us to our'} neighbours.<span class="tlong"> ${tWhenC()} ${tTheyre()} ${Math.abs(ic)<50?`bringing in about as much as they ${isPast()?'sent':'send'} out`:ic>0?`bringing in more than they ${isPast()?'sent':'send'} out`:`sending out more than they ${isPast()?'brought':'bring'} in`}.</span></p><p><b>${esc(ctryN(c))}</b> ${tIs()} ${Math.abs(v)<5?'neither sending nor taking power':v>0?`sending us ${tGW(v)}, about ${Math.max(1,tPct(v))}% of our power`:`taking ${tGW(v)} from us`}${n>1?`, through ${n} links`:''}.`},
    v:()=>`<div class="tcs" role="group" aria-label="Choose a country">${tCountries().map(([c,v],i)=>`<button type="button" id="c-${i}" data-cty="${esc(c)}" aria-pressed="${c===(TOUR.cty||ctryTop())}">${esc(c==='Northern Ireland'?'N. Ireland':c)}<small>${Math.abs(v)<5?'idle':v>0?'sending':'taking'}</small></button>`).join('')}</div>`,go:()=>'Watch a whole day',
    ask:['Why buy power from abroad?',()=>`<p>Sometimes it’s cheaper than making our own. It also helps when our wind drops: the weather is often different across the sea.</p><p>It works both ways. When we have plenty, we can sell our spare power. So the arrows can turn round several times in a day.</p>`]}]},
 {h:'A day in seconds',camK:'day',pins:{types:SRC,stag:1},veil:0,day:true,low:()=>tTight()?300:0,g:['power','demand','battery'],
  B:[{v:vDay,go:()=>'Now put the kettle on, everyone',nud:'Drag along the chart, or press the yellow button to carry on',t:()=>{const g=dayGas(),d=DAY.H&&!dayFresh(DAY.H)?'a saved day':'the last day';return!DAY.on?'Drag through the last day. Gas swung between <b>10.0</b> and <b>20.0 GW</b> to fill the gaps.':!DAY.H?DAY.st==='none'?'The last day isn’t available just now. You can carry on without it.':'Loading the last day…':`Drag through ${d}. ${g[1]-g[0]>=2000?`Gas swung between <b>${gw(g[0])}</b> and <b>${gw(g[1])} GW</b> to fill the gaps.`:'Each source grows and shrinks with the weather and demand.'}`}}],
  q:'Why does gas go up and down?',m:()=>{const b=tBat();return`<p>Demand is lowest while people sleep and usually highest in the early evening. Wind and sun follow the weather, so something else has to flex: mostly gas, imports and stored water.</p><p>Battery sites help too, charging when power is plentiful.${b?` ${tWhenC()} ${tTheyre()} ${b}.`:''}</p><p>The totals for each source are measured by Elexon. Many big stations report their own output. How the rest is shared out is this map’s estimate, and so is solar.</p>`}},
 {h:'Everyone boils a kettle',camK:'beat',glow:'net',gw:2.4,veil:.5,freq:true,g:['frequency','demand','pumped','battery','hvdc'],
  B:[{v:vFreq,go:()=>'Switch every kettle on',t:()=>`The grid beats 50 times a second${LITE.on||RM()?'':' (the glowing lines show it, slowed right down)'}. If it falls too far, some areas are cut off automatically to protect the rest, as in August 2019.`},
   {v:()=>vFreq(1)+`<button type="button" class="tgo thold" id="fqHold"><span>Hold to call for help</span></button>`,go:null,nud:'Hold the yellow button, or press it once',t:()=>`Everyone boils a kettle at once. Supply can’t keep up, so the beat slows.`,
    ask:['What if it slowed too far?',()=>`<p>At 48.8 hertz, an automatic safety system starts switching off some areas to protect the rest.</p><p>It happened on 9 August 2019, when two power stations dropped out almost together. More than a million customers lost power, and it was all back within 45 minutes.</p><p>The kettles are a simplified example, not live: about half a million switching on, or 1.5 GW. A dip this size would be too small to notice, so the slower beat is exaggerated.</p>`]},
   {v:vFreq,go:()=>'Follow the power home',pins:{types:['bat','hyd'],w:1.1,cap:1,fast:1,ord:['bat','hyd'],rise:2.4},t:()=>`Batteries jump in first, then water rushes through the pumped hydro stations. The beat recovers.`,
    L:()=>{const s=tSite('Dinorwig'),b=tBatS();return[b&&[atSite(b,0),'Batteries','First to act, within a second',1],s&&[atSite(s,0),s.name,'Pumped hydro: full power within seconds',1]].filter(Boolean)},
    ask:['How fast can they help?',()=>`<p>Some batteries are paid to guard the beat. If it slips by half a hertz, they must reach full power within a second.</p><p>Dinorwig, in Wales, keeps water in a lake high on a mountain. Open the gates, and it rushes down through the turbines.</p><p>Every big spinning generator helps too. It’s so heavy that it can’t slow down at once, which buys time for the others.</p>`]}],
  q:'What makes the beat change?',m:()=>{const f=TOUR.freq;return`<p>Electricity can’t easily be stored in the wires, so supply has to match demand every second. If demand outruns supply, the beat slows; if supply outruns demand, it speeds up.</p><p>NESO’s control room keeps it close to 50 hertz (Hz), normally within 49.8 to 50.2.${f?` The latest reading ${fqOld()?'was':'is'} ${tHz(f)}, at ${ukTime(f.at)}.`:''}</p>`}},
 {h:'Across the country',camK:'ride',glow:'route',gw:2,veil:.3,ride:true,g:['transmission','voltage','gsp','power'],
  B:[{at:()=>null,t:()=>`${capF(srcName(RIDE.k))} ${tIs()} making the most ${tWhen()}, so let’s ride home from <b>${esc(RIDE.site.name)}</b>, its biggest ${siteBig(RIDE.site,RIDE.k)}.`,tags:()=>[{t:RIDE.site.name,g:'a',on:1,at:[pinTop(RIDE.site)()]}],
    act:{label:()=>`Ride from ${RIDE.site.name}`,at:()=>pinTop(RIDE.site)(),ic:()=>`<img src="${srcImg(RIDE.k)}" alt="">`},ask:null},
   {camK:'rideEnd',at:()=>null,tags:()=>{const e=RIDE.end,[x,z]=tourTo(),t=TOUR.town&&!tNI()?tTown():'Example street';return[{t:e.name+(e.name===t?' substation':''),g:'b',on:1,at:[nodeXZ(e)]},{t,g:'c',at:[[x,Math.max(0,groundY(x,z)),z]]}]},
    t:()=>{const v=rideVia(),mi=n=>fmt(Math.round(n*6.214/5)*5);return`${RIDE.len>1?`About ${mi(RIDE.len)} miles${v.length?`, by way of ${tList(v.map(esc))}`:''}. `:''}<b>${esc(RIDE.end.name)}</b> is the big substation nearest ${TOUR.town&&!tNI()?esc(tTown()):'the example street'}${tNI()?`, because ${esc(tTown())} is on a separate grid`:''}.${RIDE.gap>6?` Smaller lines and cables cover the last ${mi(RIDE.gap)} miles.`:''} It’s an example: nobody’s power can be traced.`},
    act:{label:()=>`Go down to the street from ${RIDE.end.name}`,at:()=>nodeXZ(RIDE.end),ic:()=>BOLT},
    ask:['Why so many volts?',()=>`<p>Wires warm up as electricity flows through them, and that heat is wasted power. The more current there is, the more they waste.</p><p>Raise the voltage, and the same power needs less current. Double it, and the same wires waste only a quarter as much. That’s why the longest journeys run at up to 400,000 volts.</p>`]}]},
 {h:'Down your street',camK:'gsp',street:true,near:true,g:['gsp','primary','distsub','distribution','transmission','voltage'],
  B:[{hd:()=>'Grid supply point',v:()=>vVolts([0,1]),t:()=>`This is our example street, the same for every town. Giant transformers cut 400,000 volts to 132,000.`,
    act:{label:'Step down to the primary substation',at:()=>atHome(-1130,265,120)(),ic2:()=>BOLT},ask:['Why so many steps?',()=>`<p>High voltage is best for long journeys, but it’s far too dangerous for a home. So it comes down in steps, each one closer to your door.</p><p>This picture is simplified, and not to scale. In England and Wales a grid supply point usually takes 400,000 or 275,000 volts down to 132,000. In Scotland, 132,000 volts still counts as part of the national network.</p>${vLadder([1,3,4,5,6],[0,2])}`]},
   {camK:'prim',hd:()=>'Primary substation',v:()=>vVolts([2,3]),t:()=>`A substation not drawn here has cut it to 33,000 volts. This one makes it 11,000.`,act:{label:'Step down to the green box',at:()=>atHome(-650,290,60)(),ic2:()=>BOLT},ask:null},
   {camK:'box',hd:()=>'The green box',v:()=>vVolts([3,4]),t:()=>`You’ve probably walked past one. It cuts 11,000 volts to 230, for your sockets.`,act:{label:'Follow the cable to the meter',at:()=>atHome(-330,32,46)(),ic2:()=>BOLT},
    ask:['What else is on the street?',()=>`<p>The last cable is buried under the pavement.${LITE.on?'':' Here it’s in an open trench so you can see it.'} Engineers call the green box a secondary substation.</p><p>Two homes on our example street make some of their own power from rooftop solar, which the grid sees as lower demand. The end house has an electric car and a heat pump, so it uses much more.</p>`]},
   {camK:'meter',hd:()=>'The meter',t:()=>`The power enters the house here, and the meter counts every unit.`,act:{label:'Go in to the kettle',at:()=>atHome(HOUSE_X[3]-52,36,22)(),ic2:()=>`<svg viewBox="0 0 26 26"><g fill="currentColor" stroke="currentColor">${KETTLE}</g></svg>`},ask:null}]},
 {h:'Your answer',camK:'kettle',kit:true,last:true,g:['carbon','energy','grid'],
  B:[{hd:()=>'Click! It’s boiled',at:ketAt,v:vKettles,go:()=>'What did that boil cost?',t:()=>{const k=tTopK(),g=TOUR.guess&&TOUR.guess!=='none'?TOUR.guess:null,n=srcName(k),p=srcP(k);
     return tNI()?`In Great Britain ${isPast()?'it was':'it’s'} ${n} doing the most ${tWhen()}: ${p}%. ${esc(tTown())} shares its own grid with Ireland, so its mix is different.</p><p>Either way, power comes from many places at once, along big lines, down through substations and in at the meter.`
      :`${g===k?`You guessed ${n}, and ${isPast()?'it was':'it’s still'} the biggest source`:g?`You guessed ${srcName(g)}. The biggest source ${tIs()} ${n}`:`The biggest source ${tIs()} ${n}`}: ${p}% ${tWhen()}.</p><p>Your power came from all over Britain, through the big lines and substations to you.`},ask:null},
   {hd:()=>'What it cost',t:()=>{const c=capNow(),q=tCI(),w=q&&{'very low':'very low','low':'low','moderate':'typical','high':'high','very high':'very high'}[CI_IDX[q.idx]];
     return`${tNI()?'In Great Britain, a boil costs':'Your boil cost'} about <b>${Math.round(c[1]*.1)}p</b>, at the average capped price for ${c[2]}.${q?`</p><p>Each unit (kWh) ${tWhen()==='right now'?'now ':''}releases about <b>${q.v} g</b> of CO₂${q.est?' (our estimate)':''}: ${w||'typical'} for Britain. ${fcSay()}`:''}`},
    v:()=>`<p class="tnxh">Where next?</p><div class="tseg tnx" role="group" aria-label="Where next?"><button type="button" id="nx-again" data-nx="again">Guess again</button><button type="button" id="nx-day" data-nx="day">Replay 24h</button><button type="button" id="nx-windy" data-nx="windy">Windy night</button></div>`,
    ask:['Why doesn’t my bill change every half hour?',()=>{const c=capNow();return`<p>Suppliers buy electricity at a price that changes every half hour. Most homes pay a steadier one, and Ofgem, the regulator, caps standard tariffs every three months. Some tariffs do pass the changes on, so using power at the right time can save money.</p><p>A two-minute boil uses about a tenth of a unit (a kilowatt-hour, or kWh). Ofgem’s average for ${c[2]} is ${c[1]}p a unit, paying by Direct Debit. Yours depends on where you live and how you pay.</p>`}]}]}];

/* ---------- camera: smooth arcs that end north up (or at the isometric angle), never carrying a turn over ---------- */
// longer trips take longer, so the picture moves at a steady pace. Returns false if the camera is already there
function tourFly(c){const[x,z,d,p,az=0,y=0]=c;TOUR.far=d*1.05;if(LITE.on){liteTour(c);return false}
 const tt=new THREE.Vector3(x,y,z),tp=new THREE.Vector3(x+d*Math.sin(p)*Math.sin(az),y+d*Math.cos(p),z+d*Math.sin(p)*Math.cos(az));
 if(!tween&&tp.distanceTo(camera.position)<d*.004&&tt.distanceTo(controls.target)<d*.004)return false;
 const a=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),b=new THREE.Spherical().setFromVector3(tp.clone().sub(tt));
 const turn=Math.abs(Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta)))+Math.abs(b.phi-a.phi),dur=clamp(1+.52*Math.abs(Math.log(b.radius/a.radius))+.6*tt.distanceTo(controls.target)/Math.max(a.radius,b.radius)+.5*turn,1.1,3.6);
 controls.minDistance=Math.min(controls.minDistance,a.radius,b.radius);
 tween={t:0,ft:controls.target.clone(),fp:camera.position.clone(),tt,tp,sph:1,zoom:1,a,b,dur:RM()?.01:dur};return true}

// the part of the screen the journey's map can use: what's left once there's room for a pop-out, below the map on upright phones and at the left on phones held sideways.
// On larger screens the pop-out goes over the sea, so the map has it all
const tSt=()=>TOUR.i<0?{}:{...TOUR_STEPS[TOUR.i],...tBeat()};
const tourLow=()=>innerHeight<=500&&innerWidth>700;
function tourSpace(){const w=innerWidth,h=innerHeight,y0=$('hud').getBoundingClientRect().bottom+10,y1=$('bar').getBoundingClientRect().top-10;
 if(tourLow())return[Math.min(400,w*.46),y0-4,w-14,y1];if(w<=700)return[14,y0,w-14,Math.max(y0+(tTight()&&tSt().ctry?70:150),y1-Math.max(Math.min(290,h*.36),tVal(tSt().low)||0))];
 if(TOUR.i>=0&&TOUR_STEPS[TOUR.i].mach)return[430,y0,w-20,$('tour').getBoundingClientRect().top-8];return[16,y0,w-16,y1]}
// how far to shift the view so its middle is the middle of that space
function tourAim(){const[a,b,c,d]=tourSpace();return{x:innerWidth/2-(a+c)/2,y:innerHeight/2-(b+d)/2}}
// the whole country, and every source, in that space, whatever the screen's shape, seen from the given tilt and turn
const GBPTS=[[-5.71,50.07],[-5.2,49.96],[1.4,51.13],[1.76,52.48],[-1.77,57.5],[-3.07,58.64],[-5,58.62],[-6.2,58.5],[-7.6,57.6],[-8.1,54.4],[-5.3,51.9],[-.85,60.85],[-1.3,59.85],[-3.4,59.1]];
// move in until these places [x, y, z] just fit that space
function fitPts(L,p,az,x0,y0,x1,y1,min=0){const t=2*Math.tan(camera.fov*Math.PI/360),tx=t*camera.aspect*(x1-x0)/innerWidth/2,ty=t*(y1-y0)/innerHeight/2,c=new THREE.Box3().setFromPoints(L.map(q=>new THREE.Vector3(...q))).getCenter(new THREE.Vector3()),
  B=new THREE.Vector3(Math.sin(p)*Math.sin(az),Math.cos(p),Math.sin(p)*Math.cos(az)),R=new THREE.Vector3(Math.cos(az),0,-Math.sin(az)),U=B.clone().cross(R),v=new THREE.Vector3();
 let D=min;for(const q of L){v.set(...q).sub(c);const b=v.dot(B);D=Math.max(D,Math.abs(v.dot(R))/tx+b,Math.abs(v.dot(U))/ty+b)}return[c.x,c.z,D,p,az,c.y]}
// the chosen line and both its ends, never so close that there's nothing round it to recognise
const nearP=q=>LITE.on?.01:q,nearAz=()=>LITE.on?0:PH()?ISSW():ISSW()*.6;
function nearAt(x,z,d,p=1){return[x,z,d,nearP(p),nearAz(),LITE.on?0:Math.max(0,groundY(x,z))]}
function nearFit(L,min,p=1,lo=20){const[a,b,c,d]=tourSpace();return fitPts(L.map(([x,z])=>[x,LITE.on?0:Math.max(0,groundY(x,z)),z]),nearP(p),nearAz(),a+44,b+60,c-44,d-lo,min)}
function lineCam(){const[a,b,c,d]=tourSpace(),P3=lnPts(TOUR.ln||lnTop()),q=fitPts(P3,.85,PH()?ISSW():ISSW()*.6,a+50,b+30,c-50,d-20,17);q[7]=P3;return q}
// on the smallest phones there's no room for the whole country above the pop-out, so the map moves to the chosen country's cables
const tTight=()=>innerWidth<=700&&innerHeight<=700;
function ctryCam(){const[a,b,c,d]=tourSpace(),P3=icOf(TOUR.cty||ctryTop()).flatMap(s=>[[s.x,.4,s.z],[s.cx,.4,s.cz]]),q=fitPts(P3,PH()?.6:.66,ISSW(),a+40,b+16,c-40,d-10,60);q[7]=P3;return q}
function tourFit(p,az){const[a,b,c,d]=tourSpace();return fitGB(p,az,a,c,b,d,tourAim())}
// the opening view. On an upright phone, pull back until all of Britain sits between the top card and the bottom bar
function homeView(){const w=innerWidth,h=innerHeight;if(w>700||h<=500)return flyTo(-1,14,105,.75);
 if(LITE.on)return liteHome();
 const[x,z,d,p]=fitGB(.6,0,10,w-10,$('hud').getBoundingClientRect().bottom+8,$('bar').getBoundingClientRect().top-8);flyTo(x,z,d,p)}
function fitGB(p,az,x0,x1,y0,y1,v={x:0,y:0}){const w=innerWidth,h=innerHeight;
 const cam=new THREE.PerspectiveCamera(camera.fov,w/h,.1,4000),t=new THREE.Vector3(-2,0,0),q=new THREE.Vector3(),P3=GBPTS.map(a=>{const[x,z]=P(...a);return new THREE.Vector3(x,0,z)}).concat(SITES.map(s=>new THREE.Vector3(s.x,0,s.z)));let d=250;
 for(let n=0;n<14;n++){cam.position.set(t.x+d*Math.sin(p)*Math.sin(az),d*Math.cos(p),t.z+d*Math.sin(p)*Math.cos(az));cam.lookAt(t);cam.updateMatrixWorld();let a=1e9,b=-1e9,e=1e9,f=-1e9;
  for(const k of P3){q.copy(k).project(cam);const x=(q.x+1)/2*w-v.x,y=(1-q.y)/2*h-v.y;a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);f=Math.max(f,y)}
  // aim at the middle of what's drawn, then pull back or move in until it just fits
  const mx=(a+b)/2-(x0+x1)/2,my=(e+f)/2-(y0+y1)/2;q.set((w/2+mx)/w*2-1,1-(h/2+my)/h*2,.5).unproject(cam).sub(cam.position);t.copy(cam.position).addScaledVector(q,-cam.position.y/q.y);
  d=clamp(d*Math.max((b-a)/(x1-x0),(f-e)/(y1-y0)),60,420)}
 return[t.x,t.z,d,p,az,0,1]}
// every frame: the zoom limits never move the camera, only the visitor does. A move that starts or ends outside the usual limits widens them, and they close in again as the visitor zooms back
const FAR=210;
function camLimits(dt){const r=camera.position.distanceTo(controls.target);controls.maxDistance=Math.max(FAR,TOUR.i>=0?TOUR.far:0,r);if(tween&&tween.sph)controls.minDistance=Math.min(controls.minDistance,r,tween.b.radius);
 // haze starts further off on the journey's widest views; it eases in, and stays as it was when the journey closes until the visitor zooms in
 const f0=FOGX,to=Math.max(0,r-140);FOGX=TOUR.i>=0||r>FAR?(RM()?to:f0+(to-f0)*(1-Math.exp(-(tween?14:2.5)*dt))):Math.min(f0,to);if(scene.fog){scene.fog.near+=FOGX-f0;scene.fog.far+=FOGX-f0}}

/* ---------- presentation look: clear daytime sky, a few labels, chosen layers; the visitor's settings come back after ---------- */
const TPM={saved:null};
function tourPres(on){
 if(on&&!TPM.saved){TPM.saved={tod:state.tod,wx:state.wx,tilt:state.tilt,f:{...state.f},lf:{...state.lf}};state.tilt=false;state.tod='day';setMood();state.wx='off';setWeather();for(const k in TYPES)state.f[k]=k==='coal'?0:1;state.lf={oh:1,ug:1,ss:1};applyFilters();syncUI()}
 else if(!on&&TPM.saved){const s=TPM.saved;TPM.saved=null;LBLF=null;state.tilt=s.tilt;state.tod=s.tod;setMood();state.wx=s.wx;setWeather();Object.assign(state.f,s.f);Object.assign(state.lf,s.lf);applyFilters();syncUI()}}
function tourLabels(V){LBLF=(L,z)=>V.lbl==='cities'&&L.cls==='city'&&MAJOR.has(L.text)?1:0}
// the ideas on the last card ("Replay 24h", "Windy night") need the whole map showing, with live data. Closing with X or Escape doesn't do this: it puts back what the visitor had
function tourLive(){if(TPM.saved){for(const k in TYPES)TPM.saved.f[k]=1;TPM.saved.lf={oh:1,ug:1,ss:1};TPM.saved.tod='auto';TPM.saved.wx='live'}tourPres(false);
 if(state.scen!=='live'){const b=document.querySelector('#scen [data-s="live"]');if(b)b.click()}else if(VIEW){const b=$('rpLive');if(b)b.click()}}

/* ---------- fuel pins: one per running source, with its fuel's icon and colour, bigger for more output ---------- */
// drawn as camera-facing pins (one batch per fuel), sized against the camera distance so the smallest stays readable
const BEA={ms:{},rm:{},ro:{},sel:null,dim:{},on:false,rise:.5,n:1,w:1};
// rest: a hollow pin, for a source that isn't sending any power out just now
function pinTex(key,col0,rest){const col=rest?'#f6f1e4':col0,ink=rest?col0:'#fff';const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(64,154,16,5,0,0,7);g.fill();
 g.fillStyle=col;g.strokeStyle=ink;g.lineWidth=7;g.beginPath();g.arc(64,60,52,Math.PI*.83,Math.PI*.17);g.lineTo(64,150);g.closePath();g.fill();g.stroke();
 g.fillStyle=ink;g.strokeStyle=ink;g.lineCap='round';g.lineJoin='round';const cx=64,cy=60;
 if(key==='wind'){g.lineWidth=6;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy+40);g.stroke();for(let k=0;k<3;k++){const a=-Math.PI/2+k*2*Math.PI/3;g.save();g.translate(cx,cy);g.rotate(a);g.beginPath();g.ellipse(17,0,18,6,0,0,7);g.fill();g.restore()}g.beginPath();g.arc(cx,cy,6,0,7);g.fill()}
 else if(key==='sol'){g.beginPath();g.arc(cx,cy,15,0,7);g.fill();g.lineWidth=6;for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.moveTo(cx+Math.cos(a)*23,cy+Math.sin(a)*23);g.lineTo(cx+Math.cos(a)*33,cy+Math.sin(a)*33);g.stroke()}}
 else if(key==='nuc'){g.lineWidth=4.5;for(let k=0;k<3;k++){g.beginPath();g.ellipse(cx,cy,32,12,k*Math.PI/3,0,7);g.stroke()}g.beginPath();g.arc(cx,cy,7,0,7);g.fill()}
 else if(key==='gas'){g.beginPath();g.moveTo(cx,cy-34);g.bezierCurveTo(cx+30,cy-6,cx+28,cy+30,cx,cy+32);g.bezierCurveTo(cx-28,cy+30,cx-30,cy-2,cx-8,cy-14);g.bezierCurveTo(cx-6,cy-2,cx+2,cy,cx,cy-34);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(cx,cy+16,9,13,0,0,7);g.fill()}
 else if(key==='bio'){g.beginPath();g.moveTo(cx-26,cy+26);g.bezierCurveTo(cx-30,cy-20,cx+4,cy-34,cx+30,cy-30);g.bezierCurveTo(cx+32,cy+4,cx+8,cy+30,cx-26,cy+26);g.fill();g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.moveTo(cx-24,cy+24);g.lineTo(cx+18,cy-18);g.stroke()}
 else if(key==='hyd'){g.beginPath();g.moveTo(cx,cy-34);g.bezierCurveTo(cx+10,cy-14,cx+26,cy,cx+26,cy+12);g.arc(cx,cy+12,26,0,Math.PI);g.bezierCurveTo(cx-26,cy,cx-10,cy-14,cx,cy-34);g.fill()}
 else if(key==='bat'){g.fillRect(cx-28,cy-16,52,34);g.fillRect(cx+24,cy-7,8,16);g.fillStyle=col;g.fillRect(cx-22,cy-10,12,22);g.fillRect(cx-6,cy-10,12,22)}
 else if(key==='ic'){g.lineWidth=7;g.beginPath();g.moveTo(cx-28,cy-10);g.lineTo(cx+26,cy-10);g.moveTo(cx+14,cy-22);g.lineTo(cx+28,cy-10);g.lineTo(cx+14,cy+2);g.moveTo(cx+28,cy+12);g.lineTo(cx-26,cy+12);g.moveTo(cx-14,cy);g.lineTo(cx-28,cy+12);g.lineTo(cx-14,cy+24);g.stroke()}
 else{g.beginPath();g.moveTo(cx+6,cy-34);g.lineTo(cx-18,cy+6);g.lineTo(cx-1,cy+6);g.lineTo(cx-8,cy+34);g.lineTo(cx+18,cy-6);g.lineTo(cx+1,cy-6);g.closePath();g.fill()}
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
// types: which fuels; w: size; cap: size by capacity rather than live output (used by the kettle test); stag: arrive one source at a time, biggest first
function tourBeacons(sp){for(const k in BEA.ms)BEA.ms[k].visible=false;for(const k in BEA.rm)BEA.rm[k].visible=false;BEA.on=false;if(!sp)return;
 const by={},cap=!!sp.cap;for(const s of SITES){if(!sp.types.includes(s.t)||s.status==='build'||s.status==='closed'||(sp.fast&&s.t==='hyd'&&s.sub!=='ps'))continue;
  const key=s.t==='off'||s.t==='on'?'wind':s.t,v=Math.max(0,cap?s.mw||0:s.out||0);(by[key]=by[key]||[]).push({s,x:s.x,y:Math.max(0,groundY(s.x,s.z))+.05,z:s.z,v})}
 const keys=Object.keys(by).sort((a,b)=>by[b].reduce((n,p)=>n+p.v,0)-by[a].reduce((n,p)=>n+p.v,0));if(sp.ord)keys.sort((a,b)=>sp.ord.indexOf(a)-sp.ord.indexOf(b));
 if(!LITE.on)keys.forEach((key,i)=>{let m=BEA.ms[key];const L=by[key].sort((a,b)=>b.v-a.v);
  if(!m){const col=key==='wind'?tWindCol:(META[key]||TYPES[key]).c;m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1.25).translate(0,.625,0),new THREE.MeshBasicMaterial({map:pinTex(key,col),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}),700);
   m.frustumCulled=false;m.renderOrder=5;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);BEA.ms[key]=m}
  m.L=L.slice(0,700);m.count=m.L.length;m.ix=i;m.visible=true});
 BEA.by=by;BEA.keys=keys;BEA.n=keys.length;BEA.on=true;BEA.cap=cap;BEA.w=sp.w||1;BEA.rise=sp.rise||(sp.stag?.4*keys.length:.6);beaTick(9)}
// "Meet the sources" also shows where the chosen source is resting: hollow pins, for anything making under 20 MW
const beaRest=k=>{const B=tBeat();return!!(B&&B.pick&&BEA.sel===k)},isRest=s=>(s.out||0)<=-20||(s.out||0)<20&&knownOut(s);
const restWord=s=>(s.out||0)<=-20?s.t==='ic'?'sending power out':'pumping water uphill':'resting';
const restL=k=>BEA.on&&BEA.by[k]?BEA.by[k].filter(p=>isRest(p.s)):[];
const _bm=new THREE.Matrix4(),_bv=new THREE.Vector3(),_bs=new THREE.Vector3();
// pins follow the live output, easing to each new size; anything making under 20 MW has no pin. They leave in the reverse of the order they came
function beaTick(dt){if(!BEA.on||LITE.on)return;const d=camera.position.distanceTo(controls.target),e=RM()?1:Math.min(1,dt*6);
 for(const key in BEA.ms){const m=BEA.ms[key];if(!m.visible)continue;const k=clamp(FX.a.pins*BEA.n-m.ix,0,1),grow=1-(1-k)**3;const D=BEA.dim[key]=(BEA.dim[key]??1)+((BEA.sel&&BEA.sel!==key?.16:1)-(BEA.dim[key]??1))*e;m.material.opacity=k*D;m.renderOrder=BEA.sel===key?7:5;
  m.L.forEach((p,i)=>{p.v+=(Math.max(0,BEA.cap?p.s.mw||0:p.s.out||0)-p.v)*e;const sz=Math.max(1e-4,d*(.013+Math.sqrt(p.v)*.00085)*BEA.w*(.6+.4*D)*grow*clamp(p.v/20,0,1)**4);m.setMatrixAt(i,_bm.compose(_bv.set(p.x,p.y,p.z),camera.quaternion,_bs.set(sz,sz,sz)))});m.instanceMatrix.needsUpdate=true;
  const on=beaRest(key),o=BEA.ro[key]=(BEA.ro[key]||0)+((on?1:0)-(BEA.ro[key]||0))*e;let q=BEA.rm[key];if(!q){if(!on)continue;const col=key==='wind'?tWindCol:(META[key]||TYPES[key]).c;
   q=BEA.rm[key]=new THREE.InstancedMesh(m.geometry,new THREE.MeshBasicMaterial({map:pinTex(key,col,1),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}),700);q.frustumCulled=false;q.renderOrder=6;scene.add(q)}
  q.visible=o*k>.02;if(!q.visible)continue;q.material.opacity=.9*o*k;q.count=m.count;
  m.L.forEach((p,i)=>{const sz=Math.max(1e-4,d*.0155*BEA.w*grow*(isRest(p.s)?1-clamp(p.v/20,0,1):0));q.setMatrixAt(i,_bm.compose(_bv.set(p.x,p.y,p.z),camera.quaternion,_bs.set(sz,sz,sz)))});q.instanceMatrix.needsUpdate=true}}

/* ---------- a glowing halo round the example street's houses ---------- */
const HALO={m:null};
function tourHalo(on){if(!on){if(HALO.m)HALO.m.visible=false;return}
 if(!HALO.m){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);
  r.addColorStop(0,'rgba(255,236,160,.95)');r.addColorStop(.18,'rgba(255,214,90,.85)');r.addColorStop(.45,'rgba(255,190,60,.35)');r.addColorStop(1,'rgba(255,180,40,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
  const mat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false,blending:THREE.AdditiveBlending});
  HALO.m=new THREE.Sprite(mat);HALO.m.renderOrder=6;scene.add(HALO.m)}
 {const[x,z]=tourTo();HALO.m.position.set(x,Math.max(0,groundY(x,z))+.12,z)}HALO.m.visible=true}

/* ---------- the 50 Hz test: switch on half a million kettles (about 1.5 GW) and watch the grid respond ---------- */
// a simplified picture, not a live event. Each moment has a frequency to settle at; the visitor (or Play) decides when to go on
const FQ_AT=[50,49.83,50];
function fqTick(dt){const k=TOUR.k;if(k<1){TOUR.sim=null;return}const to=FQ_AT[k];if(TOUR.sim==null)TOUR.sim=FQ_AT[k-1];
 const d=to-TOUR.sim;TOUR.sim=RM()?to:TOUR.sim+Math.sign(d)*Math.min(Math.abs(d),dt*.06);fqDraw(TOUR.sim)}
// the grid's heartbeat: one soft pulse every two seconds, about 100 times slower than the real thing. A dip in the test slows it, exaggerated.
// Never more than three flashes a second (WCAG 2.3.1); steady for visitors who ask for less motion
const PULSE_HZ=.5;
function pulseTick(dt){const sp=TOUR.sim==null?1:clamp(1+(TOUR.sim-50)*2.6,.5,1);TOUR.ph=(TOUR.ph+dt*PULSE_HZ*sp)%1;const b=RM()?.7:.5-.5*Math.cos(TOUR.ph*2*Math.PI);GLOW.p.value=b;return b}
// call in the fast sources: hold the button until it fills, or press it once and it fills by itself
const HOLD={f:0,go:false,held:false};
function holdTick(dt){if(!HOLD.go)return;const b=$('fqHold');if(!b||TOUR.more||SAY.bye){HOLD.go=false;HOLD.f=0;return}HOLD.f=RM()?1:Math.min(1,HOLD.f+dt/(HOLD.held?1.2:1.8));b.style.setProperty('--h',HOLD.f.toFixed(3));if(HOLD.f>=1){HOLD.go=HOLD.held=false;HOLD.f=0;tourAct()}}
function fqDraw(v){const n=document.getElementById('fqNeedle'),t=document.getElementById('fqVal');if(!n)return;const a=clamp((v-50)/.5,-1,1)*80;
 n.setAttribute('transform',`rotate(${a.toFixed(1)} 60 62)`);if(t)t.textContent=v.toFixed(2)}

/* ---------- a dark veil over the map, so lit lines and pins stand out on wide views ---------- */
const VEIL={m:null,a:0,t:0};
function tourVeil(a){VEIL.t=a||0;if(!VEIL.m&&a){let y=0;for(let x=-45;x<=45;x+=1.5)for(let z=-70;z<=62;z+=1.5)y=Math.max(y,groundY(x,z));
  VEIL.m=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000,40,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x07131c,transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false}));
  VEIL.m.position.y=y+.6;VEIL.m.renderOrder=2;VEIL.m.frustumCulled=false;VEIL.m.visible=false;scene.add(VEIL.m)}
 if(GLOW.m)GLOW.m.material.depthTest=!VEIL.t}

/* ---------- map effects: pulsing marker, streams of light ---------- */
function tourRing(x,y,z,r,c){if(!TOUR.ring){const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
  const m2=m.clone();m2.material=m.material.clone();scene.add(m,m2);TOUR.ring=[m,m2]}
 for(const m of TOUR.ring){m.visible=r>0;m.position.set(x,y,z);m.material.color.set(c)}TOUR.ringS=r}
function tourStreams(on){if(!on){tourHalo(false);if(TOUR.streams)TOUR.streams.m.visible=false;return}
 const N=2060,{L,K}=lightMix();
 if(!TOUR.streams){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshBasicMaterial({toneMapped:false}),N);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);TOUR.streams={m,P:[]}}
 const[hx,hz]=tourTo(),bt=R.byType||{},cum={};let c0=0;for(const k of order){cum[k]=c0/tGen();c0+=Math.max(0,bt[k]||0)}
 const S=TOUR.streams,col=new THREE.Color();S.P=[];S.K=K;let k=0;
 for(const[s,n]of L){const c=s.t==='on'||s.t==='off'?tWindCol:TYPES[s.t].c;
  for(let i=0;i<n&&k<N;i++){const y0=groundY(s.x,s.z)+.4,d=Math.hypot(hx-s.x,hz-s.z);S.P.push({o:cum[s.t==='bat'?'oth':s.t]||0,x:s.x,y:y0,z:s.z,d,h:1.5+d*.3,ph:hash(k*.37,s.x),j:(hash(s.z,k*.71)-.5)*.35,c});S.m.setColorAt(k,col.set(c));k++}}
 S.n=k;S.m.count=k;tourHalo(true);S.m.instanceColor&&(S.m.instanceColor.needsUpdate=true);S.m.visible=true;S.t0=performance.now()}
const _trm=new THREE.Matrix4(),_trq=new THREE.Quaternion(),_trs=new THREE.Vector3(),_trp=new THREE.Vector3();
function tourTick(){const now=performance.now(),rt=Math.min(.5,(now-(TOUR.last||now))/1e3),dt=Math.min(.1,rt);TOUR.last=now;tourView(Math.min(.05,rt));fxTick(dt);ketTick(dt);const V=FX.V||{},t=now/1e3,rm=RM(),A=FX.a;
 if(TOUR.i<0&&!FXK.some(k=>A[k]>0)){if(MACH.g)machClear();if(LNH.l){LNH.o=0;lnHi(null)}if(VEIL.m&&VEIL.a>.004){VEIL.a+=(0-VEIL.a)*Math.min(1,dt*5);VEIL.m.material.opacity=VEIL.a;VEIL.m.visible=VEIL.a>.004}return}
 // the marker breathing, and lit lines
 if(TOUR.ring&&TOUR.ringS>0){TOUR.ring.forEach((m,k)=>{const f=rm?.4:((t*.7+k*.5)%1);m.scale.setScalar(TOUR.ringS*(1+f*.45));m.material.opacity=.9*(1-f)*A.ring;m.visible=A.ring>0})}
 if(GLOW.t)GLOW.t.value=rm?0:t;GLOW.w.value=clamp(camera.position.distanceTo(controls.target)/110,.1,1);
 // the shared pulse eases in and out over the dots that run along the lines
 const fq=TOUR.i>=0&&!!TOUR_STEPS[TOUR.i].freq&&FX.cur.glow==='net';let pb=.7;if(TOUR.i>=0&&TOUR_STEPS[TOUR.i].freq){fqTick(dt);pb=pulseTick(dt)}
 GLOW.mix.value=rm?+fq:clamp(GLOW.mix.value+(fq?dt:-dt)*2,0,1);LHL.still=GLOW.mix.value>.5;
 if(LHL.f){const b0=rm?1:.75+.25*Math.sin(t*3),b=b0+(.45+.55*pb-b0)*GLOW.mix.value;_hl.setRGB(1*b,.84*b,.3*b);_hl2.setRGB(.95*b,.6*b,.28*b)}
 // streams of light into the street
 const S=TOUR.streams;if(S&&S.m.visible){const cd=camera.position.distanceTo(controls.target),r=clamp(cd*.0026,.015,.32)*A.streams,[hx,hz]=tourTo(),hy=Math.max(0,groundY(hx,hz));
  for(let k=0;k<S.n;k++){const p=S.P[k],f=rm?(p.ph):((t*.16+p.ph)%1),e=f;
   _trp.set(p.x+(hx-p.x)*e,p.y+(hy-p.y)*e+Math.sin(Math.PI*e)*p.h,p.z+(hz-p.z)*e+Math.sin(Math.PI*e)*p.j*p.d*.15);
   _trs.setScalar(Math.max(1e-4,r*(.55+.45*Math.sin(Math.PI*e))*clamp((TOUR.fill-p.o)*14,0,1)));S.m.setMatrixAt(k,_trm.compose(_trp,_trq,_trs))}S.m.instanceMatrix.needsUpdate=true}
 beaTick(dt);machTick(dt,A.mach);machDrift(dt);lnTick(dt);if(HALO.m&&HALO.m.visible){const cd=camera.position.distanceTo(controls.target),sz=Math.max(.9,cd*.075)*(rm?1:1+.08*Math.sin(t*2.4));HALO.m.scale.set(sz,sz,1);HALO.m.material.opacity=A.streams}
 if(VEIL.m){VEIL.a+=(VEIL.t-VEIL.a)*Math.min(1,rm?1:dt*3);VEIL.m.material.opacity=VEIL.a;VEIL.m.visible=VEIL.a>.004}
 if(TOUR.i<0)return;const st=TOUR_STEPS[TOUR.i];
 // another source has taken the lead: start the scene again rather than leave the pin on the wrong one
 if(TOUR.i===1&&!FX.q&&!tween&&!SAY.bye&&!TOUR.more&&TOUR.pin&&TOUR.pin.k!==tTopK()){tourGo(1);return}
 // and the same when another line becomes the busiest while scene 5 is naming it
 if(TOUR.i===4&&TOUR.k===0&&!FX.q&&!tween&&!SAY.bye&&!TOUR.more&&TOUR.l0&&lnName(lnTop())!==lnName(TOUR.l0)){tourGo(4);return}
 // and when the ride home is about to leave from a source that no longer leads
 if(TOUR.i===7&&TOUR.k===0&&!FX.q&&!tween&&!SAY.bye&&RIDE.k!==tTopK()){tourGo(7);return}
 dayTick(dt);holdTick(dt);rideTick();popTick(dt);fillTick(dt);sayTick(dt);tagTick();
 // have the detailed stations ready before the camera goes to one, and the last day ready before it's played
 if(TOUR.i>=1&&!FX.q){fcLoad();if(!HEROS.state&&!LITE.on)heroLoad();if(!TOUR.pre){TOUR.pre=1;dayLoad()}}
 // live frequency every 15 seconds on that scene
 if(st.freq&&now-TOUR.fqAt>15e3){TOUR.fqAt=now;tourFreq()}
}
async function tourFreq(){try{const iso=d=>new Date(d).toISOString().slice(0,19)+'Z',r=await fetch(`${API}/datasets/FREQ?measurementDateTimeFrom=${iso(Date.now()-3*60e3)}&measurementDateTimeTo=${iso(Date.now())}&format=json`);if(!r.ok)throw 0;
  const d=((await r.json()).data||[]).filter(r=>num(r.frequency)!=null),x=d.sort((a,b)=>Date.parse(b.measurementTime)-Date.parse(a.measurementTime))[0];if(x)TOUR.freq={v:num(x.frequency),at:x.measurementTime}}catch(e){}
 const st=TOUR_STEPS[TOUR.i];if(st&&st.freq&&TOUR.k===0)tourText(true)}

/* ---------- pop-out labels: a short label with a thin line to the thing it describes, shown one at a time ----------
   Each opens dot, line, then label, and closes in reverse before the camera moves. It's placed wherever it fits: on screen, clear of the card, the top card, the bottom bar and the pin it names.
   It follows the camera. The same words sit in the card for screen readers and the 2D map. */
const POP={L:[],key:'',n:0,t:0,on:false,done:true},_pv=new THREE.Vector3(),POP_S=4.2;
function tourPops(list){const key=list.map(l=>l[1]+'|'+l[2]).join('¦');if(key===POP.key)return;POP.key=key;const box=$('tpops');
 for(const l of POP.L){const g=[l.e,l.g];g.forEach(e=>e.classList.remove('show'));setTimeout(()=>g.forEach(e=>e.remove()),RM()?0:380)}
 POP.n=0;POP.t=0;POP.go=false;POP.on=false;POP.done=!list.length;
 POP.L=list.map(([at,h,t,pin])=>{const e=document.createElement('div');e.className='tpop';e.innerHTML=`<b>${esc(h)}</b>${esc(t)}`;box.append(e);
  $('tpopS').insertAdjacentHTML('beforeend','<g><path pathLength="1"/><circle r="5"/></g>');const g=$('tpopS').lastChild;return{at,pin,e,g,p:g.firstChild,c:g.lastChild,w:e.offsetWidth,h:e.offsetHeight,off:null}})}
const rHit=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
function popTick(dt){if(!POP.L.length)return;const show0=()=>{POP.on=false};const ready=!FX.q&&!tween&&!LITE.on&&!$('tour').hidden&&FXK.every(k=>FX.a[k]>=FX.to[k]);
 // each label stays long enough to read, then the next opens; the last one stays
 if(ready&&!POP.go){if(SAY.on&&!SAY.bye&&SAY.r>=SAY.rd)POP.go=true;else{show0();return}}
 if(ready){POP.t+=dt;if(POP.n<POP.L.length-1&&POP.t>POP_S){POP.n++;POP.t=RM()?0:-.35}POP.done=POP.n===POP.L.length-1&&POP.t>.1}
 const l=POP.L[POP.n],show=o=>{for(const x of POP.L){const on=x===o;if(x.v!==on){x.v=on;x.e.classList.toggle('show',on);x.g.classList.toggle('show',on)}}POP.on=!!o};
 if(!ready||POP.t<0){show(null);return}
 const W=innerWidth,H=innerHeight,R_=e=>{const r=e.getBoundingClientRect();return r.height&&getComputedStyle(e).visibility!=='hidden'?[r.left,r.top,r.right,r.bottom]:null},block=['tsay','thot','tour','hud','bar','gpop','card'].map(i=>R_($(i))).filter(Boolean),m=8;
 const[x,y,z]=l.at();_pv.set(x,y,z).project(camera);l.x=(_pv.x+1)/2*W;l.y=(1-_pv.y)/2*H;l.ok=_pv.z<1&&l.x>4&&l.x<W-4&&l.y>4&&l.y<H-4&&!block.some(b=>rHit([l.x,l.y,l.x,l.y],b));
 if(l.ok){const near=labels.filter(L=>L.vis).map(L=>[L.sx-L.w/2,L.sy-L.h-8,L.sx+L.w/2,L.sy-8]),
   rect=o=>[l.x+o[0],l.y+o[1],l.x+o[0]+l.w,l.y+o[1]+l.h],fits=r=>r[0]>=m&&r[1]>=m&&r[2]<=W-m&&r[3]<=H-m&&!block.some(b=>rHit(r,b,6))&&!(l.pin&&rHit(r,[l.x-30,l.y-84,l.x+30,l.y]));
  if(!l.off||!fits(rect(l.off))){let best=null,bc=1e9;
   for(const d of[34,60,95,140,190])for(let a=0;a<16;a++){const t=a*Math.PI/8,c=Math.cos(t),s=Math.sin(t),k=Math.min(Math.abs(c)>.01?(l.w/2)/Math.abs(c):1e9,Math.abs(s)>.01?(l.h/2)/Math.abs(s):1e9)+d,o=[c*k-l.w/2,s*k-l.h/2],r=rect(o);
    if(!fits(r))continue;const q=Math.abs(d-60)*.5+(s>.1?70:s>-.3?25:0)+near.filter(b=>rHit(r,b,2)).length*90;if(q<bc){bc=q;best=o}}l.off=best}
  if(!l.off)l.ok=false;else{const r=l.r=rect(l.off),ex=clamp(l.x,r[0]+10,r[2]-10),ey=clamp(l.y,r[1]+8,r[3]-8);
   l.e.style.transform=`translate(${r[0].toFixed(1)}px,${r[1].toFixed(1)}px)`;l.p.setAttribute('d',`M${l.x.toFixed(1)} ${l.y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);l.c.setAttribute('cx',l.x.toFixed(1));l.c.setAttribute('cy',l.y.toFixed(1))}}
 show(l.ok?l:null)}

/* ---------- glossary pop-out: one word from a station card or the journey, or the whole list ---------- */
// the definitions live once, in the About panel's glossary (index them by data-g)
const GP={back:null,g:null};
const gDef=k=>{const t=document.querySelector(`#about dt[data-g="${k}"]`);return t?[t.textContent,t.nextElementSibling.innerHTML]:null};
function gOpen(k,from){const el=$('gpop'),st=TOUR_STEPS[TOUR.i],d=k&&gDef(k);GP.back=from||null;GP.g=k;
 const dl=a=>`<dl>${a.map(gDef).filter(Boolean).map(([t,x])=>`<dt>${t}</dt><dd>${x}</dd>`).join('')}</dl>`,all=[...document.querySelectorAll('#about dt[data-g]')].map(e=>e.dataset.g),here=st&&!$('tour').hidden?st.g||[]:[];
 $('gpopH').textContent=d?d[0]:'Glossary';
 $('gpopB').innerHTML=d?`<p>${d[1]}</p><button type="button" class="tmore gall">See the whole glossary</button>`:(here.length?`<h3>For this scene</h3>${dl(here)}<h3>More words</h3>`:'')+dl(all.filter(a=>!here.includes(a)));
 el.hidden=false;const w=Math.min(k?300:360,innerWidth-24);el.style.width=w+'px';el.style.maxHeight=Math.min(k?320:440,innerHeight-24)+'px';$('gpopB').scrollTop=0;
 const r=from&&from.isConnected?from.getBoundingClientRect():{left:innerWidth/2-w/2,top:innerHeight/2,bottom:innerHeight/2},h=el.offsetHeight,up=r.top-h-8;
 el.style.left=clamp(r.left,12,innerWidth-w-12)+'px';el.style.top=(up>=12?up:clamp(r.bottom+8,12,Math.max(12,innerHeight-h-12)))+'px';$('gpopX').focus({preventScroll:true})}
function gClose(refocus){const el=$('gpop');if(el.hidden)return;el.hidden=true;if(!refocus)return;
 // the card may have been redrawn with new figures since, so look for the same word again
 const b=GP.back&&GP.back.isConnected?GP.back:GP.g&&document.querySelector(`:is(#card,#tsay) [data-g="${GP.g}"]`);(b&&b.offsetParent?b:tourOpen()?SAY.e:$('c')).focus({preventScroll:true})}
function gUI(){$('gpopX').onclick=()=>gClose(true);
 document.addEventListener('click',e=>{const b=e.target.closest('.gw');if(b){if(!$('gpop').hidden&&GP.back===b)gClose(true);else gOpen(b.dataset.g,b)}else if(e.target.closest('.gall'))gOpen(null,GP.back)});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#gpop,.gw'))gClose(false)});
 $('gpop').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();gClose(true)}
  else if(e.key==='Tab'){const f=[...$('gpop').querySelectorAll('button,a[href],[tabindex="0"]')],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}})}

/* ---------- tapping the map during the journey on a phone: one short fact near the top, not a second window ---------- */
function tourFact(p){const el=$('tourFact'),o=p&&(p.site||p.node||p.line||p.city);let t='';
 const amt=v=>v>=1000?`${gw(v)} GW`:`${fmt(v)} MW`;
 if(o&&p.site){const out=o.out||0,kind=o.sub==='ps'?'pumped storage':o.t==='ic'?`cable to ${o.country}`:KIND[o.t].toLowerCase();
  const now=o.status==='build'?'still being built':o.status==='closed'?'closed':Math.abs(out)<1?'idle'+orNow():o.t==='ic'?`${out>0?'bringing in':'sending out'} ${amt(Math.abs(out))}${orNow()}`:out<0?`${o.t==='bat'?'charging with':'pumping uphill with'} ${amt(-out)}${orNow()}`:`${o.t==='bat'?'sending out':'making'} ${amt(out)}${orNow()}`;
  t=`<b>${esc(o.name)}</b>: ${esc(kind)}, ${now}.`}
 else if(o&&p.line)t=`<b>${esc(o.name||`${o.a.name} to ${o.b.name}`)}</b>: ${o.planned?'a link being built':`carrying about ${amt(Math.abs(o.flow))} (estimated)`}.`;
 else if(o&&p.node)t=`<b>${esc(o.name)}</b>: a substation, where lines meet.`;
 else if(o)t=`<b>${esc(o.name||o[0])}</b>: a town or city.`;
 el.innerHTML=t;clearTimeout(tourFact.t);if(t)tourFact.t=setTimeout(()=>el.textContent='',7e3)}

/* ---------- moving between scenes: fade out, move, fade in ----------
   Pins, lit lines, streams of light and the marker each have a strength (FX.a, 0 to 1) and a name for what they're showing (FX.cur).
   A new scene fades out only what changes, closes the labels, moves the camera, then fades the new things in.
   Reduced motion and the 2D map change in one simple cut. */
const FXK=['pins','glow','streams','ring','mach'];
const FX={cur:{cam:'',pins:'',glow:'',streams:'',ring:'',mach:''},a:{pins:0,glow:0,streams:0,ring:0,mach:0},to:{pins:0,glow:0,streams:0,ring:0,mach:0},q:null,V:null};
const fxNames=(V,i,k)=>({cam:V.camK+(tVal(V.low)||'')+(V.camK==='mach'?TOUR.site.name+TOUR.mk:V.camK==='line'?lnName(TOUR.ln||lnTop()):V.camK==='ctry'?TOUR.cty||ctryTop():V.camK==='src'?srcAt().name:V.camK==='flow'?tPin().s.name+tTown():V.camK==='lines'?lnName(lnT0()):V.camK==='kettle'&&LITE.on?(TOUR.i||TOUR.k?tTown():'gb'):V.ride?RIDE.site.name+RIDE.end.name+tTown():''),pins:V.pins?JSON.stringify([V.pins.types,V.pins.w,V.pins.cap]):'',glow:(V.glow||'')+(V.glow==='route'?'|'+RIDE.site.name+RIDE.end.name:''),streams:V.streams?'1':'',ring:V.ring?i+'.'+(TOUR_STEPS[i].B[k].ring?k:''):'',mach:V.mach?TOUR.mk+TOUR.site.name:''});
function fxSet(k,V){if(k==='pins')tourBeacons(V&&V.pins);else if(k==='streams')tourStreams(!!(V&&V.streams));
 else if(k==='mach'){if(V&&V.mach&&!LITE.on)machBuild(TOUR.mk);else machClear()}
 else if(k==='ring'){const r=V&&V.ring&&V.ring();r?tourRing(...r):tourRing(0,0,0,0,'#fff')}
 else{LHL.f=V&&V.glow?HL[V.glow]():null;tourGlow(V&&V.glow?GLOWS[V.glow]():null,V&&V.gw||1)}}
function tourScene(V,fresh){const want=fxNames(V,TOUR.i,TOUR.k),ch=FXK.filter(k=>FX.cur[k]!==want[k]),move=want.cam!==FX.cur.cam||(fresh&&TOUR.moved);FX.V=V;
 if(RM()||LITE.on){for(const k of ch)fxSet(k,V);for(const k of FXK)FX.a[k]=FX.to[k]=1;FX.cur=want;FX.q=null;tourVeil(V.veil||0);if(move){TOUR.moved=false;tourFly(CAMS[V.camK]())}tourLabels(V);LITE.dirty=true;return}
 for(const k of ch)FX.to[k]=0;if(move)LBLF=()=>0;
 FX.q={V,want,ch,move,fresh,t:0,ph:'out',pop:POP.on?.36:move?.2:0}}
// after switching between the 2D and 3D maps mid-journey: draw the scene afresh on the new one
function tourRedraw(){if(TOUR.i<0||!FX.V)return;for(const k of FXK){fxSet(k,null);FX.cur[k]='';FX.a[k]=0}FX.q=null;TOUR.moved=true;if(FX.V.site&&!HEROS.state&&!LITE.on)heroLoad();sayEnd();tourText(true);tourScene(FX.V,true)}
function fxTick(dt){const q=FX.q;let live=false;
 for(const k of FXK){const up=FX.to[k]>FX.a[k],r=up?(k==='pins'?1/BEA.rise:k==='mach'?1/.9:1/.5):1/.34;FX.a[k]=up?Math.min(FX.to[k],FX.a[k]+dt*r):Math.max(FX.to[k],FX.a[k]-dt*r);if(FX.a[k]>0)live=true}
 LHL.a=FX.a.glow;if(GLOW.a)GLOW.a.value=FX.a.glow;
 if(TOUR.i<0){if(!live&&FXK.some(k=>FX.cur[k])){for(const k of FXK){fxSet(k,null);FX.cur[k]=''}FX.cur.cam=''}return}
 if(!q)return;q.t+=dt;
 if(q.ph==='out'){if(q.t<q.pop||q.ch.some(k=>FX.a[k]>0)||(q.V.hero&&HEROS.state==='loading'&&MACH.site&&MACH.site.hero&&!MACH.site.hero.state&&q.t<4))return;
  for(const k of q.ch)fxSet(k,q.V);FX.cur=q.want;tourVeil(q.V.veil||0);q.ph='move';
  if(q.move){TOUR.moved=false;q.move=q.V.camK==='rideEnd'&&!q.fresh?rideGo():tourFly(CAMS[q.V.camK]())}}
 if(q.ph==='move'&&(!tween||tween.t>.94)){for(const k of FXK)FX.to[k]=1;q.ph='in'}
 if(q.ph==='in'&&!tween){tourLabels(q.V);FX.q=null}}

/* ---------- scene 3: the last day in seconds, with national totals only (each station's share is then an estimate) ---------- */
const DAY={on:false,H:null,st:'idle',i:0,t:0,acc:0,run:false,done:false,prev:null,scen:null,v:null};   // v: the view this scene last set, to notice when the visitor picks another
const DAY_S=40,dayFresh=H=>!!H&&Date.now()-dayEnd(H)<6*36e5,dayEnd=H=>H.t0+H.n*H.step;
const dayBest=()=>[HIST.H,DAY.got,histTrim(LIVE.hist),histTrim(SNAP.hist)].filter(H=>H&&H.n>12&&H.f).sort((a,b)=>dayEnd(b)-dayEnd(a))[0]||null;
// ask Elexon for the national totals unless a recent day is already here; if that fails, the saved copy is used
async function dayLoad(){const H=dayBest();if(DAY.st==='loading'||(H&&Date.now()-dayEnd(H)<40*60e3))return;DAY.st='loading';
 try{const j=r=>{if(!r.ok)throw 0;return r.json()},iso=d=>new Date(d).toISOString().slice(0,16)+'Z',t1=Math.floor(Date.now()/3e5)*3e5,t0=t1-24*36e5;
  const[fi,ws]=await Promise.race([new Promise((_,no)=>setTimeout(no,8e3)),Promise.all([fetch(`${API}/datasets/FUELINST/stream?publishDateTimeFrom=${iso(t0)}&publishDateTimeTo=${iso(t1+3e5)}`).then(j),
   fetch(`${API}/generation/actual/per-type/wind-and-solar?from=${iso(t0-4*36e5)}&to=${iso(t1)}&format=json`).then(j).then(d=>d.data).catch(()=>[])])]);
  const F=histTrim({...histFuel(fi,t0,t1),ws:histWS(ws),u:null});if(!F||F.n<12)throw 0;DAY.got=F;storeShow()}catch(e){}
 DAY.st='idle';if(DAY.on&&!DAY.H)dayBegin()}
function dayStart(){DAY.on=true;DAY.prev=VIEW;DAY.scen=state.scen;state.scen='live';if(TPM.saved)state.tod='auto';DAY.v=VIEW;dayLoad();if(DAY.st!=='loading'||dayFresh(dayBest()))dayBegin()}
function dayBegin(){const H=dayBest();if(!H){if(DAY.st!=='loading')DAY.st='none';tourText();return}DAY.H={...H,u:null};DAY.t=DAY.acc=0;DAY.done=false;DAY.run=false;DAY.want=null;dayShow(H.n-1);tourText(true)}
function dayShow(i){const H=DAY.H;DAY.i=clamp(Math.round(i),0,H.n-1);VIEW=DAY.v=frameAt(H,DAY.i);update();setMood();dayCard()}
// the visitor used 24h, Live or a what-if meanwhile: their choice stands
const dayTaken=()=>VIEW!==DAY.v||state.scen!=='live';
function dayStop(){if(!DAY.on)return;DAY.on=DAY.run=DAY.hold=false;DAY.H=null;const mine=VIEW===DAY.v;if(mine)VIEW=DAY.prev;if(mine&&state.scen==='live')state.scen=DAY.scen;if(TPM.saved)state.tod='day';update();setMood()}
function dayTick(dt){if(!DAY.on||!DAY.H||FX.q)return;
 // dragging: the clock keeps up with the finger, and the map follows a few times a second
 if(DAY.want!=null){DAY.acc+=dt;if(DAY.acc>=.14){DAY.acc=0;const i=DAY.want;DAY.want=null;dayShow(i)}return}
 if(!DAY.run)return;if(dayTaken()){DAY.run=false;dayCard();return}DAY.t+=dt;DAY.acc+=dt;const gap=RM()?.8:.25;if(DAY.acc<gap)return;DAY.acc=0;
 const f=Math.min(1,DAY.t/DAY_S);if(f>=1){DAY.run=false;DAY.done=true}dayShow(f*(DAY.H.n-1))}
function dayToggle(){if(!DAY.H)return;if(DAY.run)DAY.run=false;else{dayMine();DAY.t=DAY.done||DAY.i>=DAY.H.n-1?0:DAY.i/(DAY.H.n-1)*DAY_S;DAY.done=false;DAY.run=true;DAY.acc=9}dayCard()}
// the scene takes the figures back if the visitor had picked a what-if or another time meanwhile
function dayMine(){if(dayTaken()){if(VIEW!==DAY.v)DAY.prev=VIEW;DAY.scen=state.scen;state.scen='live';DAY.v=VIEW}}
function dayDrag(i,now){if(!DAY.H)return;dayMine();DAY.run=false;DAY.done=false;DAY.i=clamp(Math.round(i),0,DAY.H.n-1);if(now){DAY.want=null;dayShow(DAY.i)}else{DAY.want=DAY.i;dayCard()}}
// four times of day worth a look, in the order they come in the last 24 hours
function dayStops(){const H=DAY.H;if(!H)return[];if(H.stops)return H.stops;const m=[...Array(H.n)].map((_,i)=>{const[a,b]=ukTime(H.t0+i*H.step).split(':');return a*60+ +b});
 return H.stops=[['3am',180],['Breakfast',450],['Noon',720],['Teatime',1050]].map(([n,t])=>{let b=0,bd=1e9;m.forEach((v,i)=>{const d=Math.min(Math.abs(v-t),1440-Math.abs(v-t));if(d<bd){bd=d;b=i}});return[n,b,bd]}).filter(s=>s[2]<=30).sort((a,b)=>a[1]-b[1])}
const dayClock=()=>{const t=new Date(DAY.H.t0+DAY.i*DAY.H.step),d=t.toDateString()===new Date().toDateString()?'Today':t.toDateString()===new Date(Date.now()-864e5).toDateString()?'Yesterday':t.toLocaleDateString('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short'});return`${d} ${ukTime(t)}`};
function vDay(){if(DAY.on&&!DAY.H)return'';const miss=DAY.H?{all:' (no figures)',some:' (some missing)'}[sunMiss(DAY.H)]||'':'';const K=[['nuc','Nuclear'],['bio','Biomass'],['hyd','Hydro'],['off','Wind'],['sol','Solar'],['gas','Gas'],['ic','Imports']];
 return`<div class="tvis tday"><div class="tdayr"><button type="button" id="dayBtn"></button><b id="dayT" aria-hidden="true"></b></div><p class="tdaym" id="dayM"></p><div class="tdayc"><canvas id="dayC" role="img" aria-label="Chart of the last day: how much each source made, stacked"></canvas><input type="range" id="dayR" min="0" max="${DAY.H?DAY.H.n-1:1}" step="1" aria-label="Time of day"></div><div class="tseg tstop" role="group" aria-label="Jump to a time">${dayStops().map(([n,i],j)=>`<button type="button" id="st-${j}" data-stop="${i}">${n}</button>`).join('')}</div><ul class="tkey tpins">${K.map(([k,n])=>`<li><img src="${k==='off'?pinImg('wind',tWindCol):pinImg(k,(META[k]||TYPES[k]).c)}" alt="" width="16" height="20">${n}${k==='sol'?miss:''}</li>`).join('')}</ul></div>`}
function dayCard(){const b=$('dayBtn');if(!b||!DAY.H)return;const w=DAY.run?'Pause':DAY.done||DAY.i>=DAY.H.n-1?'Play the day':'Carry on';if(b.dataset.w!==w){b.dataset.w=w;b.innerHTML=(DAY.run?ICO_PAUSE:ICO_PLAY)+`<span>${w}</span>`;b.setAttribute('aria-label',DAY.run?'Pause the day':w==='Carry on'?'Carry on with the day':w)}
 $('dayT').textContent=dayClock();{const x=$('dayR');if(+x.value!==DAY.i)x.value=DAY.i;if(DAY.want==null){const T=tMix().filter(m=>m.k!=='oth').slice(0,3),w=T.map(m=>`${m.n} ${Math.round(m.p*100)}%`).join(', ');$('dayM').innerHTML=dayWords(w);x.setAttribute('aria-valuetext',`${dayClock()}. ${w}`)}for(const b of document.querySelectorAll('[data-stop]'))b.setAttribute('aria-pressed',Math.abs(b.dataset.stop-DAY.i)<=1)}const c=$('dayC'),cw=c.offsetWidth+document.fonts.status;if(c.dataset.w!==cw&&c.offsetWidth){c.dataset.w=cw;dayRoom();drawSpark(c,DAY.H)}}
// the sentence above the slider always has room for its longest words, so the slider can't move under a finger as the sources change
const dayWords=w=>`<span class="tboil">Britain’s power: </span><b>${w}</b>`;
function dayRoom(){const m=$('dayM'),h=m.innerHTML;m.style.minHeight='';m.innerHTML=dayWords('Nuclear 38%, Biomass 28%, Imports 28%');const n=m.offsetHeight;m.innerHTML=h;m.style.minHeight=n+'px'}

/* ---------- scene 1: the kettle ---------- */
const KET={m:null,st:null,a:0,to:0};
function ketGlow(on){KET.to=on?1:0;if(LITE.on||KET.m||!on)return;tourHalo(true);HALO.m.visible=false;KET.m=new THREE.Sprite(HALO.m.material.clone());KET.m.renderOrder=6;KET.m.position.set(...atHome(...KETP)());KET.m.scale.set(.05*HOME.sc,.05*HOME.sc,1);scene.add(KET.m);
 // steam from the spout
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const map=new THREE.CanvasTexture(c);KET.st=[...Array(6)].map((_,k)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));s.renderOrder=7;s.userData.ph=k/6;scene.add(s);return s})}
function ketTick(dt){if(!KET.m)return;KET.a=RM()?KET.to:clamp(KET.a+Math.sign(KET.to-KET.a)*Math.min(Math.abs(KET.to-KET.a),dt*2),0,1);const on=KET.a>.01&&!!HOME.kit&&HOME.kit.visible,t=performance.now()/1e3;
 // it wobbles as it boils, unless the visitor asked for less motion
 if(HOME.ket){const w=on&&!RM()?KET.a*(.7+.3*Math.sin(t*4.3)):0;HOME.ket.rotation.z=w*.04*Math.sin(t*34);HOME.ket.rotation.x=w*.02*Math.sin(t*27);HOME.ket.position.y=.0272+w*.0005*Math.abs(Math.sin(t*34))}
 KET.m.visible=on;KET.m.material.opacity=KET.a*.5;if(HOME.mats&&HOME.mats.klight)HOME.mats.klight.color.setHex(KET.a>.3?0xffb02e:0x5a2a22);
 for(const s of KET.st){s.visible=on;if(!on)continue;const f=RM()?s.userData.ph:(t*.45+s.userData.ph)%1,p=atHome(KETP[0]-11-f*5,KETP[1],40+f*24)();s.position.set(p[0]+Math.sin(t*1.3+s.userData.ph*9)*.0012*HOME.sc*f,p[1],p[2]);s.scale.setScalar((.006+.014*f)*HOME.sc);s.material.opacity=KET.a*.75*Math.sin(Math.PI*Math.min(1,f*1.05))}}

/* ---------- scene 1: what else is plugged in ---------- */
function vApps(){return`<p class="tcap" id="appsL">What else is plugged in?</p><div class="tsrc apps" role="group" aria-labelledby="appsL">${Object.entries(APPL).map(([k,a])=>`<button type="button" id="a-${k}" data-app="${k}" aria-pressed="${k===TOUR.app}" aria-label="${a.n}"><svg viewBox="0 0 24 24" aria-hidden="true">${a.ic}</svg>${a.s}</button>`).join('')}</div>`}
function appPick(k){TOUR.app=k===TOUR.app?null:k;TOUR.more=false;SAY.t=0;SAY.K='';tourText(true);sayNew()}
// a tap on the kitchen itself: the nearest thing wins
function appTap(x,y){if(LITE.on)return false;let b=null,bd=52;for(const[k,p]of[['',KETP],...Object.entries(APPL).map(([k,a])=>[k,a.at])]){const q=tXY(atHome(...p)()),d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=k}}
 if(b===null)return false;b?TOUR.app!==b&&appPick(b):tourAct();return true}

/* ---------- the visitor's town, kept only in their own browser ---------- */
// [name, lon, lat, 1 if in Northern Ireland, other name]
const TPLACES=()=>CITIES.map(c=>[c[0],c[1],c[2],0,CITY_ALT[c[0]]||'']).concat(PLACES.map(p=>[placeName(p),p[1],p[2],p[3],p[5]]));
// a Northern Ireland town is on another grid, so the lights go to the example street instead
const tourTo=()=>TOUR.town&&!tNI()?P(TOUR.town[1],TOUR.town[2]):[HOME.x,HOME.z];
const tNI=()=>!!TOUR.town&&TOUR.town[3]===1;
const tTown=()=>TOUR.town?TOUR.town[0]:'';
function townLoad(){try{const n=localStorage.getItem('gbmap.town');TOUR.town=n&&TPLACES().find(p=>p[0]===n)||null}catch(e){}}
// choosing a town, or the example street, leads straight on to the kettle
function townSet(p){TOUR.town=p;TOUR.ask=0;try{p?localStorage.setItem('gbmap.town',p[0]):localStorage.removeItem('gbmap.town')}catch(e){}SAY.focus=true;tourNext()}
function vTown(){const ex='<button type="button" id="townEx" data-town="">Use the example street</button>';
 if(TOUR.town&&!TOUR.ask)return`<button type="button" class="tgo" id="townYes" data-town="${esc(tTown())}">Yes, start in ${esc(tTown())}</button><div class="ttown"><button type="button" id="townBtn">Change town</button>${ex}</div>`;
 return`<div class="ttown"><label for="townQ">Your town or city</label><input id="townQ" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Try Cardiff or Leeds"><div id="townL" role="group" aria-label="Matching places"></div><small>Saved only in this browser.</small>${ex}</div>`}
function townFind(q){q=plain(q.trim());const L=$('townL');if(!q){L.innerHTML='';return}const sc=n=>{n=plain(n);return n===q||n.startsWith(q+' (')?-1: n.startsWith(q)?0:n.includes(' '+q)||n.includes('/'+q)?1:9},H=TPLACES().map(p=>[Math.min(sc(p[0]),p[4]?sc(p[4]):9),p]).filter(a=>a[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,4);
 L.innerHTML=H.length?H.map(([,p])=>`<button type="button" data-town="${esc(p[0])}">${esc(p[0])}</button>`).join(''):'<span>Not on the list. Try the nearest larger town.</span>'}

/* ---------- scene 5: the big lines, one at a time, and the cables abroad ---------- */
const lnAll=()=>lines.filter(l=>!l.planned&&(l.kv===400||l.kv===275||l.kv==='HVDC'));
const lnTop=()=>lnAll().reduce((a,l)=>Math.abs(l.flow)>Math.abs(a.flow)?l:a);
const lnName=l=>l.name||`${l.a.name} to ${l.b.name}`;
const lnPts=l=>{const o=[],p=l.poly&&l.mode==='dc'?l.poly:[[l.a.x,l.a.z],[l.b.x,l.b.z]];for(let i=1;i<p.length;i++)for(let k=i>1?1:0;k<=8;k++){const f=k/8,x=p[i-1][0]+(p[i][0]-p[i-1][0])*f,z=p[i-1][1]+(p[i][1]-p[i-1][1])*f;o.push([x,Math.max(0,groundY(x,z))+.9,z])}return o};
const lnMid=l=>{const p=lnPts(l);return p[p.length>>1]};
const LNKEY=a=>tKey(a).replace('tkey','tkey tlk4');
const LNH={m:null,l:null,o:0};   // the chosen line, picked out in white
function lnHi(l){if(l===LNH.l)return;if(LNH.m){scene.remove(LNH.m);LNH.m.children.forEach(m=>m.geometry.dispose());LNH.t.dispose();LNH.m=null}LNH.l=l;if(!l||LITE.on)return;LNH.m=new THREE.Group();const P3=typeof l==='string'?icOf(l).map(s=>[[s.x,.7,s.z],[(s.x+s.cx)/2,.7,(s.z+s.cz)/2],[s.cx,.7,s.cz]]):[lnPts(l)];
 LNH.t=new THREE.ShaderMaterial({uniforms:{o:{value:0},uW:GLOW.w},transparent:true,depthTest:false,depthWrite:false,vertexShader:'uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.42*(uW-1.),1.);}',fragmentShader:'uniform float o;void main(){gl_FragColor=vec4(1.,1.,1.,o);}'});for(const p of P3){const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),48,.42,8),LNH.t);m.renderOrder=6;m.frustumCulled=false;LNH.m.add(m)}scene.add(LNH.m)}
function lnTick(dt){const B=tBeat(),want=!B?null:B.ctry?FX.cur.glow==='ics'?TOUR.cty||ctryTop():null:B.hl&&FX.cur.glow==='net'?TOUR.ln||lnTop():null,st=RM()||LITE.on?1:dt/.35;
 // the old one fades out before the new one fades in
 if(want===LNH.l)LNH.o=Math.min(1,LNH.o+st);else if((LNH.o=Math.max(0,LNH.o-st))<=0||!LNH.m)lnHi(want);if(LNH.m)LNH.t.uniforms.o.value=.9*LNH.o*FX.a.glow}
// fly to another line, or out to see them all
function lnPick(l){TOUR.ln=l;TOUR.lnFar=0;LITE.dirty=true;tourBeat(1)}
function lnFar(on){if(!TOUR.ln)TOUR.ln=lnTop();TOUR.lnFar=on;LITE.dirty=true;tourBeat(1)}
// the next busiest line that isn't right beside the last few
function lnNext(){const L=lnAll().sort((a,b)=>Math.abs(b.flow)-Math.abs(a.flow)),c=TOUR.ln||L[0],seen=TOUR.lnS=(TOUR.lnS||[]).concat(c).slice(-8),d=l=>{const a=lnMid(l),b=lnMid(c);return Math.hypot(a[0]-b[0],a[2]-b[2])};lnPick(L.find(l=>!seen.includes(l)&&d(l)>12)||L.find(l=>l!==c))}
// how many links a set of map entries stands for: one entry can be two (IFA and ElecLink)
const icN=S=>S.reduce((a,s)=>a+(s.codes||[0]).length,0);
const icOf=c=>SITES.filter(s=>s.t==='ic'&&s.country===c&&s.status!=='build'&&s.status!=='closed'&&s.cx!=null).sort((a,b)=>Math.abs(b.out||0)-Math.abs(a.out||0));
const ctryTop=()=>(tCountries()[0]||['France'])[0],ctryN=c=>c==='Northern Ireland'?'Northern Ireland, on its own grid with Ireland,':c;
const ctryAt=c=>{const s=icOf(c)[0];return s?[(s.x+s.cx)/2,.4,(s.z+s.cz)/2]:null};
// the visitor has moved the map, so go back to the subject even if it's the same one as before
function camAgain(){if(TOUR.moved)FX.cur.cam=''}
function ctryPick(c){TOUR.cty=c;LITE.dirty=true;camAgain();tourBeat(TOUR.k)}
/* names that stay on the map while a pop-out is open: the two ends of the chosen line, and each cable's country.
   Each tag tries a few places along its cable, clear of the pop-out, the panels, the city labels and the other tags; cables to one country share a tag where theirs would collide */
const TAGS={L:[],k:'',n:0,dirty:true};
const lnTags=()=>{if(TOUR.lnFar)return[];const l=TOUR.ln||lnTop(),p=lnPts(l);return[[l.a.name,p[0]],[l.b.name,p[p.length-1]]].map(([t,q])=>({t,g:t,on:1,at:[q]}))};
const icTags=()=>{const c0=TOUR.cty||ctryTop(),small=innerWidth<=700||innerHeight<=500,O=[];
 for(const[c]of tCountries()){const S=icOf(c),pt=s=>[.6,.75,.45,.9,.3].map(f=>[s.x+(s.cx-s.x)*f,.4,s.z+(s.cz-s.z)*f]);if(small||S.length<2)O.push({t:c,n:icN(S),g:c,on:c===c0,at:S.flatMap(pt)});else for(const s of S)O.push({t:c,n:1,c:icN([s]),g:c,on:c===c0,at:pt(s)})}
 return O.sort((a,b)=>b.on-a.on)};
const tagT=o=>o.t+(o.n>1?` · ${o.n} links`:'');
function tagEl(o){const e=document.createElement('span');e.className='ttag';e.textContent=tagT(o);$('tpops').append(e);o.e=e;o.w=e.offsetWidth;o.h=e.offsetHeight}
function tagTick(){const B=tBeat(),show=!!B&&!!B.tags&&SAY.on&&!SAY.bye&&!TOUR.more&&!$('tour').hidden,L=show?B.tags():null,k=L?L.map(o=>tagT(o)+o.on).join()+innerWidth:'';
 if(k!==TAGS.k){TAGS.k=k;for(const o of TAGS.L){const e=o.e;e.classList.remove('show');setTimeout(()=>e.remove(),RM()?0:350)}TAGS.L=L||[];TAGS.L.forEach(tagEl);TAGS.dirty=true}
 if(!TAGS.L.length)return;const pos=TAGS.L.map(o=>o.at.map(tXY)),now=pos.map(p=>p[0].slice(0,2).map(Math.round).join()).join()+SAY.p;
 if(now!==TAGS.p){TAGS.p=now;TAGS.dirty=true}if(!TAGS.dirty)return;TAGS.dirty=false;
 const R_=i=>{const e=$(i);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.height?[r.left,r.top,r.right,r.bottom]:null},pan=['tsay','tour','hud','bar','gpop','card'].map(R_).filter(Boolean),block=pan.concat(SAY.hot?[[SAY.hot[0]-40,SAY.hot[1]-40,SAY.hot[0]+40,SAY.hot[1]+40]]:[],LITE.on?[]:labels.filter(l=>l.vis).map(l=>[l.sx-l.w/2,l.sy-l.h-8,l.sx+l.w/2,l.sy-8])),W=innerWidth,H=innerHeight;
 // only places that can be seen are named
 const put=(o,P2)=>{for(const[x,y,z]of P2)if(z&&x>0&&y>0&&x<W&&y<H&&!pan.some(q=>rHit([x,y,x,y],q)))for(const[a,b]of[[0,-.9],[0,.9],[.62,0],[-.62,0],[.6,-1],[-.6,-1],[.6,1],[-.6,1],[0,-2],[0,2],[1.1,0],[-1.1,0],[1,-1.6],[-1,-1.6],[1,1.6],[-1,1.6],[0,-3.2],[0,3.2],[1.2,-2.8],[-1.2,-2.8],[1.2,2.8],[-1.2,2.8],[1.7,0],[-1.7,0]]){const r=[x+a*o.w-o.w/2,y+b*o.h-o.h/2,0,0];r[2]=r[0]+o.w;r[3]=r[1]+o.h;if(r[0]<6||r[1]<6||r[2]>W-6||r[3]>H-6||block.some(q=>rHit(r,q,3)))continue;return r}return null};
 // a country whose cables can't each have a name gets one name for them all
 const lay=()=>{const base=block.length;for(let i=0;i<TAGS.L.length;i++){const o=TAGS.L[i];o.r=put(o,o.at.map(tXY));if(o.r)block.push(o.r);else if(o.n===1&&TAGS.L.some(q=>q!==o&&q.g===o.g)){const S=TAGS.L.filter(q=>q.g===o.g),m={...o,n:S.reduce((a,q)=>a+(q.c||1),0),at:S.flatMap(q=>q.at)};S.forEach(q=>q.e.remove());TAGS.L=TAGS.L.filter(q=>!S.includes(q));TAGS.L.unshift(m);tagEl(m);block.length=base;return false}}return true};
 for(let n=0;n<8&&!lay();n++);
 for(const o of TAGS.L){o.e.classList.toggle('on',!!o.on);o.e.classList.toggle('show',!!o.r);if(o.r)o.e.style.transform=`translate(${Math.round(o.r[0])}px,${Math.round(o.r[1])}px)`}}
// how far a tap is from a path on the screen
function pathDist(P3,x,y){let d=1e9,a=null;for(const p of P3){const b=tXY(p);if(a&&a[2]&&b[2]){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);d=Math.min(d,Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t))}a=b}return d}
function lineTap(x,y){let b=null,bd=24;for(const l of lnAll()){const d=pathDist(lnPts(l),x,y);if(d<bd){bd=d;b=l}}if(b)lnPick(b);return!!b}
function ctryTap(x,y){const g=TAGS.L.find(o=>o.r&&rHit([x,y,x,y],o.r,8));if(g){ctryPick(g.g);return true}
 let b=null,bd=30;for(const[c]of tCountries())for(const s of icOf(c)){const d=pathDist([[s.x,.4,s.z],[s.cx,.4,s.cz]],x,y);if(d<bd){bd=d;b=c}}if(b)ctryPick(b);return!!b}

/* ---------- running the tour ---------- */
function tourOpen(){return !$('tour').hidden}
function tourStart(i=0,k=0){if(Array.isArray(i))[i,k]=i;if(typeof mixOpen==='function'&&!$('mixMore').hidden)mixOpen(false);for(const p of PANELS)if(!$(p).hidden)toggle(p,false);if(typeof select==='function')select(null);
 // a replay in progress stops where it is; the offer of the 2D map waits until the journey closes
 if(RP.play)rpStop();if(!$('liteAsk').hidden){$('liteAsk').hidden=true;LITE.asked=false;setTimeout(liteOffer,4e3)}
 TOUR.ret=null;TOUR.moved=true;TOUR.pre=0;$('hint').hidden=true;$('tour').hidden=false;document.body.classList.add('touring');tourPres(true);gClose(false);TOUR.guess=TOUR.src=TOUR.srcS=TOUR.srcC=TOUR.ln=TOUR.cty=TOUR.mk=null;TOUR.srcN=TOUR.lnFar=TOUR.taught=0;TOUR.app=null;TOUR.late=i>0?1:0;tourGo(i,k);SAY.focus=true}
/* keep each scene's subject in the middle of the space the pop-out leaves: the camera's view is shifted, eased so it never jumps */
const TVO={x:0,y:0,vx:0,vy:0,on:false,p:null};
function tourView(dt){const w=innerWidth,h=innerHeight;
 if(TOUR.i>=0){if(TOUR.rw!==w||TOUR.rh!==h){const z=TOUR.rw,tt=tTight();if(z&&tt!==TOUR.tt)tourText(true);/* a small screen gets fewer words: say them again when a turn or resize makes it small */TOUR.tt=tt;TOUR.rw=w;TOUR.rh=h;if(z&&!FX.q&&!TOUR.moved&&FX.V&&!/^(kettle|gsp|prim|box|meter)$/.test(FX.V.camK))tourFly(CAMS[FX.V.camK]())}const to=tourAim();
  if(RM()){TVO.x=to.x;TVO.y=to.y;TVO.vx=TVO.vy=0}else for(const[a,v]of[['x','vx'],['y','vy']]){TVO[v]+=((to[a]-TVO[a])*20-TVO[v]*9)*dt;TVO[a]+=TVO[v]*dt}TVO.on=true}
 else{if(!TVO.on)return;// the journey has closed: the picture stays put, and the shift fades out only as the visitor moves the map
  if(TVO.p){const f=Math.exp(-3*TVO.p.distanceTo(camera.position)/camera.position.distanceTo(controls.target));TVO.x*=f;TVO.y*=f;TVO.p.copy(camera.position)}else TVO.p=camera.position.clone();
  if(Math.abs(TVO.x)<.5&&Math.abs(TVO.y)<.5){camera.clearViewOffset();TVO.on=false;return}}
 camera.setViewOffset(w,h,TVO.x,TVO.y,w,h)}
function tourEnd(next){$('chapters').close();$('tour').hidden=true;gClose(false);tourPops([]);dayStop();ketGlow(false);TVO.vx=TVO.vy=0;TVO.p=null;tween=null;rideTick();document.body.classList.remove('touring');TOUR.i=-1;TOUR.rw=0;TOUR.hold=true;sayEnd();sayShow(false);tagTick();$('tourFact').textContent='';BEA.sel=null;TOUR.fill=1;document.body.classList.remove('tquiet','tfill','tidle','tcalm');
 // whatever the scene had lit up fades away
 FX.q=null;FX.V=null;for(const k of FXK){FX.to[k]=0;if(RM()||LITE.on)FX.a[k]=0}VEIL.t=0;if(RM()){VEIL.a=0;if(VEIL.m)VEIL.m.visible=false}LBLF=null;if(LITE.on)fxTick(0);if(next===true)tourLive();else tourPres(false);LITE.dirty=true;
 const b=TOUR.ret||$('tourBtn');(b&&b.offsetParent?b:LITE.on?$('lite'):$('c')).focus({preventScroll:true});hint()}
// k: which moment to land on; -1 for the last (used by Back)
function tourGo(i,k=0){const S=TOUR_STEPS;i=clamp(i,0,S.length-1);const st=S[i];sayHold();dayStop();TOUR.i=i;TOUR.k=0;
 // the station to look inside is chosen on arrival, so new figures don't change it half-way through
 if(st.site){machPick(MKEYS.includes(TOUR.src)?TOUR.src:MKEYS.includes(tTopK())?tTopK():'gas');if(k!==0)MACH.lv=2;if(!HEROS.state&&!LITE.on)heroLoad()}
 TOUR.pin=null;TOUR.l0=null;if(i!==0)TOUR.app=null;if(i===2){if(!TOUR.src)TOUR.src=tTopK();TOUR.srcC=TOUR.src==='oth'?srcFar(tTopK()):TOUR.srcS||srcFar(TOUR.src)}
 TOUR.sim=null;if(st.freq)TOUR.fqAt=0;if(!st.kit)ketGlow(false);if(st.ride)ridePlan();if(st.day)dayStart();
 journeyChapter(i);$('tourN').textContent=`Scene ${i+1} of ${S.length}: ${st.h}`;$('tourH').textContent=st.h;
 [...$('tourNav').children].forEach((b,j)=>{b.className=j<i?'done':j===i?'on':'';j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 tourBeat(k<0?st.B.length-1:clamp(k,0,st.B.length-1),true)}
// one moment: its words, what to touch, and what the map shows
const tBeat=()=>TOUR.i<0?null:TOUR_STEPS[TOUR.i].B[TOUR.k];
function tourBeat(k,fresh){journeyFold(false);const st=TOUR_STEPS[TOUR.i],B=st.B[k],last=TOUR.i===TOUR_STEPS.length-1&&k===st.B.length-1,a=document.activeElement;SAY.fid=!fresh&&k===TOUR.k&&SAY.e.contains(a)?a.id:'';TOUR.k=k;TOUR.html='';TOUR.more=false;TOUR.ask=0;gClose(false);$('tourFact').textContent='';
 // someone working through the pop-outs by keyboard is taken to each new one
 SAY.focus=SAY.focus||!a||a===document.body||SAY.e.contains(a)||a===$('thot');SAY.new=true;SAY.t=0;
 const keep=sayHold();if(!keep){sayEnd();sayShow(false)}
 // the line and the country being looked at stay the same if the figures change
 if(B.lines&&!TOUR.ln)TOUR.ln=lnTop();if(B.ctry&&!TOUR.cty)TOUR.cty=ctryTop();
 if(!fresh&&st.freq)TOUR.sim=null;HOLD.go=HOLD.held=false;HOLD.f=0;if(st.kit)ketGlow(TOUR.i?k===0&&!!fresh:k>1);
 const b=document.body.classList;if(!keep)b.toggle('tquiet',tKit());b.toggle('tfill',!!st.fill);TOUR.fill=st.fill&&!RM()?0:1;$('bar').style.setProperty('--fill',TOUR.fill);
 BEA.sel=null;if(B.pick){if(!TOUR.src)TOUR.src=tTopK();BEA.sel=TOUR.src}
 const V={...st,...B};if(V.camK==='line'&&TOUR.lnFar)V.camK='gb';
 tourText(true);tourScene(V,fresh);if(st.day)dayCard();
 $('tourBack').disabled=TOUR.i===0&&k===0;$('tourNext').disabled=last}
// the mix bar fills, and the streams start, one source at a time
function fillTick(dt){if(TOUR.fill>=1||FX.q||FX.to.streams<1)return;TOUR.fill=Math.min(1,TOUR.fill+dt/3);$('bar').style.setProperty('--fill',TOUR.fill.toFixed(3))}
function tourNext(){if(rideSkip())return;const n=TOUR_STEPS[TOUR.i].B.length;if(TOUR.k<n-1)tourBeat(TOUR.k+1);else if(TOUR.i<TOUR_STEPS.length-1)tourGo(TOUR.i+1);else tourEnd()}
function tourBack(){if(TOUR.k>0)tourBeat(TOUR.k-1);else if(TOUR.i>0)tourGo(TOUR.i-1,-1)}
/* every word the glossary explains is underlined the first time it appears in a pop-out or answer. More exact words come first, so "grid supply point" beats "grid" */
const GLW=[['gsp','grid supply points?'],['primary','primary substations?'],['distsub','(?:secondary|distribution) substations?'],['substation','substations?'],['transmission','high-voltage lines|transmission network|national network'],['distribution','distribution network'],['interconnector','interconnectors?|cables under the sea|cables from abroad'],['hvdc','undersea cables?'],['pumped','pumped storage|pumped uphill|pump water back up'],['battery','batter(?:y sites|y storage|ies|y)'],['curtail','paid to make less'],['rooftop','rooftop (?:panels|solar)'],['heatpump','heat pumps?'],['carbon','carbon (?:intensity|figure)'],['frequency','frequency|hertz|Hz'],['voltage','volts|voltage'],['energy','energy|kWh'],['demand','demand'],['capacity','capacity'],['grid','grid'],['power','GW|MW|gigawatts?'],['power','power(?! station| line|ful)']];
const GLR=new RegExp('\\b(?:'+GLW.map(a=>'('+a[1]+')').join('|')+')\\b','gi');
function gloss(h){const seen={};let off=0;return h.split(/(<[^>]*>)/).map(s=>{if(s[0]==='<'){if(/^<(button|h3|a|svg|small)\b/.test(s))off++;else if(/^<\/(button|h3|a|svg|small)>/.test(s))off--;return s}
 return off?s:s.replace(GLR,(m,...g)=>{const i=g.findIndex((x,j)=>j<GLW.length&&x!=null);if(seen[i])return m;seen[i]=1;return gw_(GLW[i][0],m)})}).join('')}
const tVal=(x,s)=>typeof x==='function'?x(s):x;
function tourHtml(i,k,open){const st=TOUR_STEPS[i],B=st.B[k],s=st.site?TOUR.site:null,lite=LITE.on;let h='',L=[];
 const ask=B.ask?(typeof B.ask==='function'?B.ask(s):B.ask):B.ask===undefined&&st.m?[st.q||'Tell me more',st.m]:null,q=o=>ask?`<button type="button" class="task" id="tourMore" aria-expanded="${o}"><span>${o?'Back':ask[0]}</span></button>`:'';
 // learn more: the same pop-out carries on with the answer, and goes back to where it was
 if(open&&ask){let x='';try{x=ask[1](s)}catch(e){}return{h:`<h3>${ask[0]}</h3><div class="tans">${gloss(x)}${st.g?'<p><button type="button" class="tmore gw">What do these words mean?</button></p>':''}</div>${q(true)}`,L}}
 try{L=B.L?B.L(s):[];h=`${B.hd&&B.hd(s)?`<h3>${B.hd(s)}</h3>`:''}${gloss(`<p>${B.t(s)}</p>`)}`}catch(e){L=[];h='<p>Figures are still loading.</p>'}
 if(!(R.demand>0)&&!st.nofig)h='<p class="mute">Live figures are temporarily unavailable, so some may read zero.</p>'+h;
 try{if(B.v)h+=B.v===vFreq?B.v(i===TOUR.i?k:0):B.v(s)}catch(e){}
 // the labels' words, for screen readers; on the 2D map everyone sees them, because it can't point at the 3D models
 if(L.length)h+=`<ul class="${lite?'tlist2':'vh'}" aria-label="On the map">${L.map(([,a,b])=>`<li><b>${esc(a)}</b>: ${esc(b)}</li>`).join('')}</ul>`;
 if(!B.act&&B.go!==null)h+=`<button type="button" class="tgo" id="tourGo">${tVal(B.go,s)||(i===TOUR_STEPS.length-1&&k===st.B.length-1?'Explore the map':'Carry on')}</button>`;
 return{h:h+q(false),L}}
function tourText(force){if(TOUR.i<0||SAY.bye)return;const{h,L}=tourHtml(TOUR.i,TOUR.k,TOUR.more);tourPops(TOUR.more?[]:L);
 if(h===TOUR.html&&!force)return;if(TOUR.ask&&!force)return;const B=tBeat(),b=$('tourBody'),a=document.activeElement,f=a&&b.contains(a)&&a.id;TOUR.html=h;$('tourH').textContent=TOUR_STEPS[TOUR.i].h;b.innerHTML=h;if(SAY.rk!==TOUR.i+'.'+TOUR.k||!SAY.on){SAY.rk=TOUR.i+'.'+TOUR.k;SAY.r=0;SAY.rd=readT()}SAY.e.dataset.scene=TOUR.i+1;SAY.e.classList.toggle('wide',!!b.querySelector('.tsrc,.tcs'));if(DAY.on){dayCard();if(!SAY.r)SAY.rd=readT()}
 const w=B.act;$('thotT').textContent=w?tVal(w.label):'';$('thotI').innerHTML=w?w.ic?w.ic():LITE.on?w.ic2?w.ic2():'':'':'';$('thot').classList.toggle('solid',!!(w&&(w.ic||(LITE.on&&w.ic2))));
 if(f)($(f)||SAY.e).focus({preventScroll:true})}

/* ---------- the pop-out: placed once the map has finished moving, clear of the thing it describes, the thing to touch, and as many pins as it can.
   It then stays put while the visitor reads; only its line follows the map ---------- */
const SAY={e:$('tsay'),bye:0,bt:0,r:0,rd:0,on:false,p:null,w:0,h:0,t:0,new:false,focus:false,g:null};
const pinPx=v=>LITE.on?15+Math.sqrt(v)*.42:(.013+Math.sqrt(v)*.00085)*1.25*innerHeight/(2*Math.tan(camera.fov*Math.PI/360))*BEA.w;
// where a map point [x, y, z] is on the screen, on either map
function tXY(p){if(LITE.on){const[a,b]=liteS(p[0],p[2]);return[a,b,true]}_pv.set(...p).project(camera);return[(_pv.x+1)/2*innerWidth,(1-_pv.y)/2*innerHeight,_pv.z<1]}
function tPins(){const O=[];if(BEA.on)for(const k of BEA.keys)for(const p of BEA.by[k]){const v=BEA.cap?p.s.mw||0:p.s.out||0,rest=v<20;if(rest&&!beaRest(k))continue;const[x,y,ok]=tXY([p.x,p.y,p.z]);if(ok)O.push({k,p,v:Math.max(0,v),x,y,h:pinPx(rest?0:v),rest})}return O}
// the words first, then the invitation: the glowing spot and the yellow button stay calm until there's been time to read
const readT=()=>{let n=0;for(const e of $('tourBody').querySelectorAll('h3,p,.tkey'))n+=e.textContent.trim().split(/\s+/).length;return clamp(1+n/3.8,2.5,12)};
// new words in the same pop-out: a clear change, and time to read them. A small reply needs less
function sayNew(max=12){const b=$('tourBody');SAY.r=0;SAY.rd=Math.min(max,readT());b.classList.remove('tnew');void b.offsetWidth;b.classList.add('tnew')}
// freeze the words that are up, before anything else changes, so they can stay while the map sets off. Returns false if there are none to keep
function sayHold(){if(RM()||LITE.on||!(SAY.bye||SAY.on))return false;if(!SAY.bye){const a=document.activeElement;if(SAY.e.contains(a)||a===$('thot'))SAY.focus=true;SAY.bye=1;SAY.bt=0;SAY.e.inert=true;$('thot').hidden=true;if(SAY.g)SAY.g.classList.remove('show')}return true}
// the words for the last moment have gone: bring in the new ones
function sayEnd(){SAY.bye=0;SAY.e.inert=false;SAY.p=null;document.body.classList.toggle('tquiet',tKit())}
function sayShow(on){if(!on)nudShow(false);if(SAY.on===on&&!(!on&&!$('thot').hidden))return;SAY.on=on;SAY.e.classList.toggle('show',on);if(!on){$('thot').hidden=true;if(SAY.g)SAY.g.classList.remove('show')}}
function sayRects(){return['hud','bar','tour','card','sky','wpanel','icpanel','layers'].map(i=>{const e=$(i);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.height&&getComputedStyle(e).visibility!=='hidden'?[r.left,r.top,r.right,r.bottom]:null}).filter(Boolean)}
function sayPlace(a,hot){const B0=TOUR_STEPS[TOUR.i],W=innerWidth,H=innerHeight,w=SAY.w,h=SAY.h,m=8,BL=sayRects(),pins=tKit()||B0.mach||B0.street?[]:tBeat()&&tBeat().hl&&!TOUR.lnFar?lnPts(TOUR.ln||lnTop()).map(p=>{const[x,y]=tXY(p);return{x,y,h:0,v:1e6}}):tBeat()&&tBeat().ctry?tCountries().flatMap(([c])=>icOf(c).flatMap(s=>[0,.5,1].map(f=>{const[x,y]=tXY([s.x+(s.cx-s.x)*f,0,s.z+(s.cz-s.z)*f]);return{x,y,h:0,v:900}}))):BEA.on?tPins().filter(p=>!BEA.sel||p.k===BEA.sel):SITES.filter(s=>(s.out||0)>20).map(s=>{const[x,y]=tXY([s.x,0,s.z]);return{x,y,h:0,v:s.out}}),keep=[];
 if(a)keep.push([a[0]-34,a[1]-(a[3]||34),a[0]+34,a[1]+20]);if(hot)keep.push([hot[0]-46,hot[1]-46,hot[0]+46,hot[1]+46]);
 // the kitchen around the kettle, and on small screens the part of the map the camera frames, are better left clear
 const k0=a||hot||(tKit()?tXY(ketAt()):null),room=B0&&B0.mach&&!LITE.on&&MACH.g?machRect():tKit()&&k0?[k0[0]-H*.3,k0[1]-H*.17,k0[0]+H*.18,k0[1]+H*.12]:null,Q=W<=700||tourLow()?tourSpace():null,over=(r,q)=>Math.max(0,Math.min(r[2],q[2])-Math.max(r[0],q[0]))*Math.max(0,Math.min(r[3],q[3])-Math.max(r[1],q[1]));
 let best=null,bc=1e12;for(let y=m;y<=H-m-h+.5;y+=8)for(let x=m;x<=W-m-w+.5;x+=8){const r=[x,y,x+w,y+h];if(BL.some(b=>rHit(r,b,6)))continue;
  let c=0;for(const k of keep)if(rHit(r,k))c+=5e4;if(a){const dx=Math.max(r[0]-a[0],0,a[0]-r[2]),dy=Math.max(r[1]-a[1],0,a[1]-r[3]);c+=Math.hypot(dx,dy)*.6}
  for(const p of pins)if(p.x>r[0]-8&&p.x<r[2]+8&&p.y-p.h*.6>r[1]-8&&p.y-p.h*.6<r[3]+8)c+=(40+Math.sqrt(p.v)*2)*(BEA.on||TOUR.i===1?4:1);
  if(!a&&tKit()&&k0)c+=Math.hypot(Math.max(r[0]-k0[0],0,k0[0]-r[2]),Math.max(r[1]-k0[1],0,k0[1]-r[3]))*.3+(k0[0]>r[0]-60&&k0[0]<r[2]+60&&k0[1]>r[1]-60&&k0[1]<r[3]+60?5e4:0);
  if(room)c+=over(r,room)*(B0.mach?.4:.04);if(Q)c+=over(r,Q)*.02;
  if(SAY.p&&!SAY.new)c+=Math.hypot(x-SAY.p[0],y-SAY.p[1])*.5;if(c<bc){bc=c;best=[x,y]}}
 return best||[Math.max(m,(W-w)/2),Math.max(m,H-h-120)]}
function sayTick(dt){const B=tBeat();if(!B)return;
 // the last words stay while the map sets off, then fade, and only then do the new ones come
 if(SAY.bye){SAY.bt+=dt;const q=FX.q;if(SAY.bye===1){if(!q||!q.move||(q.ph!=='out'&&(!tween||tween.t*(tween.dur||1.4)>=.9))||SAY.bt>5){SAY.bye=2;SAY.bt=0;sayShow(false)}}else if(SAY.bt>=.36){sayEnd();tourText(true)}return}
 const V=FX.V,ready=!FX.q&&!tween&&!!V&&FXK.every(k=>FX.a[k]>=FX.to[k])&&TOUR.fill>=1&&(!tKit()||LITE.on||!HOME.front||HOME.open>.98);
 if(!ready){sayShow(false);return}
 const hud=$('hud').getBoundingClientRect(),low=Math.min($('tour').getBoundingClientRect().top,tourLow()||document.body.classList.contains('tquiet')?1e9:$('bar').getBoundingClientRect().top);const dock=innerWidth<=700;
 const room=Math.max(110,low-(tourLow()?0:hud.bottom)-(tourLow()?14:18));
 const limit=dock&&B.act?Math.min(room,Math.max(110,low-tourSpace()[3]-8)):room;
 SAY.e.style.maxHeight=limit+'px';
 const w=SAY.e.offsetWidth,h=SAY.e.offsetHeight,at=!TOUR.more&&B.at&&B.at(),a=at&&tXY(at),ac=B.act&&!TOUR.more&&B.act.at(),hot=ac&&tXY(ac);if(a&&at[3])a[3]=at[3];
 // wait for the view to stop easing before the words appear
 const z=a||hot||(!LITE.on&&(tKit()||FX.V&&FX.V.camK==='gb')?tXY(atHome(...KETP)()):null);if(!SAY.on&&z){const d=SAY.z?Math.hypot(z[0]-SAY.z[0],z[1]-SAY.z[1]):9;SAY.z=[z[0],z[1]];if(d>.4)return}
 // work out the place again only if something changed or something now sits on it
 const r=SAY.p&&[SAY.p[0],SAY.p[1],SAY.p[0]+w,SAY.p[1]+h],K=[w,h,innerWidth,innerHeight,low,BEA.sel].join();
 if(!SAY.p||!DAY.hold&&(SAY.K!==K||sayRects().some(b=>rHit(r,b,2)))){SAY.w=w;SAY.h=h;SAY.K=K;const model=FX.V.mach&&innerWidth>=900&&!tourLow();
  SAY.p=dock?[(innerWidth-w)/2,low-h-8]:model?[16,Math.max(12,(low-h)/2)]:sayPlace(a&&a[2]?a:null,hot&&hot[2]?hot:null);SAY.e.style.transform=`translate(${SAY.p[0]}px,${SAY.p[1]}px)`}
 if(!SAY.on){sayShow(true);if(TOUR.i&&tKit())ketGlow(false);if(SAY.new&&!RM()){SAY.new=false}SAY.new=false;if(SAY.focus){SAY.focus=false;const f=SAY.fid&&(/^c-/.test(SAY.fid)?SAY.e.querySelector('[data-cty][aria-pressed=true]'):$(SAY.fid));(f||SAY.e).focus({preventScroll:true});SAY.fid=''}}
 // the line to what it's about
 if(!SAY.g){$('tpopS').insertAdjacentHTML('beforeend','<g><path pathLength="1"/><circle r="5"/></g>');SAY.g=$('tpopS').lastChild}
 const q=[SAY.p[0],SAY.p[1],SAY.p[0]+w,SAY.p[1]+h],on=a&&a[2]&&!rHit([a[0],a[1],a[0],a[1]],q,2)&&a[0]>0&&a[1]>0&&a[0]<innerWidth&&a[1]<innerHeight;
 SAY.g.classList.toggle('show',!!on);if(on){const ex=clamp(a[0],q[0]+16,q[2]-16),ey=clamp(a[1],q[1]+12,q[3]-12);SAY.g.firstChild.setAttribute('d',`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);SAY.g.lastChild.setAttribute('cx',a[0].toFixed(1));SAY.g.lastChild.setAttribute('cy',a[1].toFixed(1))}
 // the thing to touch, once there's been a moment to see the words; it asks again after a few idle seconds
 const H=$('thot'),sh=!!(hot&&hot[2]&&hot[0]>0&&hot[1]>0&&hot[0]<innerWidth&&hot[1]<innerHeight);if(H.hidden===sh)H.hidden=!sh;if(sh)H.style.translate=`${hot[0].toFixed(1)}px ${hot[1].toFixed(1)}px`;
 SAY.t+=dt;if(!TOUR.more)SAY.r+=dt;const calm=SAY.r<SAY.rd,C=document.body.classList;C.toggle('tcalm',calm);C.toggle('tidle',!calm&&SAY.t>7&&SAY.r>SAY.rd+7&&!TOUR.more);
 SAY.hot=sh?hot:null;const late=TOUR.late&&!TOUR.taught;nudShow(!SAY.e.classList.contains("folded")&&!calm&&!TOUR.more&&!TOUR.ask&&SAY.t>(late?1.5:12)&&SAY.r>SAY.rd+(late?1.5:12)&&!DAY.run,sh?hot:null)}
/* a short hint for someone who has stopped, or who joined part-way and never saw scene 1 explain tapping. It sits beside the thing to touch, clear of the words.
   It's for the eye only: the button already has its own spoken name */
const NUD={e:$('tnud'),on:false};
function nudShow(on,hot){if(!on&&!NUD.on)return;NUD.on=on;const e=NUD.e;if(!on){NUD.k='';e.classList.remove('show');return}
 // its place is worked out every time, because the map can be zoomed or the window resized while it's showing
 const B=tBeat(),nk=TOUR.i+'.'+TOUR.k;if(NUD.k!==nk){NUD.k=nk;e.textContent=tVal(B.nud)||(B.act?`Tap the ${TOUR.i?'glowing spot':'kettle'} to carry on`:B.go===null?'Choose one to carry on':`${B.pick?'Tap any pin, or the':B.lines?'Tap any line, or the':B.ctry?'Tap any cable, or the':'Tap the'} yellow button to carry on`)}
 const w=e.offsetWidth,h=e.offsetHeight,q=SAY.p?[SAY.p[0],SAY.p[1],SAY.p[0]+SAY.e.offsetWidth,SAY.p[1]+SAY.e.offsetHeight]:null,a=hot?[hot[0]-40,hot[1]-40,hot[0]+40,hot[1]+40]:q;if(!a)return;
 const cx=clamp((a[0]+a[2])/2-w/2,8,Math.max(8,innerWidth-w-8)),cy=(a[1]+a[3])/2-h/2,BL=sayRects().concat(q&&hot?[q]:[],TAGS.L.filter(o=>o.r).map(o=>o.r));
 const p=[[cx,a[3]+8],[cx,a[1]-h-8],[a[2]+8,cy],[a[0]-w-8,cy],[cx,$('hud').getBoundingClientRect().bottom+6]].find(([x,y])=>x>=6&&y>=6&&x+w<=innerWidth-6&&y+h<=innerHeight-6&&!BL.some(b=>rHit([x,y,x+w,y+h],b,3)));
 if(!p){e.classList.remove('show');return}e.style.transform=`translate(${Math.round(p[0])}px,${Math.round(p[1])}px)`;e.classList.add('show')}
// a tap on the map: in "Meet the sources" the nearest pin wins, with a comfortable margin
function tourTap(x,y){const B=tBeat();if(!B||!SAY.on||SAY.bye)return false;if(B.apps)return appTap(x,y);if(B.lines)return lineTap(x,y);if(B.ctry)return ctryTap(x,y);if(!B.pick)return false;let b=null,bd=1;for(const p of tPins()){const d=Math.hypot(p.x-x,p.y-p.h*.62-y)/Math.max(24,p.h*.46)*(p.rest?1.2:1);if(d<bd){bd=d;b=p}}if(!b)return false;srcPick(b.k,b.p.s);return true}
// the map moves only when nothing big of that kind is in view
function srcSeen(k){const s=srcFar(k),[a,b,c,d]=tourSpace(),see=s=>{const[x,y,ok]=tXY(pinTop(s)());return ok&&x>a+12&&x<c-12&&y>b+30&&y<d-6};if(see(s))return s;return tPins().filter(p=>p.k===k&&p.v>=Math.max(20,(s.out||0)*.5)&&see(p.p.s)).sort((a,b)=>b.v-a.v).map(p=>p.p.s)[0]}
function srcPick(k,s){TOUR.src=k;TOUR.srcS=s||null;TOUR.srcN=1;BEA.sel=k;if(!s&&k!=='oth'){const v=srcSeen(k);TOUR.srcC=v||srcFar(k);if(!v){SAY.t=0;camAgain();return tourBeat(TOUR.k)}}
 if(FX.V&&FX.V.camK==='src')FX.cur.cam=fxNames(FX.V,TOUR.i,TOUR.k).cam;TOUR.more=false;LITE.dirty=true;SAY.t=0;tourText(true);SAY.K='';sayNew()}
function tourAct(){const B=tBeat();if(!B||!SAY.on||SAY.bye)return;TOUR.taught=1;(B.do||tourNext)()}
// the ideas at the end: round again, or out on to the map
function tourOn(k){if(k==='again'){tourEnd();tourStart(0);return}tourEnd(true);if(k==='windy'){const b=document.querySelector('#scen [data-s="windy"]');if(b)b.click();return}
 // the last 24 hours may still have to load
 if(state.scen!=='live')document.querySelector('#scen [data-s="live"]').click();rpOpen(true);let n=0;const w=setInterval(()=>{if(TOUR.i>=0||$('rp').hidden||RP.play||++n>200){clearInterval(w);return}if(HIST.H){clearInterval(w);rpToggle()}},200)}
function tourUI(){const last=()=>TOUR.i===TOUR_STEPS.length-1&&TOUR.k===TOUR_STEPS[TOUR.i].B.length-1;gUI();townLoad();$('tourBack').onclick=tourBack;$('tourNext').onclick=()=>{if(!last())tourNext()};$('tourX').onclick=tourEnd;$('thot').onclick=tourAct;
 journeyUI();$('tourNav').innerHTML=TOUR_STEPS.map((s,i)=>`<button type="button" title="${esc(s.h)}" aria-label="Chapter ${i+1}: ${esc(s.h)}"><b>${i+1}</b>${journeyIcon(i)}<span>${esc(s.h)}</span></button>`).join('');[...$('tourNav').children].forEach((b,i)=>b.onclick=()=>{$('chapters').close();SAY.focus=true;if(i&&!TOUR.taught)TOUR.late=1;tourGo(i)});
 $('tourBtn').onclick=()=>tourStart(0);
 $('tourBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('gw'))return;
  if(b.id==='tourMore'){TOUR.more=!TOUR.more;tourText(true);{const r=SAY.r,d=SAY.rd;sayNew();SAY.r=r;SAY.rd=d}SAY.e.scrollTop=0}else if(b.id==='tourGo')tourAct();else if(b.id==='dayBtn')dayToggle();else if(b.dataset.stop)dayDrag(+b.dataset.stop,1);else if(b.id==='fqHold')HOLD.go=true;else if(b.dataset.nx)tourOn(b.dataset.nx);
  else if(b.dataset.guess){TOUR.guess=b.dataset.guess;tourNext()}else if(b.dataset.app)appPick(b.dataset.app);else if(b.dataset.src)srcPick(b.dataset.src);else if(b.dataset.lv)machSet(+b.dataset.lv);else if(b.dataset.mk){if(b.dataset.mk!==TOUR.mk){TOUR.srcS=null;TOUR.src=b.dataset.mk;machPick(b.dataset.mk);tourBeat(0,true);SAY.focus=true}}else if(b.id==='lnNext')lnNext();else if(b.id==='lnAll')lnFar(TOUR.lnFar?0:1);else if(b.dataset.cty)ctryPick(b.dataset.cty);
  else if(b.id==='townBtn'){TOUR.ask=1;tourText(true);sayNew();$('townQ').focus({preventScroll:true})}else if(b.dataset.town!==undefined)townSet(TPLACES().find(p=>p[0]===b.dataset.town)||null)});
 // while the slider is held, its card stays where it is
 $('tourBody').addEventListener('pointerdown',e=>{if(e.target.id==='dayR')DAY.hold=true});for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>{DAY.hold=false});
 $('tourBody').addEventListener('input',e=>{if(e.target.id==='townQ')townFind(e.target.value);else if(e.target.id==='dayR')dayDrag(+e.target.value)});
 // the hold: a long press must not open the phone's own menu
 $('tourBody').addEventListener('pointerdown',e=>{if(e.target.closest('#fqHold'))HOLD.go=HOLD.held=true});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{HOLD.held=false});$('tourBody').addEventListener('contextmenu',e=>{if(e.target.closest('#fqHold'))e.preventDefault()});
 // moving the map by hand: the next scene brings the camera back
 const take=()=>{if(rideSkip())return;if(TOUR.i>=0)TOUR.moved=true};for(const c of[$('c'),$('lite')]){c.addEventListener('pointerdown',take);c.addEventListener('wheel',take,{passive:true})}
 for(const n of['pointerdown','keydown'])addEventListener(n,()=>{SAY.t=0},true);
 const typing=e=>/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
 for(const id of['tour','tsay','thot'])$(id).addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();if(TOUR.more||TOUR.ask){TOUR.more=false;TOUR.ask=0;tourText(true);SAY.e.focus({preventScroll:true})}else tourEnd()}
  else if(e.key==='Enter'&&e.target.id==='townQ'){const b=$('townL').querySelector('button');if(b)b.click()}
  else if(typing(e))e.stopPropagation();else if(e.key==='ArrowRight'){if(!last())tourNext()}else if(e.key==='ArrowLeft')tourBack()});
 addEventListener('keydown',e=>{if(!tourOpen()||e.target.closest&&e.target.closest('#tour,#tsay,#thot')||typing(e))return;if(e.key==='ArrowRight'&&e.shiftKey){if(!last())tourNext()}else if(e.key==='ArrowLeft'&&e.shiftKey)tourBack()})}

// Ten illustrated stops, using the same scene order as the map.
const journeyStops=[
 ['Your kettle','M5 8h12l2 10q0 3-3 3H6q-3 0-3-3L5 8l-3-3 6 3m8 2q9-2 4 7M8 4h6m-3-2v2'],
 ['The mix','M12 2v10h10A10 10 0 1 1 12 2M16 2v6h6q-1-5-6-6'],
 ['Sources','M12 10v12m0-12L3 15q0-4 9-5l9 5q-4 2-9-5V1q4 3 0 9'],
 ['Generation','M14 2 4 14h7l-1 8 10-13h-7z'],
 ['The grid','M5 22 12 2l7 20M5 9h14M3 14h18M7 15l11 7M17 15 6 22'],
 ['A day','M2 18h20M5 15a7 7 0 0 1 14 0M12 2v3M3 6l2 2m16-2-2 2M8 22h8'],
 ['Balance','M2 12h5l3-9 4 18 3-9h5'],
 ['The route','M5 19h11a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h8m-3-3 3 3-3 3M5 17a2 2 0 1 0 .01 4A2 2 0 0 0 5 17'],
 ['Your street','M2 11 12 3l10 8M5 9v12h14V9m-9 12v-7h4v7'],
 ['Your answer','M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0m5 0 3 3 5-6']
];
function journeyIcon(i){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${journeyStops[i][1]}"/></svg>`}
function journeyChapter(i){
 $('jName').innerHTML=journeyIcon(i)+`<span>${i+1}/${TOUR_STEPS.length} · ${journeyStops[i][0]}</span><span aria-hidden="true">⌃</span>`;
 $('jGuide').setAttribute('aria-label',`${i+1}/${TOUR_STEPS.length} · ${journeyStops[i][0]}: choose a chapter`);
 $('jTrack').innerHTML=TOUR_STEPS.map((_,n)=>`<i class="${n<i?'past':n===i?'here':''}"></i>`).join('');
}
function journeyFold(fold){
 const card=$('tsay'),btn=$('jGrip');
 card.classList.toggle('folded',fold);card.scrollTop=0;
 btn.setAttribute('aria-expanded',String(!fold));
 btn.setAttribute('aria-label',fold?'Show story card':'Fold story card');
 btn.firstChild.textContent=fold?'Show story':'';
 if(fold&&card.contains(document.activeElement))btn.focus({preventScroll:true});
}
function journeyUI(){
 const d=$('chapters'),card=$('tsay'),btn=$('jGrip');
 $('jGuide').onclick=()=>{d.showModal();$('tourNav').querySelector('.on').focus()};
 $('jClose').onclick=()=>d.close();
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.onclick=e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()};
 btn.onclick=()=>journeyFold(!card.classList.contains('folded'));
 let start=null;
 card.addEventListener('touchstart',e=>{
  start=e.touches.length===1&&!card.scrollTop&&!e.target.closest('#tourBody :is(button,input,a)')?e.touches[0]:null;
 },{passive:true});
 card.addEventListener('touchcancel',()=>start=null);
 card.addEventListener('touchend',e=>{
  if(!start)return;
  const t=e.changedTouches[0],dy=t.clientY-start.clientY,dx=t.clientX-start.clientX;start=null;
  if(Math.abs(dy)<36||Math.abs(dy)<Math.abs(dx)*1.4)return;
  if(dy>0||card.classList.contains('folded')){e.preventDefault();journeyFold(dy>0)}
 },{passive:false});
}
