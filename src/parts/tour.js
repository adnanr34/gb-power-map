/* ---------- Your power's journey (v3): four chapters with live figures, still north-up or isometric camera shots,
   a clear daytime "presentation" look with only a few labels, fuel pins showing each source on the map,
   lit-up lines, Britain's live mains frequency, and a finale where streams of light from every running source flow
   into the example street.
   Household comparisons use Ofgem's typical household figure: 2,500 kWh of electricity a year (from July 2026),
   an average of about 285 watts; a kettle is taken as 3 kW. */
const TOUR={i:-1,min:null,street:12,play:false,el:0,dur:10,user:false,last:0,stage2:null,freq:null,fqAt:0,ring:null,ringS:null,streams:null,html:''};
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
 return`<div class="tvis tmix"><svg viewBox="0 0 120 120" width="112" height="112" role="img" aria-label="Mix: ${M.map(m=>`${m.n} ${Math.round(m.p*100)}%`).join(', ')}">${arcs}<text x="60" y="57" text-anchor="middle" class="tdn">${gw(R.demand||0)}</text><text x="60" y="73" text-anchor="middle" class="tdu">GW in use</text></svg>
  <ul>${M.filter(m=>m.p>=.005).slice(0,6).map(m=>`<li><i style="background:${m.c}"></i>${m.n}<b>${Math.round(m.p*100)}%</b></li>`).join('')}</ul></div>`}
const LADDER=[['Generator','about 20,000 V'],['Transmission','400,000 V'],['Transmission','275,000 V'],['Regional','132,000 V'],['Local','33,000 V'],['Street','11,000 V'],['Your sockets','230 V']];
function vLadder(on,fade=[]){return`<ol class="tvis tlad" aria-label="Voltage steps">${LADDER.map(([a,b],k)=>`<li class="${on.includes(k)?'on':fade.includes(k)?'fade':''}"${on.includes(k)?' aria-current="step"':''}><span>${a}</span><b>${b}</b></li>`).join('')}</ol>`}
function vFreq(){const f=TOUR.freq,v=f?f.v:50,a=clamp((v-50)/.5,-1,1)*80,arc=(a0,a1)=>{const p=t=>[60+46*Math.sin(t*Math.PI/180),62-46*Math.cos(t*Math.PI/180)];const[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${x0.toFixed(1)} ${y0.toFixed(1)}A46 46 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`};
 return`<div class="tvis tfq"><svg viewBox="0 0 120 74" width="138" height="85" role="img" aria-label="Grid frequency ${v.toFixed(2)} hertz">
  <path d="${arc(-80,80)}" fill="none" stroke="rgba(127,140,150,.3)" stroke-width="9"/><path d="${arc(-32,32)}" fill="none" stroke="#3fb37a" stroke-width="9"/>
  <line id="fqNeedle" x1="60" y1="62" x2="60" y2="18" transform="rotate(${a.toFixed(1)} 60 62)" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="62" r="4" fill="currentColor"/>
  <text x="8" y="72" class="tdu">49.5</text><text x="112" y="72" text-anchor="end" class="tdu">50.5</text></svg>
  <svg viewBox="0 0 120 74" width="120" height="74" aria-hidden="true" class="tbal"><path d="M52 70h16l-8-44z" fill="rgba(127,140,150,.45)"/>
   <g id="fqBeam" transform="rotate(${(clamp((v-50)/.2,-1,1)*14).toFixed(1)} 60 26)"><rect x="12" y="24" width="96" height="4" rx="2" fill="currentColor"/>
    <path d="M14 28v10M30 28v10" stroke="currentColor" stroke-width="1.2"/><rect x="8" y="38" width="28" height="5" rx="2" fill="#3fb37a"/><text x="22" y="54" text-anchor="middle" class="tdu">Supply</text>
    <path d="M90 28v10M106 28v10" stroke="currentColor" stroke-width="1.2"/><rect x="84" y="38" width="28" height="5" rx="2" fill="#e2683c"/><text x="98" y="54" text-anchor="middle" class="tdu">Demand</text></g></svg>
  <div><p class="tbig"><span id="fqVal">${v.toFixed(2)}</span> <small>Hz</small></p><p class="mute">${f?`Live from Elexon, ${ukTime(f.at)}`:'Typical value (live reading unavailable)'}</p><p class="mute">Green: the normal range, 49.8–50.2 Hz</p></div></div>`}
// the alternating current, slowed right down: the wave slides along to show it swinging back and forth
function vWave(){let d='M0 20';for(let x=0;x<=480;x+=4)d+=`L${x} ${(20-15*Math.sin(x/40*Math.PI)).toFixed(1)}`;
 return`<div class="tvis twave" aria-hidden="true"><svg viewBox="0 0 240 40" preserveAspectRatio="none"><path d="M0 20H240" stroke="rgba(127,140,150,.35)" stroke-width="1"/><g class="twv"><path d="${d}" fill="none" stroke="#ffb547" stroke-width="2.4"/></g></svg><span>The current swings back and forth like this 50 times a second (slowed right down here)</span></div>`}
const KETTLE='<path d="M7 9h13l2 13H5z"/><path d="M20 11c4 0 5 5 1 8" fill="none" stroke-width="2.2"/><path d="M9 9V7a4.5 4.5 0 0 1 9 0v2" fill="none" stroke-width="2"/><path d="M6 12 1 9"/>';
function vKettles(){const M=tMix(),n=M.map(m=>({...m,q:m.p*10,f:Math.floor(m.p*10)}));let left=10-n.reduce((a,m)=>a+m.f,0);
 n.slice().sort((a,b)=>(b.q-b.f)-(a.q-a.f)).forEach(m=>{if(left>0){m.f++;left--}});const K=n.filter(m=>m.f>0).flatMap(m=>Array(m.f).fill(m));
 return`<div class="tvis tket" role="img" aria-label="Of every 10 kettles boiled now: ${n.filter(m=>m.f).map(m=>`${m.f} ${m.n.toLowerCase()}`).join(', ')}">${K.map((m,i)=>`<svg viewBox="0 0 26 26" style="--k:${i}"><g fill="${m.c}" stroke="${m.c}">${KETTLE}</g></svg>`).join('')}</div>
  <ul class="tkey">${n.filter(m=>m.p>=.005).map(m=>`<li><i style="background:${m.c}"></i>${m.n} ${Math.round(m.p*100)}%</li>`).join('')}</ul>`}

/* ---------- lines lit up on the map ---------- */
let _lineOf=null;const _hl=new THREE.Color(),_hl2=new THREE.Color(),_hl3=new THREE.Color(0x4fd6ff),_dim=new THREE.Color();
function lineOf(p){if(!_lineOf){_lineOf=new Map();for(const l of lines)for(const q of l.parts)_lineOf.set(q,l)}return _lineOf.get(p)}
const HL={
 node:ids=>p=>{const l=lineOf(p);return l&&(ids.has(l.a.id)||ids.has(l.b.id))?_hl:_dim.copy(p.col).multiplyScalar(.25)},
 kv:()=>p=>{const l=lineOf(p);return!l?_dim.copy(p.col).multiplyScalar(.15):l.kv==='HVDC'&&!l.planned?_hl3:l.kv===400?_hl:l.kv===275?_hl2:_dim.copy(p.col).multiplyScalar(.2)},
 dim:()=>p=>_dim.copy(p.col).multiplyScalar(.25),
 b6:()=>p=>{const l=lineOf(p);return l&&SCOT.has(l.a.id)!==SCOT.has(l.b.id)?_hl:_dim.copy(p.col).multiplyScalar(.25)}};

// thick glowing tubes over the selected lines, with pulses running the way the power flows
const GLOW={m:null,t:null};
function tourGlow(pick,w=1){if(GLOW.m){scene.remove(GLOW.m);GLOW.m.geometry.dispose();GLOW.m=null}if(!pick)return;const G=[];
 for(const l of pick.extra?[...lines,...pick.extra]:lines){const c=pick(l);if(!c||l.planned)continue;const dc=l.mode==='dc';if(dc&&!l.poly)continue;const n=Math.max(8,Math.ceil(l.len*2)),H=l.kv===400?1.0:.75,pts=[];
  if(dc){// undersea: follow the cable's route just above the water
   const P0=l.poly,seg=[];let tot=0;for(let i=1;i<P0.length;i++){const d=Math.hypot(P0[i][0]-P0[i-1][0],P0[i][1]-P0[i-1][1]);seg.push(d);tot+=d}
   for(let i=0;i<=n;i++){let d=tot*i/n,j=0;while(j<seg.length-1&&d>seg[j]){d-=seg[j];j++}const f=seg[j]?Math.min(1,d/seg[j]):0,x=P0[j][0]+(P0[j+1][0]-P0[j][0])*f,z=P0[j][1]+(P0[j+1][1]-P0[j][1])*f;pts.push(new THREE.Vector3(x,Math.max(0,groundY(x,z))+.35,z))}}
  else for(let i=0;i<=n;i++){const f=i/n,x=l.a.x+(l.b.x-l.a.x)*f,z=l.a.z+(l.b.z-l.a.z)*f;pts.push(new THREE.Vector3(x,groundY(x,z)+H*(.55+.45*Math.sin(Math.PI*Math.min(1,f*8,(1-f)*8)/2)),z))}
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*2,(l.ic?.24:dc?.16:l.kv===400?.13:.1)*w,6,false),N=g.attributes.position.count,col=new Float32Array(N*3),aux=new Float32Array(N*2),cc=new THREE.Color(c);
  for(let i=0;i<N;i++){col.set([cc.r,cc.g,cc.b],i*3);aux[i*2]=l.len/1.4;aux[i*2+1]=l.flow<0?-1:1}g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aux',new THREE.BufferAttribute(aux,2));G.push(g)}
 if(!G.length)return;GLOW.t=GLOW.t||{value:0};
 // merge, keeping the attributes the glow needs
 const A={position:3,uv:2,color:3,aux:2},out={},idx=[];let nv=0;for(const k in A)out[k]=[];
 for(const g of G){for(const k in A)out[k].push(g.attributes[k].array);const ix=g.index.array;for(let i=0;i<ix.length;i++)idx.push(ix[i]+nv);nv+=g.attributes.position.count;g.dispose()}
 const MG=new THREE.BufferGeometry();for(const k in A){const L=out[k].reduce((a,b)=>a+b.length,0),arr=new Float32Array(L);let o=0;for(const a of out[k]){arr.set(a,o);o+=a.length}MG.setAttribute(k,new THREE.BufferAttribute(arr,A[k]))}
 MG.setIndex(nv>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));
 GLOW.m=new THREE.Mesh(MG,new THREE.ShaderMaterial({uniforms:{uT:GLOW.t},transparent:true,depthWrite:false,blending:pick.solid?THREE.NormalBlending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 color;attribute vec2 aux;varying vec3 vC;varying float vX;void main(){vC=color;vX=uv.x*aux.x*aux.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;varying vec3 vC;varying float vX;void main(){float s=fract(vX-uT*.9);float p=smoothstep(.55,1.,s);gl_FragColor=vec4(vC*(.7+1.2*p),.7+.3*p);}`}));
 GLOW.m.frustumCulled=false;GLOW.m.renderOrder=3;GLOW.m.material.depthTest=!VEIL.t;scene.add(GLOW.m)}
const GLOWS={ic:()=>{const f=l=>l.ic?TYPES.ic.c:null;f.extra=tIcLines();f.solid=1;return f},node:ids=>l=>ids.has(l.a.id)||ids.has(l.b.id)?'#ffd34d':null,kv:()=>l=>l.kv==='HVDC'?'#4fd6ff':l.kv===400?'#ffd34d':l.kv===275?'#ff9a3c':null,b6:()=>l=>SCOT.has(l.a.id)!==SCOT.has(l.b.id)?'#ffd34d':null};

/* ---------- the stops ----------
   cam: [x, z, distance, tilt from straight down, turn (0 = north up), height looked at]. Wide shots pull back on phones. */
const ISO=Math.PI/4,ISW=-Math.PI/4,ISOP=.95,PH=()=>innerWidth<=700;   // ISO looks from the south-east, ISW from the south-west
const UKV=()=>PH()?[-3,5,290,.32,0]:[-2,6,168,.42,0];        // the whole UK, north up
// the long view: from Land's End towards John o' Groats (south-south-west to north-north-east), so the fuel pins stand up
const ISSW=()=>{const[a,b]=P(-5.71,50.07),[c,d]=P(-3.07,58.64);return-Math.atan2(c-a,b-d)};
const UKI=()=>PH()?[0,5,325,.7,ISSW()]:[-1,6,182,.76,ISSW()];
const MAJOR=new Set(['London','Birmingham','Manchester','Glasgow','Edinburgh','Cardiff','Belfast']);
const tKey=K=>`<ul class="tkey tlines">${K.map(([c,t])=>`<li><i style="background:${c}"></i>${t}</li>`).join('')}</ul>`;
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
const TOUR_STEPS=[
 {ch:'',h:'Your power’s journey',cam:UKV,lbl:'cities',nofig:true,
  b:()=>`<p>Ever wondered where the electricity in your socket comes from? This short journey follows it, using live figures from Great Britain’s grid.</p><ul class="tlist"><li><b>Making power:</b> how much Britain is using now, and how wind, solar, nuclear, biomass, gas and hydro make it.</li><li><b>Moving power:</b> cables to other countries, the high-voltage network, and keeping supply and demand in balance.</li><li><b>Delivering power:</b> down to a street and inside a home.</li><li><b>Where your power comes from:</b> the honest answer, live.</li></ul><p>It takes about five minutes. Press <b>Next</b> to move on, or <b>Play</b> to let it run. You can move the map at any point.</p>`},
 {ch:'Making power',h:'Britain’s electricity, live',cam:UKI,beacons:['off','on','nuc','gas','sol','hyd','bio','oth','ic'],veil:.2,
  b:()=>`<p>${tWhenC()} Great Britain is using ${cnt(R.demand||0)} of electricity, about as much as <b>${kettles(R.demand||0)} kettles</b> boiling at once. One gigawatt (GW) is a billion watts, enough for about 330,000 kettles.</p>${vDonut()}<p>Each pin is a power station, wind farm or undersea cable working now, with its fuel’s icon and colour: the bigger the pin, the more power it’s making. The chart adds them up, and the mix shifts all day with the weather and demand.</p><p>Let’s follow that power from where it’s made, across the country, to your socket.</p>`},
 {ch:'Making power',h:'Wind out at sea',site:()=>tTop('off'),dist:16,only:['off','on'],
  b:s=>{const w=tB('off')+tB('on');return`<p>Out at sea the wind blows stronger and steadier than on land. These turbines at ${esc(s.name)} turn to face the wind and spin faster the more power they make.</p><p>${w<50?`${tWhenC()} the wind is almost still across Britain, and wind farms are making very little (${cnt(w)}).`:w<500?`${tWhenC()} calm weather keeps wind low: wind farms on land and at sea are making ${cnt(w)}, ${tPct(w)}% of the power.`:`${tWhenC()} wind farms on land and at sea are making ${cnt(w)}, <b>${tPct(w)}%</b> of all the electricity Great Britain is using, about as much as ${kettles(w)} kettles.`}</p><p>Because the wind changes hour by hour, the rest of the grid has to flex around it.</p>`}},
 {ch:'Making power',h:'Solar, day and night',site:()=>tPick('Wessex solar','sol'),dist:16,pol:.8,only:['sol'],
  b:()=>{const v=tB('sol');return`<p>Unlike wind turbines, solar panels have no moving parts: they turn daylight straight into electricity. In Britain they face south to catch the most sun, and make the most around midday in summer.</p><p>${v>=100?`${tWhenC()} solar farms are making about ${cnt(v)}, ${tPct(v)}% of the power (an estimate, as most solar isn’t metered centrally).`:tDay()?`${tWhenC()} cloud or low sun keeps solar farms near zero, at about ${cnt(v)} (estimated).`:`It’s dark ${tWhen()}, so solar farms make nothing until sunrise.`}</p><p>Rooftop panels make plenty more, but the grid can’t see them: a home using its own solar simply takes less from the street. You’ll see that later.</p>`}},
 {ch:'Making power',h:'Steady nuclear',site:()=>tTop('nuc'),dist:22,pol:.82,
  b:s=>`<p>While wind and solar rise and fall with the weather, nuclear is the grid’s steady drumbeat. ${tWhenC()} nuclear stations are making ${cnt(tB('nuc'))}, ${tPct(tB('nuc'))}% of the power; ${esc(s.name)} alone is making ${cnt(s.out||0)}.</p><p><b>How it works:</b> inside each reactor, splitting uranium atoms gives off heat. That boils water into steam, which spins a turbine that turns a generator.</p><p>It gives off almost no carbon and runs day and night, but it can’t quickly speed up or slow down.</p>`},
 {ch:'Making power',h:'Biomass: wood-pellet power',site:()=>tSite('Drax')||tTop('bio'),dist:18,pol:.8,
  b:s=>{const v=tB('bio'),d=tOf(s,'Drax');return`<p>See the brown slice in the mix? That’s biomass: mostly wood pellets, burnt in boilers that once burnt coal. Britain’s last coal power station closed in 2024.${d?' Drax, the biggest, now burns pellets in all four of its working units.':''}</p><p>${v<100?`${tWhenC()} biomass is making very little (${cnt(v)}).`:`${tWhenC()} biomass makes ${cnt(v)}, ${tPct(v)}% of the power${d?(s.out||0)>20?`, with Drax making ${cnt(s.out)}`:', with Drax switched off':''}.`} Like nuclear, it boils water to spin a turbine.</p><p>Burning wood releases carbon dioxide at the chimney. The industry counts regrowing trees against it, though scientists debate how quickly that balances out.${d?' Under a new contract from 2027, Drax is due to run mainly when power is most needed.':''}</p>`}},
 {ch:'Making power',h:'Gas fills the gaps',site:()=>tPick('Pembroke','gas'),dist:20,pol:.82,
  b:s=>{const v=tB('gas');return`<p>${v<500?`Gas usually fills the gaps on calm, dark evenings, but ${tWhen()} it’s barely needed, at ${cnt(v)} (${tPct(v)}% of the power).`:`On calm, dark evenings, gas steps in fast. ${tWhenC()} gas stations are making ${cnt(v)}, ${tPct(v)}% of the power; ${esc(s.name)}${tOf(s,'Pembroke')?', one of Europe’s largest,':''} is making ${cnt(s.out||0)}.`}</p><p><b>How it works:</b> gas burns in a turbine much like a jet engine, which spins a generator. The hot exhaust then boils water for a second, steam turbine, getting more power from the same gas.</p><p>Because it can start and change quickly, it backs up wind and solar, but burning it releases carbon dioxide.</p>`}},
 {ch:'Making power',h:'Storing power with water',site:()=>tSite('Dinorwig')||tTop('hyd'),dist:20,pol:.82,
  b:s=>{const o=s.out||0,n=tNPS(),b=tBat();return`<p>Hidden inside a mountain in Eryri (Snowdonia), ${esc(s.name)} is <b>pumped hydro</b>: a giant rechargeable store. When power is plentiful it pumps water up to a high lake; when demand jumps, the water rushes back down through turbines, reaching full power within seconds.</p><p>${o>50?`${tWhenC()} it’s making ${cnt(o)}.`:`${tWhenC()} it isn’t generating: it may be resting, or pumping water back up.`}</p><p>${n!=null?`Britain’s other hydro stations, mostly in Scotland, are making ${cnt(n)}. `:''}${b?`Giant batteries cover shorter bursts: ${tWhen()} they’re ${b}.`:''}</p>`}},
 {ch:'Moving power',h:'Links across the sea',cam:()=>PH()?[2,4,330,.3,0]:[3,4,190,.4,0],lbl:'ic',hl:()=>HL.dim(),glow:()=>GLOWS.ic(),gw:1.6,veil:.3,
  b:()=>{const ic=R.ic||0,C=tCountries(),nb=C.filter(([c])=>!/Ireland/.test(c)).length,nm=c=>c==='Northern Ireland'?'Northern Ireland (UK)':c;return`<p>Great Britain doesn’t stand alone. Undersea cables called <b>interconnectors</b> link its grid with ${nb} neighbours across the North Sea and Channel, with Ireland, and with Northern Ireland, which is part of the UK but shares the all-island Irish grid.</p><p>${Math.abs(ic)<50?`${tWhenC()} imports and exports roughly balance.`:ic>0?`${tWhenC()} Great Britain is importing ${cnt(ic)} overall.`:`${tWhenC()} Great Britain is exporting ${cnt(ic)} overall, sending spare power abroad.`}</p>
  <ul class="tcty">${C.map(([c,v])=>`<li><b>${esc(nm(c))}</b><span>${Math.abs(v)<20?'idle':v>0?`sending ${tGW(v)} to GB`:`taking ${tGW(v)} from GB`}</span></li>`).join('')}</ul><p>The mauve cables, the same colour as imports in the mix, show the links. Power flows towards whichever side needs it most, usually where it’s dearer.</p>`}},
 {ch:'Moving power',h:'From station to grid',site:()=>tSite('Drax')||tTop('gas'),dist:18,pol:.8,hl:s=>HL.node(new Set([s.n])),glow:s=>GLOWS.node(new Set([s.n])),
  then:{at:6,prompt:1,cam:UKV,ring:0,hl:()=>HL.kv(),glow:()=>GLOWS.kv(),gw:3,veil:.5},
  b:s=>!TOUR.s2done?`<p>Electricity leaves a station’s generators at about 20,000 volts (voltage is like electrical pressure). Beside ${esc(s.name)}, transformers raise it to 400,000 volts, or 400 kilovolts (kV), for the lines lit up here. At a higher voltage the same power needs less current, so far less is lost as heat on long journeys.</p><p>So where do those lines go?</p><p><button type="button" class="tvx t2go">Pull back to see the network ▸</button></p>`:`<p>This is Britain’s <b>transmission network</b>, the motorways of power, linking big stations to towns and cities. The map is dimmed so the lines stand out, and the moving glow shows which way power flows.</p>${tKey([['#ffd34d','400 kV lines on big steel pylons'],['#ff9a3c','275 kV lines'],['#4fd6ff','Undersea high-voltage cables down both coasts']])}<p>National Grid owns the lines in England and Wales; SP Energy Networks and SSEN Transmission own them in Scotland. NESO, the National Energy System Operator, runs the whole system.</p>`},
 {ch:'Moving power',h:'Fifty times a second',cam:UKV,freq:true,hl:()=>HL.kv(),glow:()=>GLOWS.kv(),gw:2,veil:.35,lbl:'none',
  b:()=>{const f=TOUR.freq,old=f&&Date.now()-Date.parse(f.at)>10*60e3,ok=f&&f.v>=49.8&&f.v<=50.2;return`<p>Electricity can’t easily be stored in the wires, so supply has to match demand every second. The sign is the grid’s <b>frequency</b>, measured in hertz (Hz): the current swings back and forth 50 times a second, and every big generator turns in step with it.</p>${vWave()}${vFreq()}<p class="tfqmsg" id="fqMsg" aria-live="polite">${!f?'The live reading isn’t available just now; it normally stays between 49.8 and 50.2 Hz.':`${old?`The latest reading, at ${ukTime(f.at)}, was`:'Right now it’s'} ${f.v.toFixed(2)} Hz, ${ok?'inside':'briefly outside'} the normal range of 49.8 to 50.2 Hz${ok?'':', while NESO brings supply and demand back into line'}.`} If demand outruns supply it dips; if supply outruns demand it rises. NESO’s control room keeps it close to 50 by asking stations and batteries to change their output.</p><p><button type="button" class="tvx fqgo">Try it: switch on half a million kettles ▸</button></p>`}},
 {ch:'Moving power',h:'Wind heading south',cam:()=>{const[x,z]=P(-4.1,56.8);return PH()?[x+1,z+5,175,.68,ISSW()]:[x+3,z+1.5,118,.74,ISSW()]},hl:()=>HL.b6(),glow:()=>GLOWS.b6(),gw:2.2,beacons:['off','on'],bw:1.15,veil:.45,only:['off','on'],lbl:'none',
  b:()=>{const w=tScotWind(),f=R.b6||0;return`<p>Scotland has huge wind resources and far fewer people than England. The blue pins are its wind farms: ${tWhen()} ${w<500?`it’s calm, so they’re making about ${cnt(w)}`:`they’re making about ${cnt(w)}`}.</p>${tKey([[tWindCol,'Wind farms (bigger pin = making more)'],['#ffd34d','Lines carrying power across the border']])}<p>${Math.abs(f)<50?`${tWhenC()} flows across the border are roughly balanced`:f>0?`${tWhenC()} Scotland is sending about ${cnt(f)} south on the lit lines`:`${tWhenC()} the flow has reversed, with about ${cnt(f)} heading north`} (estimated from a simple model, not measured).</p><p>When these lines are full on windy days, some wind farms have to switch off, which makes carrying power south one of the grid’s biggest challenges.</p>`}},
 {ch:'Delivering power',h:'Down to your street',cam:()=>[HOME.x-.36,HOME.z-.14,PH()?3.9:3.1,ISOP,ISW,HOME.y+.05],street:true,ring:[-.36,-.14,.48],lbl:'none',
  b:()=>`<p>Here’s an example street. Near towns and cities, substations step the voltage back down, from 400 or 275 kV to 132 kV, then to 33 kV on wooden poles like those behind these houses.</p>${vLadder([3,4,5,6],[0,1,2])}<p>The substation at one end makes 11 kV (11,000 volts). A cable under the pavement, glowing with moving dots, runs to the green box you’ve probably seen on real streets, which makes the 230 volts at your sockets.</p>`},
 {ch:'Delivering power',h:'Inside your home',cam:()=>[HOME.x+.44,HOME.z-.09,PH()?2.9:2.3,ISOP,ISO,HOME.y+.05],street:true,ring:[.44,-.09,.4],lbl:'none',
  b:()=>`<p>A typical home uses about <b>2,500 kWh</b> a year (a kilowatt-hour, kWh, is 1,000 watts for an hour): on average about 300 watts. A kettle uses ten times that while it boils, which is why demand jumps when millions put the kettle on at once.</p><p>Two houses have rooftop solar. ${tDay()?'See the dots from their roofs: they use that power first, so the grid sees less demand.':'In daylight they use that power first, so the grid sees less demand.'}</p><p>The end house has an <b>electric car</b> and a <b>heat pump</b>. As homes swap petrol cars and gas boilers for these, they’ll use much more electricity. Charging and heating when power is plentiful, such as overnight or on windy days, helps the grid and can cut bills.</p>`},
 {ch:'Where your power comes from',h:'Mixed like water',cam:()=>[HOME.x,HOME.z,12,ISOP,ISO,HOME.y],then:{at:2.6,cam:()=>PH()?[HOME.x-1,HOME.z-6,170,.7,ISO]:[HOME.x-1,HOME.z-6,105,.8,ISO]},streams:true,lbl:'none',
  b:()=>`<p>Watch every running source across Great Britain pour into this street, each in its own colour, sized by what it’s making ${tWhen()}.</p><p>Electricity doesn’t arrive with a label. Once it’s on the grid it mixes like water in a pool, so the honest answer to “where does my power come from?” is the live mix. Of every 10 kettles boiled ${tWhen()}:</p>${vKettles()}${tB('sol')<50&&!tDay()?'<p class="mute">Solar is zero after dark.</p>':''}`},
 {ch:'Where your power comes from',h:'Over to you',cam:()=>PH()?[-1,-6,190,.62,0]:[-1,-6,117,.62,0],last:true,
  b:()=>{const c=tCI();return`<p>That’s your power’s journey, from turbine, reactor or undersea cable to your kettle.${c?` ${tWhenC()} each kWh of Britain’s electricity comes with about <b>${c.v} grams of carbon dioxide</b> (CO₂), which counts as <b>${CI_IDX[c.idx]||'typical'}</b>${c.est?' (our estimate from the live mix, as the Carbon Intensity service has no figure right now)':''}. The lower the number, the cleaner the power, and the better the time to charge a car or run the washing machine.`:''}</p><p>The map is back to its normal live view. Things to try:</p><ul><li>Click any station, line or town for live details.</li><li>Press <b>24h</b> to replay the last day and watch solar rise and fall.</li><li>Open <b>Scenarios</b> in the top card and try a what-if, such as <b>Windy winter night</b>.</li><li>Press <b>Imports</b> to see every undersea cable.</li></ul><p>Press <b>Menu</b> at the top to return to the main menu, where you can start the journey again.</p>`}}];

/* ---------- camera: smooth arcs that end north up (or at the isometric angle), never carrying a turn over ---------- */
function tourFly(c){const[x,z,d,p,az=0,y=0]=c;if(TOUR.maxD==null)TOUR.maxD=controls.maxDistance;controls.maxDistance=Math.max(TOUR.maxD,d*1.05);FOGX=Math.max(0,d-140);if(typeof LITE!=='undefined'&&LITE.on){liteFly(x,z,Math.max(d,40));return}// the 2D map has no 3D street to zoom into
 const tt=new THREE.Vector3(x,y,z),tp=new THREE.Vector3(x+d*Math.sin(p)*Math.sin(az),y+d*Math.cos(p),z+d*Math.sin(p)*Math.cos(az));
 const a=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),b=new THREE.Spherical().setFromVector3(tp.clone().sub(tt));
 tween={t:0,ft:controls.target.clone(),fp:camera.position.clone(),tt,tp,sph:1,a,b,dur:RM()?.01:2.2}}

/* ---------- presentation look: clear daytime sky, a few labels, chosen layers; the visitor's settings come back after ---------- */
const TPM={saved:null};
function tourPres(on){
 if(on&&!TPM.saved){TPM.saved={tod:state.tod,wx:state.wx,tilt:state.tilt,f:{...state.f},lf:{...state.lf}};state.tilt=false;state.tod='day';setMood();state.wx='off';setWeather();syncUI()}
 else if(!on&&TPM.saved){const s=TPM.saved;TPM.saved=null;LBLF=null;state.tilt=s.tilt;state.tod=s.tod;setMood();state.wx=s.wx;setWeather();Object.assign(state.f,s.f);Object.assign(state.lf,s.lf);applyFilters();syncUI()}}
function tourLayers(st,site){const base=TPM.saved?TPM.saved.f:state.f,want={};for(const k in TYPES)want[k]=st.only?(st.only.includes(k)?1:0):k==='coal'?0:base[k];if(site)want[site.t]=1;
 let ch=false;for(const k in want)if(!!state.f[k]!==!!want[k]){state.f[k]=want[k];ch=true}if(ch){applyFilters();syncUI()}}
function tourLabels(st,site){if(st.last){LBLF=null;return}
 LBLF=(L,z)=>{if(st.lbl==='none')return 0;if(site&&L.cls==='site'&&L.text===site.name)return 2;if(st.street&&L.cls==='street')return 2;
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
// a simplified picture, not a live event: frequency dips, batteries answer within a second, pumped hydro within seconds
function fqStart(){if(TOUR.sim&&performance.now()-TOUR.sim.t0<11e3)return;TOUR.sim={t0:performance.now(),ph:-1};const b=$('tourBody').querySelector('.fqgo');if(b)b.disabled=true}
function fqSim(){const S=TOUR.sim;if(!S)return null;const t=(performance.now()-S.t0)/1e3;if(t>12){TOUR.sim=null;const b=$('tourBody').querySelector('.fqgo');if(b)b.disabled=false;tourBeacons(null);return null}
 const f=t<1.2?50-.17*(t/1.2):50-.17*Math.exp(-(t-1.2)/2.4),ph=t<1.2?0:t<3.5?1:t<8?2:3;
 if(ph!==S.ph){S.ph=ph;const m=$('fqMsg');if(ph===1)tourBeacons(['bat'],1.1,true);if(ph===2)tourBeacons(['bat','hyd'],1.1,true);
  if(m)m.textContent=['Half a million kettles switch on: about 1.5 GW more demand in a moment. Supply can’t keep up, so the frequency starts to fall.','Within a second, big batteries (indigo pins) push power into the grid, and the spinning generators slow a touch, giving up a little of their energy.','Within seconds, pumped hydro (blue drops) such as Dinorwig opens up, and gas stations raise their output.','Back to 50 Hz. This was a simplified example; the real grid handles events like this every day.'][ph]}
 return f}
function fqDraw(v){const n=document.getElementById('fqNeedle'),bm=document.getElementById('fqBeam'),t=document.getElementById('fqVal');if(!n)return;const a=clamp((v-50)/.5,-1,1)*80;
 n.setAttribute('transform',`rotate(${a.toFixed(1)} 60 62)`);if(bm)bm.setAttribute('transform',`rotate(${(clamp((v-50)/.2,-1,1)*14).toFixed(1)} 60 26)`);if(t)t.textContent=v.toFixed(2)}

/* ---------- a dark veil over the map, so lit lines and pins stand out on wide views ---------- */
const VEIL={m:null,a:0,t:0};
function tourVeil(a){VEIL.t=a||0;if(!VEIL.m&&a){let y=0;for(let x=-45;x<=45;x+=1.5)for(let z=-70;z<=62;z+=1.5)y=Math.max(y,groundY(x,z));
  VEIL.m=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x07131c,transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false}));
  VEIL.m.position.y=y+.6;VEIL.m.renderOrder=2;VEIL.m.frustumCulled=false;VEIL.m.visible=false;scene.add(VEIL.m)}
 if(GLOW.m)GLOW.m.material.depthTest=!VEIL.t}
// the second camera move of a stop, after a pause or when the visitor asks for it
function tourStage2(){const s2=TOUR.stage2;if(!s2||TOUR.s2done)return;TOUR.s2done=true;if(s2.veil!=null)tourVeil(s2.veil);tourFly(s2.cam());
 if(s2.ring===0)tourRing(0,0,0,0,'#fff');if(s2.hl)LHL.f=s2.hl();if(s2.glow)tourGlow(s2.glow(),s2.gw||1);
 if(s2.prompt){tourText(true,true);TOUR.el=0;TOUR.dur=clamp($('tourBody').textContent.split(/\s+/).length/3.2+4,9,24);if($('tourBody').contains(document.activeElement)||document.activeElement===document.body)$('tourNext').focus({preventScroll:true})}}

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
function tourTick(){const now=performance.now(),rt=Math.min(.5,(now-(TOUR.last||now))/1e3),dt=Math.min(.1,rt);TOUR.last=now;if(TOUR.i<0)return;tourView(true);const st=TOUR_STEPS[TOUR.i],t=now/1e3,rm=RM();
 // the pulse on the marker, and lit lines breathing
 if(TOUR.ring&&TOUR.ringS>0){TOUR.ring.forEach((m,k)=>{const f=rm?.4:((t*.7+k*.5)%1);m.scale.setScalar(TOUR.ringS*(1+f*.45));m.material.opacity=.9*(1-f)})}
 if(GLOW.t)GLOW.t.value=rm?0:t;
 if(LHL.f){const b=rm?1:.75+.25*Math.sin(t*3);_hl.setRGB(1*b,.84*b,.3*b);_hl2.setRGB(.95*b,.6*b,.28*b)}
 // streams of light into the street
 const S=TOUR.streams;if(S&&S.m.visible){const cd=camera.position.distanceTo(controls.target),r=clamp(cd*.0026,.015,.32);
  for(let k=0;k<S.n;k++){const p=S.P[k],f=rm?(p.ph):((t*.16+p.ph)%1),e=f;
   _trp.set(p.x+(HOME.x-p.x)*e,p.y+(HOME.y-p.y)*e+Math.sin(Math.PI*e)*p.h,p.z+(HOME.z-p.z)*e+Math.sin(Math.PI*e)*p.j*p.d*.15);
   _trs.setScalar(r*(.55+.45*Math.sin(Math.PI*e)));S.m.setMatrixAt(k,_trm.compose(_trp,_trq,_trs))}S.m.instanceMatrix.needsUpdate=true}
 // second camera move within a stop
 TOUR.el+=rt;{const s2=TOUR.stage2;if(s2&&!TOUR.s2done&&TOUR.el>s2.at&&(s2.prompt?TOUR.play:!TOUR.user))tourStage2()}
 beaTick();if(HALO.m&&HALO.m.visible){const cd=camera.position.distanceTo(controls.target),sz=Math.max(.9,cd*.075)*(rm?1:1+.08*Math.sin(t*2.4));HALO.m.scale.set(sz,sz,1)}
 {const fv=st.freq?fqSim():null;if(fv!=null)fqDraw(fv)}
 if(VEIL.m){VEIL.a+=(VEIL.t-VEIL.a)*Math.min(1,rm?1:dt*3);VEIL.m.material.opacity=VEIL.a;VEIL.m.visible=VEIL.a>.004}
 // live frequency every 15 seconds on that stop
 if(st.freq&&now-TOUR.fqAt>15e3){TOUR.fqAt=now;tourFreq()}
 // auto-play
 if(TOUR.play){const p=clamp(TOUR.el/TOUR.dur,0,1);$('tourProg').firstChild.style.width=(p*100).toFixed(1)+'%';if(p>=1){if(TOUR.i<TOUR_STEPS.length-1)tourGo(TOUR.i+1);else tourPlay(false)}}}
async function tourFreq(){try{const iso=d=>new Date(d).toISOString().slice(0,19)+'Z',r=await fetch(`${API}/datasets/FREQ?measurementDateTimeFrom=${iso(Date.now()-3*60e3)}&measurementDateTimeTo=${iso(Date.now())}&format=json`);if(!r.ok)throw 0;
  const d=(await r.json()).data||[],x=d.sort((a,b)=>Date.parse(b.measurementTime)-Date.parse(a.measurementTime))[0];if(x)TOUR.freq={v:+x.frequency,at:x.measurementTime}}catch(e){}
 const st=TOUR_STEPS[TOUR.i];if(st&&st.freq&&!TOUR.sim)tourText(true)}

/* ---------- running the tour ---------- */
function tourOpen(){return !$('tour').hidden}
function tourStart(i=0){if(typeof mixOpen==='function'&&!$('mixMore').hidden)mixOpen(false);for(const p of PANELS)if(!$(p).hidden)toggle(p,false);if(typeof select==='function')select(null);
 if(TOUR.min==null)TOUR.min=controls.minDistance;$('tour').hidden=false;document.body.classList.add('touring');tourPres(true);tourPlay(false,true);tourGo(i);$('tourNext').focus({preventScroll:true})}
/* keep each step's subject in the part of the screen the card doesn't cover: the camera's view is shifted
   (left of the card on wide screens; between the top bar and the card on phones), eased so it never jumps */
const TVO={x:0,y:0,on:false};
function tourView(on){const w=innerWidth,h=innerHeight;let tx=0,ty=0;
 if(on){const c=$('tour').getBoundingClientRect();if(c.height){if(w>700)tx=(w-c.left)/2;else{const top=$('hud').getBoundingClientRect().bottom;ty=h/2-(top+c.top)/2}}}
 const k=RM()||!TVO.on?1:.12;TVO.x+=(tx-TVO.x)*k;TVO.y+=(ty-TVO.y)*k;
 if(Math.abs(TVO.x)<.5&&Math.abs(TVO.y)<.5&&!on){if(TVO.on){camera.clearViewOffset();TVO.on=false;TVO.x=TVO.y=0}return}
 camera.setViewOffset(w,h,TVO.x,TVO.y,w,h);TVO.on=true}
function tourEnd(){const wasLast=TOUR.i===TOUR_STEPS.length-1;$('tour').hidden=true;TVO.x=TVO.y=0;tourView(false);document.body.classList.remove('touring');TOUR.i=-1;tourPlay(false,true);LHL.f=null;tourGlow(null);tourStreams(false);tourBeacons(null);tourVeil(0);VEIL.a=0;if(VEIL.m)VEIL.m.visible=false;LBLF=null;if(wasLast)tourLive();else tourPres(false);if(TOUR.ring)TOUR.ring.forEach(m=>m.visible=false);
 if(TOUR.maxD!=null){controls.maxDistance=TOUR.maxD;TOUR.maxD=null}FOGX=0;
 if(TOUR.min!=null){controls.minDistance=Math.max(controls.minDistance,TOUR.min);TOUR.min=null}
 const b=$('tourBtn');(b&&b.offsetParent?b:$('c')).focus({preventScroll:true})}
function tourPlay(on,quiet){TOUR.play=!!on;const b=$('tourPlay');b.setAttribute('aria-pressed',TOUR.play);b.innerHTML=TOUR.play?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4h3v12H6zM11 4h3v12h-3z"/></svg><span>Pause</span>':'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z"/></svg><span>Play</span>';
 $('tourProg').hidden=!TOUR.play;if(TOUR.play&&!quiet){TOUR.user=false;TOUR.el=Math.min(TOUR.el,TOUR.dur*.6)}}
function tourGo(i){const S=TOUR_STEPS;i=clamp(i,0,S.length-1);TOUR.i=i;const st=S[i];let site=null,cam;TOUR.user=false;TOUR.el=0;TOUR.html='';
 if(st.last)tourLive();else tourPres(true);
 if(st.site){site=st.site();if(site){const[cx,cz]=tCentre(site);cam=[cx,cz,(st.dist||14)*(PH()?1.3:1),st.pol||.85,0,Math.max(0,groundY(cx,cz))]}}
 if(!st.last)tourLayers(st,site);tourLabels(st,site);
 if(!cam&&st.cam)cam=st.cam();
 if(st.street||st.streams){controls.minDistance=1.2}else if(TOUR.min!=null)controls.minDistance=TOUR.min;
 TOUR.stage2=st.then||null;TOUR.s2done=false;TOUR.sim=null;tourVeil(st.veil||0);
 if(cam)tourFly(cam);tourBeacons(st.beacons||null,st.bw||1);
 // marker: the station's plot, or the street
 if(site){const[cx,cz]=tCentre(site);tourRing(cx,groundY(cx,cz)+.12,cz,clamp(Math.sqrt(site.mw)/22,.9,2.6),TYPES[site.t].c)}
 else if(st.street){const[dx,dz,r]=st.ring||[.15,-.05,.95];tourRing(HOME.x+dx,HOME.y+.01,HOME.z+dz,r,'#ffd24a')}else tourRing(0,0,0,0,'#fff');
 LHL.f=st.hl?st.hl(site):null;tourGlow(st.glow?st.glow(site):null,st.gw||1);tourStreams(!!st.streams);if(st.freq){TOUR.fqAt=0}
 const ch=S.map(s=>s.ch).filter((c,k,a)=>c&&a.indexOf(c)===k);
 $('tourN').textContent=st.ch?`${st.ch} · ${i+1} of ${S.length}`:`${i+1} of ${S.length}`;$('tourH').textContent=st.h;tourText(false,true);
 $('tourBack').disabled=i===0;$('tourNext').textContent=i===S.length-1?'Finish':'Next';
 $('tourDots').innerHTML=S.map((s,k)=>`<i class="${k===i?'on':k<i?'done':''}${k&&s.ch!==S[k-1].ch?' gap':''}"></i>`).join('');
 const words=$('tourBody').textContent.split(/\s+/).length;TOUR.dur=clamp(words/3.2+4,9,24)+(st.then?st.then.at:0);$('tourProg').firstChild.style.width='0%'}
function tourText(force,anim){if(TOUR.i<0||(TOUR.sim&&!force))return;const st=TOUR_STEPS[TOUR.i],s=st.site?st.site():null;let h;try{h=st.b(s||{name:'',out:0})}catch(e){h='<p>Figures are still loading.</p>'}
 if(typeof LITE!=='undefined'&&LITE.on&&(st.beacons||st.streams||st.street))h='<p class="mute">The simple 2D map doesn’t draw the fuel pins, streams of light or example street described here; turn off “2D map (lite)” in Menu → Settings to see them.</p>'+h;
 if(!(R.demand>0)&&!st.last&&!st.nofig)h='<p class="mute">Live figures are temporarily unavailable, so some numbers may read zero. Try again shortly, or press 24h to replay the last day.</p>'+h;
 if(h===TOUR.html&&!force)return;TOUR.html=h;$('tourBody').innerHTML=h;
 if(anim&&!RM())$('tourBody').querySelectorAll('.cnt').forEach(el=>{const v=+el.dataset.v,t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/900),e=1-(1-k)**3;el.textContent=(v*e).toFixed(1);if(k<1&&el.isConnected)requestAnimationFrame(f)};el.textContent='0.0';requestAnimationFrame(f)})}
function tourUI(){$('tourBack').onclick=()=>tourGo(TOUR.i-1);$('tourNext').onclick=()=>TOUR.i>=TOUR_STEPS.length-1?tourEnd():tourGo(TOUR.i+1);$('tourX').onclick=tourEnd;
 $('tourPlay').onclick=()=>tourPlay(!TOUR.play);$('tourBody').addEventListener('click',e=>{if(e.target.closest('.t2go'))tourStage2();if(e.target.closest('.fqgo'))fqStart()});$('tourBtn').onclick=()=>tourStart(0);tourPlay(false,true);
 // taking over the map pauses the drift and auto-play until the next stop
 const take=()=>{if(TOUR.i<0)return;TOUR.user=true;if(TOUR.play)tourPlay(false)};$('c').addEventListener('pointerdown',take);$('c').addEventListener('wheel',take,{passive:true});
 $('tour').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();tourEnd()}else if(e.key==='ArrowRight'&&!/INPUT|SELECT/.test(e.target.tagName)){tourGo(TOUR.i+1)}else if(e.key==='ArrowLeft'){tourGo(TOUR.i-1)}});
 addEventListener('keydown',e=>{if(!tourOpen()||$('tour').contains(e.target)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight'&&e.shiftKey)tourGo(TOUR.i+1);else if(e.key==='ArrowLeft'&&e.shiftKey)tourGo(TOUR.i-1)})}
