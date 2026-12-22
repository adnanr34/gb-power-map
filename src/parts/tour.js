/* ---------- Your power's journey (v3): four chapters with live figures, still north-up or isometric camera shots,
   a clear daytime "presentation" look with only a few labels, fuel pins showing each source on the map,
   lit-up lines, Britain's live mains frequency, and a finale where streams of light from every running source flow
   into the example street.
   Household comparisons use Ofgem's typical household figure: 2,500 kWh of electricity a year (from July 2026),
   an average of about 285 watts; a kettle is taken as 3 kW. */
const TOUR={i:-1,k:0,more:false,lateDone:false,ph:0,sc:null,far:0,rsv:0,ret:null,street:12,play:false,el:0,dur:10,user:false,last:0,freq:null,fqAt:0,ring:null,ringS:null,streams:null,html:''};
const HOME_W=2500e3/8760;   // watts, a typical home's average use
const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmtN=n=>n>=1e6?`${(n/1e6).toFixed(n>=1e7?0:1)} million`:n>=1e3?`${Math.round(n/1e3).toLocaleString('en-GB')},000`:String(Math.round(n));
const homes=mw=>fmtN(mw*1e6/HOME_W),kettles=mw=>fmtN(mw*1e6/3000);
const tGW=mw=>`${gw(Math.abs(mw))} GW`;
// an animated figure: the screen shows it counting up, screen readers get the final value once
const cnt=mw=>`<b><span class="cnt" aria-hidden="true" data-v="${(Math.abs(mw)/1000).toFixed(1)}">${gw(Math.abs(mw))}</span><span aria-hidden="true"> GW</span><span class="vh">${tGW(mw)}</span></b>`;
const tGen=()=>{const bt=R.byType||{};return order.reduce((a,k)=>a+Math.max(0,bt[k]||0),0)||1};
const tPct=mw=>Math.round(Math.max(0,mw)/tGen()*100);
const tWhen=()=>state.scen==='live'?(VIEW?`at ${ukTime(VIEW.at)}`:'right now'):'in this what-if';
const tWhenC=()=>{const w=tWhen();return w[0].toUpperCase()+w.slice(1)};
const tTop=t=>SITES.filter(s=>s.t===t&&s.status!=='build'&&s.status!=='closed').sort((a,b)=>(Math.abs(b.out||0)-Math.abs(a.out||0))||(b.mw-a.mw))[0];
const tSite=n=>SITES.find(s=>s.name===n);
const tB=k=>(R.byType||{})[k]||0;
// the live mix, with onshore and offshore wind together
function tMix(){const bt=R.byType||{},c={wind:Math.max(0,bt.off||0)+Math.max(0,bt.on||0)};for(const k of['nuc','gas','sol','hyd','bio','ic','oth'])c[k]=Math.max(0,bt[k]||0);
 const tot=Object.values(c).reduce((a,b)=>a+b,0)||1,nm={wind:'Wind',nuc:'Nuclear',gas:'Gas',sol:'Solar',hyd:'Hydro',bio:'Biomass',ic:'Imports',oth:'Other'},col=k=>k==='wind'?TYPES.off.c:META[k].c;
 return Object.keys(c).filter(k=>c[k]>0).sort((a,b)=>c[b]-c[a]).map(k=>({k,n:nm[k],v:c[k],p:c[k]/tot,c:col(k)}))}

/* ---------- small pictures for the card ---------- */
function vDonut(){const M=tMix(),r=44,C=2*Math.PI*r;let o=0;
 const arcs=M.map(m=>{const L=m.p*C,s=`<circle r="${r}" cx="60" cy="60" fill="none" stroke="${m.c}" stroke-width="22" stroke-dasharray="${L.toFixed(1)} ${(C-L).toFixed(1)}" stroke-dashoffset="${(-o).toFixed(1)}" transform="rotate(-90 60 60)"/>`;o+=L;return s}).join('');
 return`<div class="tvis tmix"><svg viewBox="0 0 120 120" width="88" height="88" role="img" aria-label="Mix: ${M.map(m=>`${m.n} ${Math.round(m.p*100)}%`).join(', ')}">${arcs}<text x="60" y="59" text-anchor="middle" class="tdn">${gw(R.demand||0)}</text><text x="60" y="74" text-anchor="middle" class="tdu">GW in use</text></svg>
  <ul>${M.filter(m=>m.p>=.005).slice(0,8).map(m=>`<li><i style="background:${m.c}"></i>${m.n}<b>${Math.round(m.p*100)}%</b></li>`).join('')}</ul></div>`}
const LADDER=[['Generator','about 20,000 V'],['Transmission','400,000 V'],['Transmission','275,000 V'],['Regional','132,000 V'],['Local','33,000 V'],['Street','11,000 V'],['Your sockets','230 V']];
function vLadder(on,fade=[]){return`<ol class="tvis tlad" aria-label="Voltage steps">${LADDER.map(([a,b],k)=>`<li class="${on.includes(k)?'on':fade.includes(k)?'fade':''}"${on.includes(k)?' aria-current="step"':''}><span>${a}</span><b>${b}</b></li>`).join('')}</ol>`}
function vFreq(){const f=TOUR.freq,test=TOUR.k>1,v=test?TOUR.sim??50:f?f.v:50,a=clamp((v-50)/.5,-1,1)*80,arc=(a0,a1)=>{const p=t=>[60+46*Math.sin(t*Math.PI/180),62-46*Math.cos(t*Math.PI/180)];const[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${x0.toFixed(1)} ${y0.toFixed(1)}A46 46 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`};
 return`<div class="tvis tfq"><svg viewBox="0 0 120 74" width="112" height="69" role="img" aria-label="${test?'Dial for the kettle test, a simplified example':`Grid frequency ${v.toFixed(2)} hertz`}. The normal range is 49.8 to 50.2 hertz">
  <path d="${arc(-80,80)}" fill="none" stroke="rgba(127,140,150,.3)" stroke-width="9"/><path d="${arc(-32,32)}" fill="none" stroke="#3fb37a" stroke-width="9"/>
  <line id="fqNeedle" x1="60" y1="62" x2="60" y2="18" transform="rotate(${a.toFixed(1)} 60 62)" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="62" r="4" fill="currentColor"/>
  <text x="8" y="72" class="tdu">49.5</text><text x="112" y="72" text-anchor="end" class="tdu">50.5</text></svg>
  <div><p class="tbig"${test?' aria-hidden="true"':''}><span id="fqVal">${v.toFixed(2)}</span> <small>Hz</small></p><p class="mute">${test?'Simplified example, not live':f?`Live from Elexon, ${ukTime(f.at)}`:'Typical value'}</p></div></div>`}
// the alternating current, slowed right down: the wave slides in time with the pulse on the lines
function vWave(){let d='M0 20';for(let x=0;x<=480;x+=4)d+=`L${x} ${(20-15*Math.sin(x/40*Math.PI)).toFixed(1)}`;
 return`<div class="tvis twave" aria-hidden="true"><svg viewBox="0 0 240 40" preserveAspectRatio="none"><path d="M0 20H240" stroke="rgba(127,140,150,.35)" stroke-width="1"/><g id="tWv"><path d="${d}" fill="none" stroke="#c77a00" stroke-width="2.4"/></g></svg></div>`}
const KETTLE='<path d="M7 9h13l2 13H5z"/><path d="M20 11c4 0 5 5 1 8" fill="none" stroke-width="2.2"/><path d="M9 9V7a4.5 4.5 0 0 1 9 0v2" fill="none" stroke-width="2"/><path d="M6 12 1 9"/>';
function vKettles(){const M=tMix(),n=M.map(m=>({...m,q:m.p*10,f:Math.floor(m.p*10)}));let left=10-n.reduce((a,m)=>a+m.f,0);
 n.slice().sort((a,b)=>(b.q-b.f)-(a.q-a.f)).forEach(m=>{if(left>0){m.f++;left--}});const K=n.filter(m=>m.f>0).flatMap(m=>Array(m.f).fill(m));
 return`<div class="tvis tket" role="img" aria-label="Of every 10 kettles boiled now: ${n.filter(m=>m.f).map(m=>`${m.f} ${m.n.toLowerCase()}`).join(', ')}">${K.map((m,i)=>`<svg viewBox="0 0 26 26" style="--k:${i}"><g fill="${m.c}" stroke="${m.c}">${KETTLE}</g></svg>`).join('')}</div>
  <ul class="tkey">${n.filter(m=>m.f).map(m=>`<li><svg viewBox="0 0 26 26" width="16" height="16" aria-hidden="true"><g fill="${m.c}" stroke="${m.c}">${KETTLE}</g></svg>${m.n} ${Math.round(m.p*100)}%</li>`).join('')}</ul>`}

/* ---------- lines lit up on the map ---------- */
let _lineOf=null;const _hl=new THREE.Color(),_hl2=new THREE.Color(),_hl3=new THREE.Color(0x4fd6ff),_dim=new THREE.Color();
function lineOf(p){if(!_lineOf){_lineOf=new Map();for(const l of lines)for(const q of l.parts)_lineOf.set(q,l)}return _lineOf.get(p)}
const HL={
 node:ids=>p=>{const l=lineOf(p);return l&&(ids.has(l.a.id)||ids.has(l.b.id))?_hl:_dim.copy(p.col).multiplyScalar(.25)},
 kv:()=>p=>{const l=lineOf(p);return!l?_dim.copy(p.col).multiplyScalar(.15):l.kv==='HVDC'&&!l.planned?_hl3:l.kv===400?_hl:l.kv===275?_hl2:_dim.copy(p.col).multiplyScalar(.2)},
 dim:()=>p=>_dim.copy(p.col).multiplyScalar(.25),
 b6:()=>p=>{const l=lineOf(p);return l&&SCOT.has(l.a.id)!==SCOT.has(l.b.id)?_hl:_dim.copy(p.col).multiplyScalar(.25)}};

// thick glowing tubes over the selected lines, with pulses running the way the power flows
const GLOW={m:null,t:null,p:{value:-1}};   // p: brightness of the shared pulse, or -1 when dots run along the lines instead
const CABLE_PINK='#ff5fae';
function tourGlow(pick,w=1){if(GLOW.m){scene.remove(GLOW.m);GLOW.m.geometry.dispose();GLOW.m=null}if(!pick)return;const G=[];
 for(const l of pick.extra?[...lines,...pick.extra]:lines){const c=pick(l);if(!c||l.planned)continue;const dc=l.mode==='dc';if(dc&&!l.poly)continue;const n=Math.max(8,Math.ceil(l.len*2)),H=l.kv===400?1.0:.75,pts=[];
  if(dc){// undersea: follow the cable's route just above the water
   const P0=l.poly,seg=[];let tot=0;for(let i=1;i<P0.length;i++){const d=Math.hypot(P0[i][0]-P0[i-1][0],P0[i][1]-P0[i-1][1]);seg.push(d);tot+=d}
   for(let i=0;i<=n;i++){let d=tot*i/n,j=0;while(j<seg.length-1&&d>seg[j]){d-=seg[j];j++}const f=seg[j]?Math.min(1,d/seg[j]):0,x=P0[j][0]+(P0[j+1][0]-P0[j][0])*f,z=P0[j][1]+(P0[j+1][1]-P0[j][1])*f;pts.push(new THREE.Vector3(x,Math.max(0,groundY(x,z))+.35,z))}}
  else for(let i=0;i<=n;i++){const f=i/n,x=l.a.x+(l.b.x-l.a.x)*f,z=l.a.z+(l.b.z-l.a.z)*f;pts.push(new THREE.Vector3(x,groundY(x,z)+H*(.55+.45*Math.sin(Math.PI*Math.min(1,f*8,(1-f)*8)/2)),z))}
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*2,(l.ic?.24:dc?.16:l.kv===400?.13:.1)*w,6,false),N=g.attributes.position.count,col=new Float32Array(N*3),aux=new Float32Array(N*2),cc=new THREE.Color(c);
  for(let i=0;i<N;i++){col.set([cc.r,cc.g,cc.b],i*3);aux[i*2]=l.len/1.4;aux[i*2+1]=l.flow<0?-1:1;g.attributes.uv.setY(i,dc?1:0)}g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aux',new THREE.BufferAttribute(aux,2));G.push(g)}
 if(!G.length)return;GLOW.t=GLOW.t||{value:0};
 // merge, keeping the attributes the glow needs
 const A={position:3,uv:2,color:3,aux:2},out={},idx=[];let nv=0;for(const k in A)out[k]=[];
 for(const g of G){for(const k in A)out[k].push(g.attributes[k].array);const ix=g.index.array;for(let i=0;i<ix.length;i++)idx.push(ix[i]+nv);nv+=g.attributes.position.count;g.dispose()}
 const MG=new THREE.BufferGeometry();for(const k in A){const L=out[k].reduce((a,b)=>a+b.length,0),arr=new Float32Array(L);let o=0;for(const a of out[k]){arr.set(a,o);o+=a.length}MG.setAttribute(k,new THREE.BufferAttribute(arr,A[k]))}
 MG.setIndex(nv>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));
 GLOW.m=new THREE.Mesh(MG,new THREE.ShaderMaterial({uniforms:{uT:GLOW.t,uP:GLOW.p},transparent:true,depthWrite:false,blending:pick.solid?THREE.NormalBlending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 color;attribute vec2 aux;varying vec3 vC;varying float vX,vS;void main(){vC=color;vS=uv.y;vX=uv.x*aux.x*aux.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT,uP;varying vec3 vC;varying float vX,vS;void main(){
   // the shared pulse: every line brightens and dims together; direct-current cables stay steady
   if(uP>=0.){float b=vS>.5?.6:uP;gl_FragColor=vec4(vC*(.3+.95*b),.45+.5*b);return;}
   float s=fract(vX-uT*.9);float p=smoothstep(.55,1.,s);gl_FragColor=vec4(vC*(${pick.solid?'.92+.6*p':'.7+1.2*p'}),${pick.solid?'.95+.05*p':'.7+.3*p'});}`}));
 GLOW.m.frustumCulled=false;GLOW.m.renderOrder=3;GLOW.m.material.depthTest=!VEIL.t;scene.add(GLOW.m)}
const GLOWS={ic:()=>{const f=l=>l.ic?CABLE_PINK:null;f.extra=tIcLines();f.solid=1;return f},node:ids=>l=>ids.has(l.a.id)||ids.has(l.b.id)?'#ffd34d':null,kv:()=>l=>l.kv==='HVDC'?'#4fd6ff':l.kv===400?'#ffd34d':l.kv===275?'#ff9a3c':null,b6:()=>l=>SCOT.has(l.a.id)!==SCOT.has(l.b.id)?'#ffd34d':null};

/* ---------- the stops ----------
   cam: [x, z, distance, tilt from straight down, turn (0 = north up), height looked at]. Wide shots pull back on phones. */
const ISO=Math.PI/4,ISW=-Math.PI/4,ISOP=.95,PH=()=>innerWidth<=700;   // ISO looks from the south-east, ISW from the south-west
const UKV=()=>PH()?[-3,5,290,.32,0]:[-2,6,246,.42,0];        // the whole UK, north up
// the long view: from Land's End towards John o' Groats (south-south-west to north-north-east), so the fuel pins stand up
const ISSW=()=>{const[a,b]=P(-5.71,50.07),[c,d]=P(-3.07,58.64);return-Math.atan2(c-a,b-d)};
const UKI=()=>PH()?[0,5,325,.7,ISSW()]:[-1,8,256,.76,ISSW()];
const MAJOR=new Set(['London','Birmingham','Manchester','Glasgow','Edinburgh','Cardiff','Belfast']);
const tKey=K=>`<ul class="tkey tlines">${K.map(([c,t])=>`<li>${c==='pin:wind'?`<img src="${pinImg('wind',tWindCol)}" alt="" width="18" height="22">`:`<i style="background:${c}"></i>`}${t}</li>`).join('')}</ul>`;
const _pins={},pinImg=(k,c)=>_pins[k+c]||(_pins[k+c]=pinTex(k,c).image.toDataURL());
const tWindCol=TYPES.off.c;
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
const tDay=()=>sunK(VIEW?new Date(VIEW.at):new Date())>.08;
const tBat=()=>{const n=typeof batNational==='function'?batNational():null;return n==null?'':Math.abs(n)<50?'nearly idle':n>0?`sending out ${cnt(n)}`:`charging with ${cnt(n)}`};
// undersea links to other countries, for the glow
const tIcLines=()=>SITES.filter(s=>s.t==='ic'&&s.status!=='build'&&s.status!=='closed'&&s.cx!=null).map(s=>({ic:1,mode:'dc',poly:[[s.cx,s.cz],[s.x,s.z]],len:Math.hypot(s.x-s.cx,s.z-s.cz),flow:(s.out||0)>=0?1:-1,kv:'IC'}));
const tNPS=()=>!VIEW&&state.scen==='live'&&R.hy?R.hy.nps:null;
const tCI=()=>{if(state.scen!=='live'||typeof CI==='undefined'||!CI)return null;try{return ciNow()}catch(e){return null}};
/* Each stop is a few short beats (B), shown one at a time as the visitor presses Next:
   t: one short idea for the card; v: a small picture or key under it; L: pop-out labels [where, name, one line];
   sc: a different scene (camera, lit lines, pins) for that beat; late: something on the map that appears once the line has been read.
   m: the longer explanation behind "Read more"; g: words from the glossary used at this stop. */
// places for the labels: a station, a point on a hero station's own model, or a point in the example street (both in Blender units)
const atSite=(s,h=.9)=>()=>{const[x,z]=tCentre(s);return[x,Math.max(0,groundY(x,z))+h,z]};
const atHero=(s,x,y,z)=>()=>{s.group.updateMatrixWorld(true);const v=s.group.localToWorld(new THREE.Vector3(x*.001*s.sc,z*.001*s.sc+.031,-y*.001*s.sc));return[v.x,v.y,v.z]};
const atHome=(x,y,z)=>()=>[HOME.x+x*.001*HOME.sc,HOME.y+z*.001*HOME.sc,HOME.z-y*.001*HOME.sc];
const atMap=(x,z)=>()=>[x,Math.max(0,groundY(x,z))+.6,z];
const midLine=l=>{const p=l.poly;if(p){const[a,b]=p[Math.floor(p.length/2)];return atMap(a,b)}return atMap((l.a.x+l.b.x)/2,(l.a.z+l.b.z)/2)};
const tNow=s=>(s.out||0)>=20?`Making ${tGW(s.out)} ${tWhen()}`:`Not generating ${tWhen()}`;
const tBig=()=>SITES.filter(s=>s.status!=='build'&&s.status!=='closed'&&!s.cl&&s.t!=='ic'&&s.t!=='bat').sort((a,b)=>(b.out||0)-(a.out||0))[0];
const TNET={site:0,cam:UKV,ring:0,hl:()=>HL.kv(),glow:()=>GLOWS.kv(),gw:3,veil:.5};
const tHz=f=>f.v.toFixed(2)+' Hz';
const TOUR_STEPS=[
 {ch:'',h:'Your power’s journey',cam:UKV,lbl:'cities',nofig:true,g:['power','grid','energy'],
  B:[{t:()=>`Where does the electricity in your socket come from? Follow it from power station to home, with live figures.`}],
  m:()=>`<ul><li><b>Making power:</b> how much Britain is using now, and how wind, solar, nuclear, biomass, gas and hydro make it.</li><li><b>Moving power:</b> cables to other countries, the high-voltage network, and keeping supply and demand in balance.</li><li><b>Delivering power:</b> down to a street and inside a home.</li><li><b>Where your power comes from:</b> the honest answer, live.</li></ul><p>It takes about seven minutes on Play. <b>Next</b> moves on one idea at a time, <b>Play</b> lets it run, and you can move the map at any point.</p>`},
 {ch:'Making power',h:'Britain’s electricity, live',cam:UKI,beacons:['off','on','nuc','gas','sol','hyd','bio','oth','ic'],veil:.2,g:['power','demand','energy'],
  B:[{t:()=>`${tWhenC()} Great Britain is using ${cnt(R.demand||0)} of electricity, like <b>${kettles(R.demand||0)} kettles</b> boiling at once.`},
   {t:()=>`Each pin is a source working now. The bigger the pin, the more power it’s making.`,L:()=>{const s=tBig();return s?[[atSite(s,0),s.name,`${TYPES[s.t].name}. ${tNow(s)}`,1]]:[]}},
   {t:()=>`Added together, they make this mix:`,v:vDonut}],
  m:()=>`<p>One gigawatt (GW) is a billion watts, enough for about 330,000 kettles.</p><p>The pins show power stations, wind farms and undersea cables, each with its fuel’s icon and colour. The mix shifts all day with the weather and demand.</p>`},
 {ch:'Making power',h:'Wind out at sea',site:()=>tTop('off'),dist:16,only:['off','on'],g:['capacity','loadfactor','power'],
  B:[{t:()=>`Turbines turn to face the wind, and spin faster the more power they make.`,L:s=>[[atSite(s,.8),s.name,tNow(s)]]},
   {t:()=>{const w=tB('off')+tB('on');return w<50?`${tWhenC()} the air is almost still, so Britain’s wind farms are making very little (${cnt(w)}).`:`${tWhenC()} all Britain’s wind farms are making ${cnt(w)}, <b>${tPct(w)}%</b> of the power.${w<500?' It’s a calm spell.':''}`}}],
  m:()=>{const w=tB('off')+tB('on');return`<p>Out at sea the wind blows stronger and steadier than on land.${w>=500?` ${tWhenC()} wind on land and at sea could boil about ${kettles(w)} kettles.`:''}</p><p>Because the wind changes hour by hour, the rest of the grid has to flex around it.</p>`}},
 {ch:'Making power',h:'Solar, day and night',site:()=>tPick('Wessex solar','sol'),dist:16,pol:.8,only:['sol'],g:['rooftop','power'],
  B:[{t:()=>`Solar panels turn daylight straight into electricity, with no moving parts.`,L:s=>[[atSite(s,.25),'Solar panels','They face south to catch the most sun']]},
   {t:()=>{const v=tB('sol');return v>=100?`${tWhenC()} solar farms are making about ${cnt(v)}, ${tPct(v)}% of the power (estimated).`:tDay()?`${tWhenC()} cloud or low sun keeps solar farms near zero, at about ${cnt(v)} (estimated).`:`It’s dark ${tWhen()}, so solar farms make nothing until sunrise.`}}],
  m:()=>`<p>Panels make the most around midday in summer. The figure is an estimate, because most solar isn’t metered centrally.</p><p>Rooftop panels make plenty more, but the grid can’t see them: a home using its own solar simply takes less from the street. You’ll see that later.</p>`},
 {ch:'Making power',h:'Steady nuclear',site:()=>tTop('nuc'),dist:22,pol:.82,g:['capacity','carbon'],
  B:[{t:()=>`Nuclear is the steady one. ${tWhenC()} it’s making ${cnt(tB('nuc'))}, ${tPct(tB('nuc'))}% of the power.`,L:s=>[[atSite(s,.9),s.name,tNow(s)]]},
   {t:()=>`Splitting uranium atoms gives off heat. The heat makes steam, and the steam spins a turbine and generator.`,L:s=>s.name==='Sizewell B'?[[atHero(s,-170,150,600),'Reactor','Heat from splitting atoms'],[atHero(s,520,120,340),'Turbine hall','Steam spins the generator']]:[]}],
  m:()=>`<p>While wind and solar rise and fall with the weather, nuclear runs day and night. It gives off almost no carbon, but it can’t quickly speed up or slow down.</p>`},
 {ch:'Making power',h:'Biomass: wood-pellet power',site:()=>tSite('Drax')||tTop('bio'),dist:18,pol:.8,g:['capacity','carbon'],
  B:[{t:s=>`Biomass is mostly wood pellets, burnt to make steam.${tOf(s,'Drax')?' Drax, the biggest, used to burn coal.':''}`,L:s=>tOf(s,'Drax')?[[atHero(s,1130,380,330),'Storage domes','Full of wood pellets'],[atHero(s,-645,560,640),'Cooling towers','They turn used steam back to water']]:[[atSite(s),s.name,tNow(s)]]},
   {t:s=>{const v=tB('bio'),d=tOf(s,'Drax');return`${v<100?`${tWhenC()} biomass is making very little (${cnt(v)})`:`${tWhenC()} biomass makes ${cnt(v)}, ${tPct(v)}% of the power`}${d?(s.out||0)>20?`, with Drax making ${cnt(s.out)}`:', with Drax switched off':''}.`}}],
  m:s=>{const d=tOf(s,'Drax');return`<p>Britain’s last coal power station closed in 2024.${d?' Drax now burns pellets in all four of its working units.':''} Like nuclear, biomass boils water to spin a turbine.</p><p>Burning wood releases carbon dioxide at the chimney. The industry counts regrowing trees against it, though scientists debate how quickly that balances out.${d?' Under a new contract from 2027, Drax is due to run mainly when power is most needed.':''}</p>`}},
 {ch:'Making power',h:'Gas fills the gaps',site:()=>tPick('Pembroke','gas'),dist:20,pol:.82,g:['capacity','carbon'],
  B:[{t:()=>{const v=tB('gas');return v<500?`Gas fills the gaps on calm, dark evenings. ${tWhenC()} it’s barely needed, at ${cnt(v)} (${tPct(v)}%).`:`Gas steps in when wind and sun drop. ${tWhenC()} it’s making ${cnt(v)}, ${tPct(v)}% of the power.`},L:s=>[[atSite(s,.8),s.name,tNow(s)]]},
   {t:()=>`Gas burns in a turbine, much like a jet engine. The hot exhaust then makes steam for a second turbine.`,L:s=>tOf(s,'Pembroke')?[[atHero(s,-330,-30,380),'Turbine hall','Gas and steam turbines'],[atHero(s,660,610,1000),'Chimneys','Where the used gases leave']]:[]}],
  m:s=>`<p>Using the heat twice gets more power from the same gas.${tOf(s,'Pembroke')?' Pembroke is one of Europe’s largest gas stations.':''}</p><p>Because gas can start and change quickly, it backs up wind and solar, but burning it releases carbon dioxide.</p>`},
 {ch:'Making power',h:'Storing power with water',site:()=>tSite('Dinorwig')||tTop('hyd'),dist:20,pol:.82,g:['pumped','battery'],
  B:[{t:s=>`${esc(s.name)}, inside a mountain in Eryri (Snowdonia), is a giant rechargeable store.`,L:s=>tOf(s,'Dinorwig')?[[atHero(s,60,355,470),'Upper lake','Water pumped up when power is plentiful'],[atHero(s,120,-640,10),'Lower lake','Water rushes down to make power']]:[[atSite(s),s.name,tNow(s)]]},
   {t:s=>(s.out||0)>50?`${tWhenC()} it’s making ${cnt(s.out)}. It can reach full power within seconds.`:`${tWhenC()} it isn’t generating: it may be resting, or pumping water back up.`,L:s=>[[atSite(s,1),s.name,tNow(s)]]},
   {t:()=>{const b=tBat();return`Battery sites do the same job as the lake, but run flat sooner.${b?` ${tWhenC()} they’re ${b}.`:''}`}}],
  m:()=>{const n=tNPS();return`<p>This is <b>pumped hydro</b>. When power is plentiful it pumps water up to the high lake; when demand jumps, the water rushes back down through turbines hidden in the mountain.</p>${n!=null?`<p>Britain’s other hydro stations, mostly in Scotland, are making ${tGW(n)} right now.</p>`:''}`}},
 {ch:'Moving power',h:'Links across the sea',cam:()=>PH()?[2,4,330,.3,0]:[3,4,262,.4,0],lbl:'ic',hl:()=>HL.dim(),glow:()=>GLOWS.ic(),gw:1.6,veil:.3,g:['interconnector','hvdc'],
  B:[{t:()=>`The pink cables run under the sea, joining Britain’s grid to its neighbours’.`,L:()=>{const s=SITES.filter(s=>s.t==='ic'&&s.status!=='build'&&s.status!=='closed'&&s.cx!=null&&/Ireland/.test(s.country)).sort((a,b)=>b.z-a.z)[0];return s?[[atMap((s.x+s.cx)/2,(s.z+s.cz)/2),'Interconnector','A cable between two countries’ grids']]:[]}},
   {t:()=>{const ic=R.ic||0;return`${Math.abs(ic)<50?`${tWhenC()} imports and exports roughly balance. Power usually flows to wherever it’s dearer: Britain <b>imports</b> when it’s scarce here and <b>exports</b> when there’s plenty.`:ic>0?`${tWhenC()} Great Britain is <b>importing</b> ${cnt(ic)} overall. Power usually flows to wherever it’s dearer, so when there’s plenty here, Britain <b>exports</b> instead.`:`${tWhenC()} Great Britain is <b>exporting</b> ${cnt(ic)} overall. Power usually flows to wherever it’s dearer, so when it’s scarce here, Britain <b>imports</b> instead.`}`}}],
  m:()=>{const C=tCountries(),nb=C.filter(([c])=>!/Ireland/.test(c)).length,nm=c=>c==='Northern Ireland'?'Northern Ireland (UK)':c;return`<p>These links are called <b>interconnectors</b>. Power can flow either way, usually from the country where it’s cheaper to the one where it’s dearer. They reach ${nb} neighbours across the North Sea and Channel, Ireland, and Northern Ireland, which is part of the UK but shares the all-island Irish grid.</p><ul class="tcty">${C.map(([c,v])=>`<li><b>${esc(nm(c))}</b><span>${Math.abs(v)<20?'idle':v>0?`sending ${tGW(v)} to GB`:`taking ${tGW(v)} from GB`}</span></li>`).join('')}</ul>`}},
 {ch:'Moving power',h:'From station to grid',site:()=>tSite('Drax')||tTop('gas'),dist:18,pol:.8,hl:s=>HL.node(new Set([s.n])),glow:s=>GLOWS.node(new Set([s.n])),g:['voltage','transmission','substation'],
  B:[{t:s=>`Beside ${esc(s.name)}, transformers raise the voltage from about 20,000 to 400,000 volts for the journey.`,L:s=>tOf(s,'Drax')?[[atHero(s,-400,-120,90),'Transformers','Raise the voltage to 400,000 volts']]:[]},
   {sc:TNET,t:()=>`The <b>transmission network</b>: the motorways of power, linking big stations to towns and cities.`,v:()=>tKey([['#ffd34d','400,000-volt lines'],['#ff9a3c','275,000-volt lines'],['#4fd6ff','Undersea cables']])}],
  m:()=>`<p>Voltage is like electrical pressure. At a higher voltage the same power needs less current, so far less is lost as heat on long journeys.</p><p>On the network view, the moving glow shows which way power flows. National Grid owns the lines in England and Wales; SP Energy Networks and SSEN Transmission own them in Scotland. NESO, the National Energy System Operator, runs the whole system.</p>`},
 {ch:'Moving power',h:'Fifty times a second',cam:UKV,freq:true,hl:()=>HL.kv(),glow:()=>GLOWS.kv(),gw:2.4,veil:.4,lbl:'none',g:['frequency','demand','hvdc'],
  B:[{t:()=>LITE.on||RM()?`Britain’s grid has one heartbeat: the current swings back and forth <b>50 times a second</b>, or 50 hertz (Hz).`:`Britain’s grid has one heartbeat: <b>50 beats a second</b>, or 50 hertz (Hz). The lines show it, slowed down about 100 times.`,v:vWave,
    L:()=>{const l=lines.find(l=>/Western/.test(l.name||''))||lines.find(l=>l.kv==='HVDC'&&!l.planned);return l?[[midLine(l),'Undersea cable','Steady current, so it has no beat']]:[]}},
   {v:vFreq,t:()=>{const f=TOUR.freq,old=f&&Date.now()-Date.parse(f.at)>10*60e3,ok=f&&f.v>=49.8&&f.v<=50.2;return!f?'The live reading isn’t available just now. It normally stays between 49.8 and 50.2 Hz.':`${old?`At ${ukTime(f.at)} it was`:'Right now it’s'} <b>${tHz(f)}</b>, ${ok?'inside':'briefly outside'} the normal range (green).`}},
   {v:vFreq,d:9,t:()=>`<b>A test:</b> half a million kettles switch on. Supply can’t keep up, so the beat slows.`},
   {v:vFreq,d:10,t:()=>`Within a second, big batteries push power into the grid.`,late:()=>tourBeacons(['bat'],1.1,true),L:()=>{const s=SITES.filter(s=>s.t==='bat'&&s.status!=='build').sort((a,b)=>b.mw-a.mw)[0];return s?[[atSite(s,0),'Batteries','The first to help',1]]:[]}},
   {v:vFreq,d:10,t:()=>`Within seconds, water rushes down at Dinorwig, and gas stations raise their output.`,late:()=>tourBeacons(['bat','hyd'],1.1,true),L:()=>{const s=tSite('Dinorwig');return s?[[atSite(s,0),'Pumped hydro','Full power within seconds',1]]:[]}},
   {v:vFreq,d:9,t:()=>`Back to 50 Hz. The real grid handles events like this every day.`}],
  m:()=>`<p>Electricity can’t easily be stored in the wires, so supply has to match demand every second. If demand outruns supply, the frequency dips; if supply outruns demand, it rises. Every big generator turns in step with it.</p><p>NESO’s control room keeps it close to 50 Hz, normally within 49.8 to 50.2, by asking stations and batteries to change their output.</p><p>The kettle test is a simplified example, not live: about 1.5 GW of extra demand. A dip this size would be too small to notice, so the slower beat is exaggerated.</p>`},
 {ch:'Moving power',h:'Wind heading south',cam:()=>{const[x,z]=P(-4.1,56.8);return PH()?[x+1,z+5,175,.68,ISSW()]:[x+3,z+3,146,.74,ISSW()]},hl:()=>HL.b6(),glow:()=>GLOWS.b6(),gw:2.2,beacons:['off','on'],bw:1.15,veil:.45,only:['off','on'],lbl:'none',g:['curtail','transmission','power'],
  B:[{t:()=>{const w=tScotWind();return`Scotland is windy, with far fewer people than England. ${tWhenC()} its wind farms are making ${w<500?'only ':''}about ${cnt(w)}.`},v:()=>tKey([['pin:wind','Wind farm (bigger pin = making more)']])},
   {t:()=>{const f=R.b6||0;return Math.abs(f)<50?`${tWhenC()} flows across the border are roughly balanced (estimated).`:f>0?`${tWhenC()} about ${cnt(f)} is heading south across the border (estimated).`:`${tWhenC()} the flow has reversed: about ${cnt(f)} is heading north (estimated).`},L:()=>{const l=lines.find(l=>SCOT.has(l.a.id)!==SCOT.has(l.b.id)&&l.kv!=='HVDC');return l?[[midLine(l),'Border lines','Join Scotland’s grid to England’s']]:[]}},
   {t:()=>`When these lines are full, some wind farms are asked, and paid, to switch off. This is called <b>curtailment</b>.`}],
  m:()=>`<p>Carrying power south is one of the grid’s biggest challenges. When wind farms in the north are switched off, other stations nearer the demand, often burning gas, are paid to make up the difference.</p><p>The figure for the border comes from this map’s simple model of the network, not from a measurement.</p>`},
 {ch:'Delivering power',h:'Down to your street',cam:()=>[HOME.x-.36,HOME.z-.14,PH()?3.9:3.1,ISOP,ISW,HOME.y+.05],street:true,ring:[-.36,-.14,.48],lbl:'none',g:['primary','distsub','distribution','voltage'],
  B:[{t:()=>`Near homes, substations step the voltage back down in stages.`,L:()=>[[atHome(-660,488,150),'33 kV pole line','33,000 volts, on wooden poles'],[atHome(-650,290,60),'Primary substation','33,000 volts down to 11,000']]},
   {t:()=>`A buried cable carries 11,000 volts to the green box on your street.`,L:()=>[[atHome(-330,32,46),'Distribution substation','11,000 volts down to 230'],[atHome(-60,-40,8),'Underground cable','Shown here in an open trench']]},
   {t:()=>`From there, 230 volts runs into every home. That’s what comes out of your sockets.`,L:()=>[[atHome(HOUSE_X[0]-52,36,22),'Meter box','Where power enters the house']]}],
  m:()=>`<p>The big network’s 400,000 or 275,000 volts is cut to 132,000, then to 33,000 on wooden poles like those behind these houses. You’ve probably walked past a green distribution substation; engineers also call it a secondary substation.</p>${vLadder([3,4,5,6],[0,1,2])}`},
 {ch:'Delivering power',h:'Inside your home',cam:()=>[HOME.x+.44,HOME.z-.09,PH()?2.9:2.3,ISOP,ISO,HOME.y+.05],street:true,ring:[.44,-.09,.4],lbl:'none',g:['energy','rooftop','heatpump'],
  B:[{t:()=>`On average a home uses about <b>300 watts</b>. A boiling kettle uses ten times that.`},
   {t:()=>`Two of these homes make some of their own power${tDay()?'. Watch the dots from their roofs':' in daylight'}.`,L:()=>[[atHome(HOUSE_X[4],70,185),'Solar panels','The home uses this power first']]},
   {t:()=>`The end house swapped petrol and gas for electricity, so it uses much more.`,L:()=>[[atHome(HOUSE_X[6]+79,66,34),'Car charger','Fills the electric car'],[atHome(HOUSE_X[6]+71,148,36),'Heat pump','Heats the home using electricity']]}],
  m:()=>`<p>A typical home uses about <b>2,500 kWh</b> a year (a kilowatt-hour, kWh, is 1,000 watts for an hour). Demand jumps when millions put the kettle on at once.</p><p>When homes use their own solar, the grid sees less demand. Charging cars and heating when power is plentiful, such as overnight or on windy days, helps the grid and can cut bills.</p>`},
 {ch:'Your power',h:'Mixed like water',cam:()=>tourFit(PH()?.6:.8,PH()?ISSW():ISO),streams:true,lbl:'none',g:['grid','power'],
  B:[{t:()=>`Every source pours into your street at once, the bright spot on the map, each in its own colour. On the grid, electricity mixes like water in a pool.`},
   {t:()=>`So your power is the live mix. Of every 10 kettles boiled ${tWhen()}:`,v:vKettles}],
  m:()=>`<p>Electricity doesn’t arrive with a label, so the honest answer to “where does my power come from?” is the mix of everything running. More dots mean more power.${tB('sol')<50&&!tDay()?' Solar is zero after dark.':''}</p>`},
 {ch:'Your power',h:'Over to you',cam:()=>PH()?[-1,1,240,.5,0]:[-1,1,205,.5,0],last:true,g:['carbon'],
  B:[{t:()=>{const c=tCI();return c?`${tWhenC()} each kWh comes with about <b>${c.v} grams of CO₂</b>: <b>${CI_IDX[c.idx]||'typical'}</b>${c.est?' (our estimate)':''}. The lower it is, the better the time to run the washing machine.`:'That’s your power’s journey, from turbine, reactor or undersea cable to your kettle.'}},
   {t:()=>`The map is live again. Tap any station, line or town, or press <b>24h</b> to replay the last day.`}],
  m:()=>{const c=tCI();return`${c&&c.est?'<p>The carbon figure is our estimate from the live mix, as the Carbon Intensity service has none right now.</p>':''}<p>More to try:</p><ul><li>Open <b>Scenarios</b> in the top card and try a what-if, such as <b>Windy winter night</b>.</li><li>Press <b>Imports</b> to see every undersea cable.</li><li>Open <b>Menu</b> at the top and press <b>Your power’s journey</b> to start again.</li></ul>`}}];

/* ---------- camera: smooth arcs that end north up (or at the isometric angle), never carrying a turn over ---------- */
function tourFly(c){let[x,z,d,p,az=0,y=0,fit]=c;if(d>60&&!fit){if(innerHeight<=500&&innerWidth>700)d*=.74;else if(PH()&&!TOUR_STEPS[TOUR.i].last)d*=.86}TOUR.far=d*1.05;if(typeof LITE!=='undefined'&&LITE.on){liteFly(x,z,Math.max(d,40));return}// the 2D map has no 3D street to zoom into
 const tt=new THREE.Vector3(x,y,z),tp=new THREE.Vector3(x+d*Math.sin(p)*Math.sin(az),y+d*Math.cos(p),z+d*Math.sin(p)*Math.cos(az));
 const a=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),b=new THREE.Spherical().setFromVector3(tp.clone().sub(tt));
 tween={t:0,ft:controls.target.clone(),fp:camera.position.clone(),tt,tp,sph:1,a,b,dur:RM()?.01:2.2}}

// the whole country, and every source, in the space between the top card and the journey card, whatever the screen's shape, seen from the given tilt and turn
const GBPTS=[[-5.71,50.07],[-5.2,49.96],[1.4,51.13],[1.76,52.48],[-1.77,57.5],[-3.07,58.64],[-5,58.62],[-6.2,58.5],[-7.6,57.6],[-8.1,54.4],[-5.3,51.9],[-.85,60.85],[-1.3,59.85],[-3.4,59.1]];
function tourFit(p,az){const w=innerWidth,h=innerHeight,v=tourAim(),c=$('tour'),side=w>700&&h<=500,x0=side?c.offsetLeft+c.offsetWidth+12:14,x1=w-14,y0=$('hud').getBoundingClientRect().bottom+10,y1=side?h-14:v.top-10;
 return fitGB(p,az,x0,x1,y0,y1,v)}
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
function camLimits(dt){const r=camera.position.distanceTo(controls.target);controls.maxDistance=Math.max(FAR,TOUR.i>=0?TOUR.far:0,r);if(tween&&tween.sph)controls.minDistance=Math.min(controls.minDistance,r);
 // haze starts further off on the journey's widest views; it eases in, and stays as it was when the journey closes until the visitor zooms in
 const f0=FOGX,to=Math.max(0,r-140);FOGX=TOUR.i>=0||r>FAR?(RM()?to:f0+(to-f0)*(1-Math.exp(-2.5*dt))):Math.min(f0,to);if(scene.fog){scene.fog.near+=FOGX-f0;scene.fog.far+=FOGX-f0}}

/* ---------- presentation look: clear daytime sky, a few labels, chosen layers; the visitor's settings come back after ---------- */
const TPM={saved:null};
function tourPres(on){
 if(on&&!TPM.saved){TPM.saved={tod:state.tod,wx:state.wx,tilt:state.tilt,f:{...state.f},lf:{...state.lf}};state.tilt=false;state.tod='day';setMood();state.wx='off';setWeather();syncUI()}
 else if(!on&&TPM.saved){const s=TPM.saved;TPM.saved=null;LBLF=null;state.tilt=s.tilt;state.tod=s.tod;setMood();state.wx=s.wx;setWeather();Object.assign(state.f,s.f);Object.assign(state.lf,s.lf);applyFilters();syncUI()}}
function tourLayers(st,site){const base=TPM.saved?TPM.saved.f:state.f,want={};for(const k in TYPES)want[k]=st.only?(st.only.includes(k)?1:0):k==='coal'?0:base[k];if(site)want[site.t]=1;
 let ch=false;for(const k in want)if(!!state.f[k]!==!!want[k]){state.f[k]=want[k];ch=true}if(ch){applyFilters();syncUI()}}
function tourLabels(st,site){if(st.last){LBLF=null;return}
 LBLF=(L,z)=>{if(st.lbl==='none')return 0;if(site&&L.cls==='site'&&L.text===site.name)return POP.L.length||L.node?0:2;   // a pop-out already names it
  if(st.street&&L.cls==='street')return 2;
  if(L.cls==='city')return MAJOR.has(L.text)?1:0;if(st.lbl==='ic'&&L.cls==='country')return 1;return 0}}
// the last stop: everything back to how the map normally starts, showing live data
function tourLive(){if(TPM.saved){for(const k in TYPES)TPM.saved.f[k]=1;TPM.saved.lf={oh:1,ug:1,ss:1};TPM.saved.tod='auto';TPM.saved.wx='live'}tourPres(false);
 if(state.scen!=='live'){const b=document.querySelector('#scen [data-s="live"]');if(b)b.click()}else if(VIEW){const b=$('rpLive');if(b)b.click()}}

/* ---------- fuel pins: one per running source, with its fuel's icon and colour, bigger for more output ---------- */
// drawn as camera-facing pins (one batch per fuel), sized against the camera distance so the smallest stays readable
const BEA={ms:{},on:false,t0:0,w:1};
function pinTex(key,col){const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(64,154,16,5,0,0,7);g.fill();
 g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(64,60,52,Math.PI*.83,Math.PI*.17);g.lineTo(64,150);g.closePath();g.fill();g.stroke();
 g.fillStyle='#fff';g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';const cx=64,cy=60;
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
// types: which fuels; w: size; cap: size by capacity rather than live output (used by the 50 Hz test)
function tourBeacons(types,w=1,cap=false){for(const k in BEA.ms)BEA.ms[k].visible=false;BEA.on=false;if(!types)return;
 const by={};for(const s of SITES){if(!types.includes(s.t)||s.status==='build'||s.status==='closed')continue;const v=cap?(s.mw||0):(s.out||0);if(v<20)continue;
  const key=s.t==='off'||s.t==='on'?'wind':s.t;(by[key]=by[key]||[]).push({x:s.x,y:Math.max(0,groundY(s.x,s.z))+.05,z:s.z,v})}
 for(const key in by){let m=BEA.ms[key];const L=by[key].sort((a,b)=>b.v-a.v);
  if(!m){const col=key==='wind'?tWindCol:(META[key]||TYPES[key]).c;m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1.25).translate(0,.625,0),new THREE.MeshBasicMaterial({map:pinTex(key,col),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}),700);
   m.frustumCulled=false;m.renderOrder=5;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);BEA.ms[key]=m}
  m.L=L.slice(0,700);m.count=m.L.length;m.visible=true}
 BEA.on=true;BEA.w=w;BEA.t0=performance.now();beaTick()}
const _bm=new THREE.Matrix4(),_bv=new THREE.Vector3(),_bs=new THREE.Vector3();
function beaTick(){if(!BEA.on)return;const d=camera.position.distanceTo(controls.target),k=RM()?1:clamp((performance.now()-BEA.t0)/900,0,1),grow=1-(1-k)**3;
 for(const key in BEA.ms){const m=BEA.ms[key];if(!m.visible)continue;m.L.forEach((p,i)=>{const sz=Math.max(.01,d*(.013+Math.sqrt(p.v)*.00085)*BEA.w*grow);m.setMatrixAt(i,_bm.compose(_bv.set(p.x,p.y,p.z),camera.quaternion,_bs.set(sz,sz,sz)))});m.instanceMatrix.needsUpdate=true}}

/* ---------- a glowing halo round the example street's houses ---------- */
const HALO={m:null};
function tourHalo(on){if(!on){if(HALO.m)HALO.m.visible=false;return}
 if(!HALO.m){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);
  r.addColorStop(0,'rgba(255,236,160,.95)');r.addColorStop(.18,'rgba(255,214,90,.85)');r.addColorStop(.45,'rgba(255,190,60,.35)');r.addColorStop(1,'rgba(255,180,40,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
  const mat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false,blending:THREE.AdditiveBlending});
  HALO.m=new THREE.Sprite(mat);HALO.m.renderOrder=6;scene.add(HALO.m)}
 HALO.m.position.set(HOME.x+.15,HOME.y+.12,HOME.z-.1);HALO.m.visible=true}

/* ---------- the 50 Hz test: switch on half a million kettles (about 1.5 GW) and watch the grid respond ---------- */
// a simplified picture, not a live event. Each beat has a frequency to settle at; the visitor (or Play) decides when to go on
const FQ_AT=[50,50,49.83,49.89,49.96,50];
function fqTick(dt){const k=TOUR.k;if(k<2){TOUR.sim=null;return}const to=FQ_AT[k];if(TOUR.sim==null)TOUR.sim=FQ_AT[k-1];
 const d=to-TOUR.sim;TOUR.sim=RM()?to:TOUR.sim+Math.sign(d)*Math.min(Math.abs(d),dt*.06);fqDraw(TOUR.sim)}
// the grid's heartbeat: one soft pulse every two seconds, about 100 times slower than the real thing. A dip in the test slows it, exaggerated.
// Never more than three flashes a second (WCAG 2.3.1); steady for visitors who ask for less motion
const PULSE_HZ=.5;
function pulseTick(dt){const sp=TOUR.sim==null?1:clamp(1+(TOUR.sim-50)*2.6,.5,1);TOUR.ph=(TOUR.ph+dt*PULSE_HZ*sp)%1;const b=RM()?.7:.5-.5*Math.cos(TOUR.ph*2*Math.PI);GLOW.p.value=b;
 const w=document.getElementById('tWv');if(w&&!RM())w.setAttribute('transform',`translate(${(-80*TOUR.ph).toFixed(1)})`);return b}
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
 const src=SITES.filter(s=>(s.out||0)>20&&s.status!=='build'&&s.status!=='closed'),tot=src.reduce((a,s)=>a+s.out,0)||1,N=2000;
 if(!TOUR.streams){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshBasicMaterial({toneMapped:false}),N);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);TOUR.streams={m,P:[]}}
 const S=TOUR.streams,col=new THREE.Color();S.P=[];let acc=0,k=0;
 for(const s of src){acc+=s.out/tot*N;const c=s.t==='ic'?TYPES.ic.c:s.t==='bat'?TYPES.bat.c:TYPES[s.t].c;
  while(k<Math.round(acc)&&k<N){const y0=groundY(s.x,s.z)+.4,d=Math.hypot(HOME.x-s.x,HOME.z-s.z);S.P.push({x:s.x,y:y0,z:s.z,d,h:1.5+d*.3,ph:hash(k*.37,s.x),j:(hash(s.z,k*.71)-.5)*.35});S.m.setColorAt(k,col.set(c));k++}}
 S.n=k;S.m.count=k;tourHalo(true);S.m.instanceColor&&(S.m.instanceColor.needsUpdate=true);S.m.visible=true;S.t0=performance.now()}
const _trm=new THREE.Matrix4(),_trq=new THREE.Quaternion(),_trs=new THREE.Vector3(),_trp=new THREE.Vector3();
function tourTick(){const now=performance.now(),rt=Math.min(.5,(now-(TOUR.last||now))/1e3),dt=Math.min(.1,rt);TOUR.last=now;tourView(Math.min(.05,rt));if(TOUR.i<0)return;const st=TOUR_STEPS[TOUR.i],t=now/1e3,rm=RM();
 // the pulse on the marker, and lit lines breathing
 if(TOUR.ring&&TOUR.ringS>0){TOUR.ring.forEach((m,k)=>{const f=rm?.4:((t*.7+k*.5)%1);m.scale.setScalar(TOUR.ringS*(1+f*.45));m.material.opacity=.9*(1-f)})}
 if(GLOW.t)GLOW.t.value=rm?0:t;
 let pb=null;if(st.freq){fqTick(dt);pb=pulseTick(dt)}else GLOW.p.value=-1;LHL.still=!!st.freq;
 if(LHL.f){const b=pb!=null?.45+.55*pb:rm?1:.75+.25*Math.sin(t*3);_hl.setRGB(1*b,.84*b,.3*b);_hl2.setRGB(.95*b,.6*b,.28*b)}
 // streams of light into the street
 const S=TOUR.streams;if(S&&S.m.visible){const cd=camera.position.distanceTo(controls.target),r=clamp(cd*.0026,.015,.32);
  for(let k=0;k<S.n;k++){const p=S.P[k],f=rm?(p.ph):((t*.16+p.ph)%1),e=f;
   _trp.set(p.x+(HOME.x-p.x)*e,p.y+(HOME.y-p.y)*e+Math.sin(Math.PI*e)*p.h,p.z+(HOME.z-p.z)*e+Math.sin(Math.PI*e)*p.j*p.d*.15);
   _trs.setScalar(r*(.55+.45*Math.sin(Math.PI*e)));S.m.setMatrixAt(k,_trm.compose(_trp,_trq,_trs))}S.m.instanceMatrix.needsUpdate=true}
 // second camera move within a stop
 TOUR.el+=rt;
 {const B=st.B[TOUR.k];if(B.late&&!TOUR.lateDone&&TOUR.el>1.8){TOUR.lateDone=true;B.late()}}
 beaTick();if(HALO.m&&HALO.m.visible){const cd=camera.position.distanceTo(controls.target),sz=Math.max(.9,cd*.075)*(rm?1:1+.08*Math.sin(t*2.4));HALO.m.scale.set(sz,sz,1)}
 popTick();
 if(VEIL.m){VEIL.a+=(VEIL.t-VEIL.a)*Math.min(1,rm?1:dt*3);VEIL.m.material.opacity=VEIL.a;VEIL.m.visible=VEIL.a>.004}
 // live frequency every 15 seconds on that stop
 if(st.freq&&now-TOUR.fqAt>15e3){TOUR.fqAt=now;tourFreq()}
 // auto-play
 if(TOUR.play){const p=clamp(TOUR.el/TOUR.dur,0,1);$('tourProg').firstChild.style.width=(p*100).toFixed(1)+'%';if(p>=1){if(TOUR.i<TOUR_STEPS.length-1||TOUR.k<st.B.length-1)tourNext();else tourPlay(false)}}}
async function tourFreq(){try{const iso=d=>new Date(d).toISOString().slice(0,19)+'Z',r=await fetch(`${API}/datasets/FREQ?measurementDateTimeFrom=${iso(Date.now()-3*60e3)}&measurementDateTimeTo=${iso(Date.now())}&format=json`);if(!r.ok)throw 0;
  const d=(await r.json()).data||[],x=d.sort((a,b)=>Date.parse(b.measurementTime)-Date.parse(a.measurementTime))[0];if(x)TOUR.freq={v:+x.frequency,at:x.measurementTime}}catch(e){}
 const st=TOUR_STEPS[TOUR.i];if(st&&st.freq&&TOUR.k===1)tourText(true)}

/* ---------- pop-out labels: a short label with a thin line to the thing it describes ----------
   Each one is placed round its anchor wherever it fits: on screen, clear of the card, the top card, the bottom bar and the others.
   A label for a fuel pin (4th value 1) keeps off the pin itself. It follows the camera, and hides while the camera is flying. The same words sit in the card for screen readers and the 2D map. */
const POP={L:[],key:'',svg:null},_pv=new THREE.Vector3();
function tourPops(list){const key=list.map(l=>l[1]+'|'+l[2]).join('¦');if(key===POP.key)return;POP.key=key;const box=$('tpops');box.innerHTML='<svg aria-hidden="true"></svg>';POP.svg=box.firstChild;
 POP.L=list.map(([at,h,t,pin])=>{const e=document.createElement('div');e.className='tpop';e.innerHTML=`<b>${esc(h)}</b>${esc(t)}`;box.append(e);
  POP.svg.insertAdjacentHTML('beforeend','<path/><circle r="5"/>');const c=POP.svg.lastChild;return{at,pin,e,c,p:c.previousSibling,w:e.offsetWidth,h:e.offsetHeight,off:null}})}
const rHit=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
function popTick(){const box=$('tpops'),st=TOUR_STEPS[TOUR.i],B=st&&st.B[TOUR.k],lite=typeof LITE!=='undefined'&&LITE.on;
 const on=POP.L.length&&!lite&&!tween&&!(B&&B.late&&!TOUR.lateDone)&&!$('tour').hidden;box.classList.toggle('on',!!on);if(!on)return;
 const W=innerWidth,H=innerHeight,R_=e=>{const r=e.getBoundingClientRect();return r.height&&getComputedStyle(e).visibility!=='hidden'?[r.left,r.top,r.right,r.bottom]:null},block=['tour','hud','bar','gpop'].map(i=>R_($(i))).filter(Boolean),m=8;
 for(const l of POP.L){const[x,y,z]=l.at();_pv.set(x,y,z).project(camera);l.x=(_pv.x+1)/2*W;l.y=(1-_pv.y)/2*H;l.ok=_pv.z<1&&l.x>4&&l.x<W-4&&l.y>4&&l.y<H-4&&!block.some(b=>rHit([l.x,l.y,l.x,l.y],b))}
 const put=[],near=labels.filter(L=>L.vis).map(L=>[L.sx-L.w/2,L.sy-L.h-8,L.sx+L.w/2,L.sy-8]);
 for(const l of POP.L){if(l.ok){
   const rect=o=>[l.x+o[0],l.y+o[1],l.x+o[0]+l.w,l.y+o[1]+l.h],fits=r=>r[0]>=m&&r[1]>=m&&r[2]<=W-m&&r[3]<=H-m&&!block.some(b=>rHit(r,b,6))&&!(l.pin&&rHit(r,[l.x-30,l.y-84,l.x+30,l.y]))&&!put.some(b=>rHit(r,b,6))&&!POP.L.some(o=>o.ok&&rHit([o.x,o.y,o.x,o.y],r,12));
   if(!l.off||!fits(rect(l.off))){let best=null,bc=1e9;
    for(const d of[34,60,95,140,190])for(let a=0;a<16;a++){const t=a*Math.PI/8,c=Math.cos(t),s=Math.sin(t),k=Math.min(Math.abs(c)>.01?(l.w/2)/Math.abs(c):1e9,Math.abs(s)>.01?(l.h/2)/Math.abs(s):1e9)+d,o=[c*k-l.w/2,s*k-l.h/2],r=rect(o);
     if(!fits(r))continue;let q=Math.abs(d-60)*.5+(s>.1?70:s>-.3?25:0)+near.filter(b=>rHit(r,b,2)).length*90;for(const n of POP.L)if(n!==l&&n.ok)q+=Math.max(0,110-Math.hypot((r[0]+r[2])/2-n.x,(r[1]+r[3])/2-n.y))*.6;
     if(q<bc){bc=q;best=o}}l.off=best}
   if(!l.off)l.ok=false;else{const r=rect(l.off);put.push(r);l.r=r;const ex=clamp(l.x,r[0]+10,r[2]-10),ey=clamp(l.y,r[1]+8,r[3]-8);
    l.e.style.transform=`translate(${r[0].toFixed(1)}px,${r[1].toFixed(1)}px)`;l.p.setAttribute('d',`M${ex.toFixed(1)} ${ey.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}`);l.c.setAttribute('cx',l.x.toFixed(1));l.c.setAttribute('cy',l.y.toFixed(1))}}
  const v=l.ok?'visible':'hidden';l.e.style.visibility=l.p.style.visibility=l.c.style.visibility=v}}

/* ---------- glossary pop-out: one word from a station card or the journey, or the whole list ---------- */
// the definitions live once, in the About panel's glossary (index them by data-g)
const GP={back:null,g:null};
const gDef=k=>{const t=document.querySelector(`#about dt[data-g="${k}"]`);return t?[t.textContent,t.nextElementSibling.innerHTML]:null};
function gOpen(k,from){const el=$('gpop'),st=TOUR_STEPS[TOUR.i],d=k&&gDef(k);GP.back=from||null;GP.g=k;
 const dl=a=>`<dl>${a.map(gDef).filter(Boolean).map(([t,x])=>`<dt>${t}</dt><dd>${x}</dd>`).join('')}</dl>`,all=[...document.querySelectorAll('#about dt[data-g]')].map(e=>e.dataset.g),here=st&&!$('tour').hidden?st.g||[]:[];
 $('gpopH').textContent=d?d[0]:'Glossary';
 $('gpopB').innerHTML=d?`<p>${d[1]}</p><button type="button" class="tmore gall">See the whole glossary</button>`:(here.length?`<h3>For this step</h3>${dl(here)}<h3>More words</h3>`:'')+dl(all.filter(a=>!here.includes(a)));
 el.hidden=false;const w=Math.min(k?300:360,innerWidth-24);el.style.width=w+'px';el.style.maxHeight=Math.min(k?320:440,innerHeight-24)+'px';$('gpopB').scrollTop=0;
 const r=from&&from.isConnected?from.getBoundingClientRect():{left:innerWidth/2-w/2,top:innerHeight/2,bottom:innerHeight/2},h=el.offsetHeight,up=r.top-h-8;
 el.style.left=clamp(r.left,12,innerWidth-w-12)+'px';el.style.top=(up>=12?up:clamp(r.bottom+8,12,Math.max(12,innerHeight-h-12)))+'px';$('gpopX').focus({preventScroll:true})}
function gClose(refocus){const el=$('gpop');if(el.hidden)return;el.hidden=true;if(!refocus)return;
 // the card may have been redrawn with new figures since, so look for the same word again
 const b=GP.back&&GP.back.isConnected?GP.back:GP.g&&document.querySelector(`:is(#card,#tour) [data-g="${GP.g}"]`);(b&&b.offsetParent?b:tourOpen()?$('tourNext'):$('c')).focus({preventScroll:true})}
function gUI(){$('gpopX').onclick=()=>gClose(true);
 document.addEventListener('click',e=>{const b=e.target.closest('.gw');if(b){if(!$('gpop').hidden&&GP.back===b)gClose(true);else gOpen(b.dataset.g,b)}else if(e.target.closest('.gall'))gOpen(null,GP.back)});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#gpop,.gw,#tourGl'))gClose(false)});
 $('gpop').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();gClose(true)}
  else if(e.key==='Tab'){const f=[...$('gpop').querySelectorAll('button,a[href],[tabindex="0"]')],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}})}

/* ---------- tapping the map during the journey on a phone: one short fact in the card, not a second window under it ---------- */
function tourFact(p){const el=$('tourFact'),o=p&&(p.site||p.node||p.line||p.city);let t='';
 const amt=v=>v>=1000?`${gw(v)} GW`:`${fmt(v)} MW`;
 if(o&&p.site){const out=o.out||0,kind=o.sub==='ps'?'pumped storage':o.t==='ic'?`cable to ${o.country}`:KIND[o.t].toLowerCase();
  const now=o.status==='build'?'still being built':o.status==='closed'?'closed':Math.abs(out)<1?'idle now':o.t==='ic'?`${out>0?'bringing in':'sending out'} ${amt(Math.abs(out))} now`:out<0?`${o.t==='bat'?'charging with':'pumping uphill with'} ${amt(-out)} now`:`${o.t==='bat'?'sending out':'making'} ${amt(out)} now`;
  t=`<b>${esc(o.name)}</b>: ${esc(kind)}, ${now}.`}
 else if(o&&p.line)t=`<b>${esc(o.name||`${o.a.name} to ${o.b.name}`)}</b>: ${o.planned?'a link being built':`carrying about ${amt(Math.abs(o.flow))} (estimated)`}.`;
 else if(o&&p.node)t=`<b>${esc(o.name)}</b>: a substation, where lines meet.`;
 else if(o)t=`<b>${esc(o.name||o[0])}</b>: a town or city.`;
 el.innerHTML=t}

/* ---------- running the tour ---------- */
function tourOpen(){return !$('tour').hidden}
function tourStart(i=0){if(typeof mixOpen==='function'&&!$('mixMore').hidden)mixOpen(false);for(const p of PANELS)if(!$(p).hidden)toggle(p,false);if(typeof select==='function')select(null);
 TOUR.ret=null;$('hint').hidden=true;$('tour').hidden=false;document.body.classList.add('touring');tourPres(true);tourPlay(false,true);gClose(false);tourGo(i);$('tourNext').focus({preventScroll:true})}
/* keep each step's subject in the part of the screen above the card: the camera's view is shifted, eased so it never jumps.
   Opening "Read more" covers a little of the map instead of moving it */
// The space kept is for the step's tallest idea, so the picture stays still while the text changes.
const TVO={x:0,y:0,vx:0,vy:0,on:false,p:null};
function tourRoom(){const c=$('tour'),st=TOUR_STEPS[TOUR.i],n=c.cloneNode(true);n.classList.remove('more');n.hidden=false;n.inert=true;n.setAttribute('aria-hidden','true');n.style.cssText='visibility:hidden;animation:none';for(const e of n.querySelectorAll('[aria-live]'))e.removeAttribute('aria-live');
 n.querySelector('#tourDots').innerHTML=st.B.length>1?st.B.map(()=>'<i></i>').join(''):'';c.after(n);let h=0;const b=n.querySelector('#tourBody');for(let k=0;k<st.B.length;k++){b.innerHTML=tourHtml(k,false).h;h=Math.max(h,n.offsetHeight)}n.remove();TOUR.rsv=h;TOUR.rw=innerWidth;TOUR.rh=innerHeight}
// how far to shift the view (x, y) and where the space above the card ends (top)
function tourAim(){const c=$('tour'),w=innerWidth,h=innerHeight;if(w>700&&h<=500)return{x:-(c.offsetLeft+c.offsetWidth)/2,y:0,top:h};/* a phone on its side: the card is on the left */
 const top=c.offsetTop+c.offsetHeight-TOUR.rsv;return{x:0,y:h/2-((w>700?0:$('hud').getBoundingClientRect().bottom)+top)/2,top}}
function tourView(dt){const w=innerWidth,h=innerHeight;
 if(TOUR.i>=0){if(TOUR.rw!==w||TOUR.rh!==h)tourRoom();const to=tourAim();
  if(RM()){TVO.x=to.x;TVO.y=to.y;TVO.vx=TVO.vy=0}else for(const[a,v]of[['x','vx'],['y','vy']]){TVO[v]+=((to[a]-TVO[a])*20-TVO[v]*9)*dt;TVO[a]+=TVO[v]*dt}TVO.on=true}
 else{if(!TVO.on)return;// the journey has closed: the picture stays put, and the shift fades out only as the visitor moves the map
  if(TVO.p){const f=Math.exp(-3*TVO.p.distanceTo(camera.position)/camera.position.distanceTo(controls.target));TVO.x*=f;TVO.y*=f;TVO.p.copy(camera.position)}else TVO.p=camera.position.clone();
  if(Math.abs(TVO.x)<.5&&Math.abs(TVO.y)<.5){camera.clearViewOffset();TVO.on=false;return}}
 camera.setViewOffset(w,h,TVO.x,TVO.y,w,h)}
function tourEnd(){const wasLast=TOUR.i===TOUR_STEPS.length-1;$('tour').hidden=true;gClose(false);tourPops([]);$('tpops').classList.remove('on');GLOW.p.value=-1;LHL.still=false;TVO.vx=TVO.vy=0;TVO.p=null;tween=null;document.body.classList.remove('touring');TOUR.i=-1;tourPlay(false,true);LHL.f=null;tourGlow(null);tourStreams(false);tourBeacons(null);tourVeil(0);VEIL.a=0;if(VEIL.m)VEIL.m.visible=false;LBLF=null;if(wasLast)tourLive();else tourPres(false);if(TOUR.ring)TOUR.ring.forEach(m=>m.visible=false);
 const b=TOUR.ret||$('tourBtn');(b&&b.offsetParent?b:$('c')).focus({preventScroll:true});hint()}
function tourPlay(on,quiet){TOUR.play=!!on;const b=$('tourPlay');b.setAttribute('aria-pressed',TOUR.play);b.innerHTML=TOUR.play?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4h3v12H6zM11 4h3v12h-3z"/></svg><span>Pause</span>':'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z"/></svg><span>Play</span>';
 $('tourProg').hidden=!TOUR.play;if(TOUR.play&&!quiet){TOUR.user=false;TOUR.el=Math.min(TOUR.el,TOUR.dur*.6)}}
// k: which beat to land on; -1 for the last (used by Back)
function tourGo(i,k=0){const S=TOUR_STEPS;i=clamp(i,0,S.length-1);TOUR.i=i;const st=S[i];TOUR.k=k<0?st.B.length-1:clamp(k,0,st.B.length-1);
 if(st.last)tourLive();else tourPres(true);
 const site=st.site?st.site():null;if(!st.last)tourLayers(st,site);
 TOUR.sim=null;TOUR.ph=0;if(st.freq)TOUR.fqAt=0;
 $('tourN').textContent=st.ch?`${st.ch} · ${i+1} of ${S.length}`:`${i+1} of ${S.length}`;$('tourH').textContent=st.h;
 tourRoom();tourScene(st,site);tourStreams(!!st.streams);tourBeat(TOUR.k,true)}
// what the map shows for the current beat: the stop's own scene, or the beat's if it has one
function tourScene(st,site){const sc=st.B[TOUR.k].sc||null,v=sc?{...st,...sc}:st;TOUR.sc=sc;if(sc&&sc.site===0)site=null;tourLabels(v,site);let cam=null;
 if(v.site&&site){const[cx,cz]=tCentre(site);cam=[cx,cz,(st.dist||14)*(PH()?1.3:1),st.pol||.85,0,Math.max(0,groundY(cx,cz))]}else if(v.cam)cam=v.cam();
 tourVeil(v.veil||0);if(cam)tourFly(cam);tourBeacons(v.beacons||null,v.bw||1);
 // marker: the station's plot, or the street
 if(site){const[cx,cz]=tCentre(site);tourRing(cx,groundY(cx,cz)+.12,cz,clamp(Math.sqrt(site.mw)/22,.9,2.6),TYPES[site.t].c)}
 else if(st.street){const[dx,dz,r]=st.ring||[.15,-.05,.95];tourRing(HOME.x+dx,HOME.y+.01,HOME.z+dz,r,'#ffd24a')}else tourRing(0,0,0,0,'#fff');
 LHL.f=v.hl?v.hl(site):null;tourGlow(v.glow?v.glow(site):null,v.gw||1)}
// one beat: its text, labels and dots
function tourBeat(k,fresh){const st=TOUR_STEPS[TOUR.i],n=st.B.length,B=st.B[k],last=TOUR.i===TOUR_STEPS.length-1&&k===n-1;TOUR.k=k;TOUR.el=0;TOUR.user=false;TOUR.html='';TOUR.more=false;TOUR.lateDone=false;gClose(false);$('tourFact').textContent='';
 if(!fresh){if((B.sc||null)!==TOUR.sc)tourScene(st,st.site?st.site():null);if(st.freq&&B.sim!==0){TOUR.sim=null;tourBeacons(k===4?['bat']:null,1.1,true)}}
 tourText(false,true);$('tourBody').scrollTop=0;$('tourBack').disabled=TOUR.i===0&&k===0;$('tourNext').textContent=last?'Finish':'Next';
 $('tourDots').innerHTML=n>1?st.B.map((b,j)=>`<i class="${j===k?'on':j<k?'done':''}"></i>`).join(''):'';$('tourDotsT').textContent=n>1?`Part ${k+1} of ${n}`:'';
 const words=$('tourBody').textContent.split(/\s+/).length;TOUR.dur=Math.max(B.d||0,clamp(words/3+3,6,22));$('tourProg').firstChild.style.width='0%'}
function tourNext(){const n=TOUR_STEPS[TOUR.i].B.length;if(TOUR.k<n-1)tourBeat(TOUR.k+1);else if(TOUR.i<TOUR_STEPS.length-1)tourGo(TOUR.i+1);else tourEnd()}
function tourBack(){if(TOUR.k>0)tourBeat(TOUR.k-1);else if(TOUR.i>0)tourGo(TOUR.i-1,-1)}
function tourHtml(k,open){const st=TOUR_STEPS[TOUR.i],B=st.B[k],s=(st.site?st.site():null)||{name:'',out:0},lite=typeof LITE!=='undefined'&&LITE.on;let h,L=[];
 try{L=B.L?B.L(s):[];h=`${B.v===vFreq?`${B.v(s)}<p>${B.t(s)} `:`<p>${B.t(s)} `}`}catch(e){L=[];h='<p>Figures are still loading. '}
 if(!(R.demand>0)&&!st.last&&!st.nofig)h='<p class="mute">Live figures are temporarily unavailable, so some may read zero.</p>'+h;
 const more=st.m;h+=`${more?`<button type="button" class="tmore" id="tourMore" aria-expanded="${open}">${open?'Show less':'Read more'}</button>`:''}</p>`;
 try{if(B.v&&B.v!==vFreq)h+=B.v(s)}catch(e){}
 // the labels' words, for screen readers; on the 2D map everyone sees them, because it can't point at the 3D models
 if(L.length)h+=`<ul class="${lite?'tlist2':'vh'}" aria-label="On the map">${L.map(([,a,b])=>`<li><b>${esc(a)}</b>: ${esc(b)}</li>`).join('')}</ul>`;
 if(open){let x='';try{x=st.m(s)}catch(e){}h+=`<div class="tmoreb">${x}${lite&&(st.beacons||st.streams||st.street||st.freq)?'<p class="mute">The simple 2D map doesn’t draw the pins, pulses, streams of light or example street described here. Turn off “2D map (lite)” in Menu → Settings to see them.</p>':''}</div>`}
 return{h,L}}
function tourText(force,anim){if(TOUR.i<0)return;const{h,L}=tourHtml(TOUR.k,TOUR.more);
 $('tour').classList.toggle('more',TOUR.more);tourPops(L);
 if(h===TOUR.html&&!force)return;const f=document.activeElement&&document.activeElement.id==='tourMore';TOUR.html=h;$('tourBody').innerHTML=h;if(f&&$('tourMore'))$('tourMore').focus({preventScroll:true});
 if(anim&&!RM())$('tourBody').querySelectorAll('.cnt').forEach(el=>{const v=+el.dataset.v,t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/900),e=1-(1-k)**3;el.textContent=(v*e).toFixed(1);if(k<1&&el.isConnected)requestAnimationFrame(f)};el.textContent='0.0';requestAnimationFrame(f)})}
function tourUI(){const last=()=>TOUR.i===TOUR_STEPS.length-1&&TOUR.k===TOUR_STEPS[TOUR.i].B.length-1;gUI();$('tourBack').onclick=tourBack;$('tourNext').onclick=tourNext;$('tourGl').onclick=()=>$('gpop').hidden?gOpen(null,$('tourGl')):gClose(true);$('tourX').onclick=tourEnd;
 $('tourPlay').onclick=()=>tourPlay(!TOUR.play);$('tourBody').addEventListener('click',e=>{if(e.target.closest('#tourMore')){TOUR.more=!TOUR.more;if(TOUR.play)tourPlay(false);tourText(true);if(!TOUR.more)$('tourBody').scrollTop=0}});$('tourBtn').onclick=()=>tourStart(0);tourPlay(false,true);
 // taking over the map pauses the drift and auto-play until the next stop
 const take=()=>{if(TOUR.i<0)return;TOUR.user=true;if(TOUR.play)tourPlay(false)};$('c').addEventListener('pointerdown',take);$('c').addEventListener('wheel',take,{passive:true});
 $('tour').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();tourEnd()}else if(e.key==='ArrowRight'&&!/INPUT|SELECT/.test(e.target.tagName)){if(!last())tourNext()}else if(e.key==='ArrowLeft'){tourBack()}});
 addEventListener('keydown',e=>{if(!tourOpen()||$('tour').contains(e.target)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight'&&e.shiftKey){if(!last())tourNext()}else if(e.key==='ArrowLeft'&&e.shiftKey)tourBack()})}
