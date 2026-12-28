/* ---------- carbon intensity by region (NESO Carbon Intensity API, half-hourly) ---------- */
const CI_API='https://api.carbonintensity.org.uk',CI_IDX=['very low','low','moderate','high','very high'];
const CI_REG=[null,'North Scotland','South Scotland','North West England','North East England','Yorkshire','North Wales & Merseyside','South Wales','West Midlands','East Midlands','East England','South West England','South England','London','South East England'];
// approximate region shapes: each grid point takes the region of its nearest seed (0 = outside GB: Northern Ireland, Ireland, Isle of Man, the Continent)
const CI_SEEDS=[[1,-4.5,57.6],[1,-3.2,57.2],[1,-5.4,56.7],[1,-2.4,57.2],[1,-3.3,58.5],[1,-6.4,57.5],[1,-1.3,60.3],[1,-3,59.1],[1,-3.6,56.65],[1,-7,58],[1,-6.2,56.5],[1,-2.9,56.6],
 [2,-4.2,55.8],[2,-3.2,55.9],[2,-3.5,55.3],[2,-4.9,55.05],[2,-2.5,55.6],[2,-3.2,56.2],[2,-4.0,56.1],
 [3,-2.75,54.6],[3,-2.65,53.95],[3,-2.25,53.5],[3,-3.3,54.5],
 [4,-1.65,55.1],[4,-1.35,54.6],[4,-2.0,55.4],[4,-1.9,54.8],
 [5,-1.5,53.8],[5,-0.6,54.2],[5,-0.4,53.75],[5,-1.3,53.4],[5,-2.0,54.15],
 [6,-3.8,53.0],[6,-2.95,53.4],[6,-3.6,52.6],[6,-2.65,53.15],[6,-4.4,53.25],
 [7,-3.4,51.65],[7,-4.3,51.8],[7,-3.3,52.15],[7,-4.9,51.85],
 [8,-1.9,52.5],[8,-2.6,52.3],[8,-2.4,52.8],[8,-2.2,51.85],[8,-1.6,52.25],
 [9,-1.2,52.95],[9,-0.55,53.15],[9,-1.1,52.45],[9,-0.85,52.1],[9,-1.6,53.1],
 [10,1.0,52.6],[10,0.5,52.2],[10,0.6,51.85],[10,-0.3,52.0],[10,-0.15,52.6],[10,0.25,51.72],[10,-0.4,51.8],
 [11,-4.6,50.45],[11,-3.6,50.75],[11,-2.8,51.25],[11,-3.9,51.05],
 [12,-1.3,51.0],[12,-1.3,51.6],[12,-2.1,50.8],[12,-0.75,51.4],[12,-1.9,51.35],
 [13,-.12,51.5],
 [14,0.6,51.2],[14,0.0,50.95],[14,-0.35,51.15],[14,1.05,51.3],[14,0.35,51.4],
 [0,-6.6,54.6],[0,-7.5,53.5],[0,-6.4,52.6],[0,-8.5,52.2],[0,-8.2,54.8],[0,-5.9,54.7],[0,-4.5,54.25],[0,2.2,49.6],[0,4.5,51.5],[0,1.8,50.6],[0,3.2,51.1]];
let CI=SNAP.ci||null,ciSrc=CI?'embedded':null,CIG=null,ciTex=null;const ciU={m:{value:null},a:{value:0}};
function ciBuild(nat,reg){reg=reg.filter(d=>d.regions&&d.regions.length>=14);if(!reg.length)throw new Error('no regions');
 const t=reg.map(d=>Date.parse(d.from)),nm=new Map(nat.map(d=>[Date.parse(d.from),d.intensity])),R=d=>[...d.regions].sort((a,b)=>a.regionid-b.regionid).slice(0,14);
 return{t,fuels:R(reg[0])[0].generationmix.map(m=>m.fuel),
  nat:t.map(x=>{const i=nm.get(x);return i?(i.actual??i.forecast):null}),ni:t.map(x=>CI_IDX.indexOf((nm.get(x)||{}).index)),
  r:reg.map(d=>R(d).map(r=>r.intensity.forecast)),ri:reg.map(d=>R(d).map(r=>CI_IDX.indexOf(r.intensity.index))),
  m:reg.map(d=>R(d).map(r=>r.generationmix.map(m=>Math.round(m.perc*10)/10)))}}
async function ciFetch(){const j=r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()},now=new Date().toISOString().slice(0,16)+'Z';
 const[n,r]=await Promise.all([fetch(`${CI_API}/intensity/${now}/pt24h`).then(j),fetch(`${CI_API}/regional/intensity/${now}/pt24h`).then(j)]);
 CI=ciBuild(n.data||[],r.data||[]);ciSrc='direct';ciRefresh()}
// the half-hour slot for the time on screen (now, or the replayed moment)
function ciSlot(){if(!CI||!CI.t.length)return-1;// a saved snapshot (no live fetch) shows carbon at the same time as its electricity figures
 const T=VIEW?Date.parse(VIEW.at):ciSrc==='embedded'&&typeof liveSrc!=='undefined'&&liveSrc!=='direct'&&LIVE&&LIVE.at?Date.parse(LIVE.at):Date.now();let k=CI.t.length-1;while(k>0&&CI.t[k]>T)k--;
 // the API sometimes runs an hour or two behind: for now, show its latest half-hour (up to 6 hours old, labelled with its time); a replayed moment must match within the hour
 const age=T-CI.t[k];ciSlot.age=age;return CI.t[k]>T+18e5||age>(VIEW?36e5:216e5)?-1:k}
const ciAgo=ms=>{const m=Math.round(ms/6e4/5)*5;return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
// '' when current, else the time of the half-hour shown
function ciAsOf(){const k=ciSlot();return k>=0&&!VIEW&&ciSlot.age>27e5?ukTime(new Date(CI.t[k]).toISOString()):''}
function ciNote(){const el=$('ciAge');if(!el)return;const k=ciSlot(),a=ciAsOf();
 el.textContent=state.scen!=='live'?'Carbon intensity is shown in Live now only.':k<0?(CI?'No carbon data for this time. ':'Regional carbon data isn’t available right now. ')+(ciEst()?`Our estimate for the whole of Great Britain is about ${ciEst().v} g CO₂/kWh. `:'')+'Regions will appear when the Carbon Intensity service responds.':a?`Latest available: ${a} UK time (${ciAgo(ciSlot.age)} ago). The Carbon Intensity API is running behind.`:'';el.hidden=!el.textContent}
const ciNat=()=>{const k=ciSlot();if(k<0)return null;let v=CI.nat[k],i=k;while(v==null&&i>0)v=CI.nat[--i];return v==null?null:{v,idx:CI.ni[i]}};
// when the service has no figure for the time on screen: an estimate from Elexon's mix and the service's own published factors (g CO2/kWh, /intensity/factors).
// It publishes no factor for the Norway, Belgium and Denmark links, so those are left out of the sum. Checked against 658 half-hours it published on 14 days
// from August to December 2026: typically within 15 g (9 in 10 within 27 g), and the same rating 82% of the time.
const CI_FAC={CCGT:394,OCGT:651,COAL:937,OIL:935,BIOMASS:120,OTHER:300,NUCLEAR:0,WIND:0,NPSHYD:0,PS:0,INTFR:53,INTIFA2:53,INTELEC:53,INTNED:474,INTIRL:458,INTEW:458,INTGRNL:458};
const CI_BAND=[25,90,170,230];   // the service's rating limits, read from its 2026 records
function ciEst(){const L=VIEW||LIVE;if(!L||!L.fuel)return null;let n=0,d=Math.max(0,solarEst(L));for(const k in CI_FAC){const v=Math.max(0,+L.fuel[k]||0);n+=v*CI_FAC[k];d+=v}
 if(d<5000)return null;const g=n/d;let i=0;while(i<4&&g>=CI_BAND[i])i++;return{v:Math.round(g/10)*10,idx:i,est:true}}
// the figure to show: the service's own when it has one, else the estimate
const ciNow=()=>ciNat()||ciEst();
const CI_SAY=['a good time to run the washing machine or charge a car','a good time to run the washing machine or charge a car','about typical for Britain, so no rush to use or avoid power','dirtier than usual, so wait if you can','much dirtier than usual, so wait if you can'];
// advice only when the figures really are current; older or replayed ones just get their rating
const ciFresh=n=>!VIEW&&!(n.est?Date.now()-Date.parse(LIVE.at)>36e5:ciAsOf()||ciSrc!=='direct')&&!!CI_SAY[n.idx];
// our estimate is typically within 15 g, so within 20 g of where the advice changes (90 and 170) it's softened
const ciClose=n=>!n.est?0:Math.abs(n.v-90)<=20?90:Math.abs(n.v-170)<=20?170:0;
const ciAdvice=n=>!ciFresh(n)?'':ciClose(n)===90?'It’s fairly clean now, so fine to run the washing machine.':ciClose(n)===170?'It’s about average to a bit dirty, so little to gain by waiting.':`Now is ${CI_SAY[n.idx]}.`;
// the short answer under the top card's sentence
function washLine(){const el=$('wash'),n=state.scen==='live'&&ciNow(),ok=n&&ciFresh(n),c=ok&&ciClose(n);el.hidden=!ok;
 if(ok)el.textContent=`Washing machine: ${c===90?'fine to run now':c===170?'little to gain by waiting':n.idx<2?'a good time now':n.idx===2?'no need to wait':'wait if you can'}${n.est?' (estimate)':''}`}
const CI_DOWN='The Carbon Intensity service has no figure for this time';
const CI_STOPS=[[0,0x1f9e8f],[90,0x7fc35a],[170,0xf2c14e],[250,0xee7b3a],[340,0xc8423a]];
// colour-blind-friendly option: blue to brown with steady steps in lightness, so neighbouring levels stay distinct with red-, green- or blue-weak sight
const CB_PAL={std:{ci:[0x1f9e8f,0x7fc35a,0xf2c14e,0xee7b3a,0xc8423a],ln:[0x5ad8ff,0xfff27a,0xff4a3d]},cb:{ci:[0x1d5fa8,0x5aa3d8,0xe8dc9a,0xe08b2c,0x8f3a14],ln:[0x3f8fd6,0xf2e06a,0xb5470f]}};
// the sources' colours. The second set was picked by a search for the greatest difference between every pair, as seen with red-, green- and blue-weak sight,
// while each still shows up on dark land and on the cream panels (colours.js checks both)
const SRC_PAL={std:Object.fromEntries(Object.keys(TYPES).map(k=>[k,TYPES[k].c])),cb:{off:'#48b4fa',on:'#a6d9ea',nuc:'#6e3fb7',gas:'#f18941',bio:'#746814',hyd:'#116e86',sol:'#f0ce35',ic:'#f54acb'}};
function srcPal(){const P=SRC_PAL[CB?'cb':'std'];if(TYPES.nuc.c===P.nuc)return;const c=new THREE.Color();
 for(const k in P){TYPES[k].c=P[k];c.set(P[k]);TM[k].color.copy(c);SACC[k].color.copy(c);SACC[k].emissive.copy(c);SRING[k].color.copy(c).lerp(new THREE.Color(0x8c8c88),.3);const b=document.querySelector(`#types [data-t="${k}"]`);if(b)b.style.setProperty('--c',P[k])}
 palSync();tWindCol=TYPES.off.c;SITES.forEach(s=>{const l=labels.find(l=>l.site===s);if(l)l.el.style.setProperty('--c',TYPES[s.t].c)});
 for(const[S,rest]of[[BEA.ms,''],[BEA.rm,1]])for(const k in S){S[k].material.map=pinTex(k,srcCol(k),rest);S[k].material.needsUpdate=true}
 buildSearch();if(R.byType)update();if(HIST.H)drawSpark();if(TOUR.i>=0){if(FX.cur.streams)tourStreams(true);if(FX.cur.glow.startsWith('route'))tourGlow(GLOWS.route(),FX.V.gw);if(!TOUR.ask&&(TOUR.i||TOUR.k)){TOUR.html='';tourText(true)}}LITE.dirty=true}
let CB=false;try{CB=localStorage.getItem('gbmap.cb')==='1'}catch(e){}
function cbGrads(){const c=new THREE.Color();$('heatGrad').style.background=`linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(f=>'#'+loadColor(f,c).getHexString()).join(',')})`;
 $('ciGrad').style.background=`linear-gradient(90deg,${CI_STOPS.map(s=>'#'+new THREE.Color(s[1]).getHexString()).join(',')})`}
function setCB(on,save){CB=!!on;const P=CB_PAL[CB?'cb':'std'];P.ci.forEach((h,i)=>CI_STOPS[i][1]=h);cLo.setHex(P.ln[0]);cMid.setHex(P.ln[1]);cHi.setHex(P.ln[2]);
 if(save)try{localStorage.setItem('gbmap.cb',CB?'1':'0')}catch(e){}
 const t=$('cbT');if(t)t.checked=CB;cbGrads();srcPal();if(typeof paintLines==='function')paintLines();ciPaint(true);if(typeof renderMix==='function')renderMix();if(selected&&typeof renderCard==='function')renderCard()}
function ciColor(v,c=new THREE.Color()){const S=CI_STOPS;if(v<=S[0][0])return c.setHex(S[0][1]);for(let i=1;i<S.length;i++)if(v<=S[i][0]){const f=(v-S[i-1][0])/(S[i][0]-S[i-1][0]);return c.setHex(S[i-1][1]).lerp(new THREE.Color(S[i][1]),f)}return c.setHex(S[S.length-1][1])}
function ciGrid(){if(CIG)return CIG;const g=new Uint8Array(HW*HH),sd=CI_SEEDS.map(([id,lo,la])=>{const[x,z]=P(lo,la);return[id,x,z]}),cs={};
 for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const k=j*HW+i;if(HY[k]<=.05)continue;const x=HM.x0+i*HST,z=HM.z0+j*HST;let b=1e9,id=0;
  for(const s of sd){const d=(s[1]-x)**2+(s[2]-z)**2;if(d<b){b=d;id=s[0]}}g[k]=id;if(id){const c=cs[id]||(cs[id]=[0,0,0]);c[0]+=x;c[1]+=z;c[2]++}}
 CIG={g,cen:CI_REG.map((n,id)=>cs[id]?[cs[id][0]/cs[id][2],cs[id][1]/cs[id][2]]:null)};return CIG}
function ciPaint(force){if(!ciTex)return;const k=ciSlot();if(!force&&k===ciPaint.k&&CI===ciPaint.d)return;ciPaint.k=k;ciPaint.d=CI;const {g}=ciGrid(),cv=ciTex.image,x=cv.getContext('2d'),im=x.createImageData(HW,HH),D=im.data,col=CI_REG.map((n,id)=>id&&k>=0?ciColor(CI.r[k][id-1]):null);
 for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const p=j*HW+i,id=g[p];if(!id||!col[id])continue;const c=col[id],edge=(i>0&&g[p-1]!==id)||(i<HW-1&&g[p+1]!==id)||(j>0&&g[p-HW]!==id)||(j<HH-1&&g[p+HW]!==id),q=p*4,d=edge?.62:1;
  D[q]=c.r*255*d;D[q+1]=c.g*255*d;D[q+2]=c.b*255*d;D[q+3]=edge?255:205}
 x.putImageData(im,0,0);ciTex.needsUpdate=true}
// terrain shader: tint land by its region's colour, keeping the relief shading; a faint glow keeps it legible at night
function ciPatch(m){if(!m||m.userData.ci)return;m.userData.ci=1;const prev=m.onBeforeCompile;
 const cv=document.createElement('canvas');cv.width=HW;cv.height=HH;ciTex=new THREE.CanvasTexture(cv);ciTex.minFilter=ciTex.magFilter=THREE.LinearFilter;ciTex.generateMipmaps=false;ciU.m.value=ciTex;ciPaint();
 m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.ciMap=ciU.m;sh.uniforms.uCI=ciU.a;sh.uniforms.uCIn=U_NIGHT;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D ciMap;uniform float uCI,uCIn;')
   .replace('#include <color_fragment>','#include <color_fragment>\n vec4 ciT=texture2D(ciMap,vUv);float ciA=ciT.a*uCI;float ciL=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,ciT.rgb*(.62+.75*ciL),ciA*.92);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=ciT.rgb*ciA*.42*uCIn;')};m.needsUpdate=true}
function ciRefresh(){ciPaint();ciNote();if(typeof renderCard==='function'&&selected&&selected.ci)renderCard();if(R.byType)update()}
function setCI(on){state.ci=!!on;ciU.a.value=state.ci?1:0;syncCI();if(state.ci&&(state.scen!=='live'||ciSlot()<0)&&typeof toast==='function')toast(state.scen!=='live'?'Carbon intensity shows in Live now only.':'The Carbon Intensity service isn’t responding, so regions can’t be coloured in. The full mix panel has our estimate for the whole country.');if(!state.ci&&selected&&selected.ci)select(null);snap()}
function syncCI(){ciU.a.value=state.ci?1:0;$('ciT').checked=!!state.ci;$('ciKey').hidden=!state.ci;ciNote()}
// region under a screen ray: march to the ground
function ciPick(){if(!state.ci||!CI)return null;const o=ray.ray.origin,d=ray.ray.direction,{g,cen}=ciGrid();let t=0;
 for(let n=0;n<600;n++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<=groundY(x,z)){const i=Math.round((x-HM.x0)/HST),j=Math.round((z-HM.z0)/HST);if(i<0||j<0||i>=HW||j>=HH)return null;
   const id=g[j*HW+i];return id?{region:{ci:true,id,name:CI_REG[id],x:cen[id][0],z:cen[id][1],foot:1.6}}:null}t+=Math.max(.15,(y-Math.max(groundY(x,z),0))*.5)}return null}
const ciSwatch=v=>'#'+ciColor(v).getHexString();
function ciStat(){washLine();ciPaint();ciU.a.value=state.ci&&state.scen==='live'?1:0;if(state.scen!=='live')return'';const n=ciNow();if(!n)return'';if(n.est)return`<div class="cis" title="Our estimate from the live mix. ${CI_DOWN}."><b><i style="background:${ciSwatch(n.v)}"></i>~${n.v} g</b>CO₂ per kWh · estimate</div>`;const a=ciAsOf();return`<div class="cis"${a?` title="Latest available carbon data: ${a}"`:''}><b><i style="background:${ciSwatch(n.v)}"></i>${n.v} g</b>CO₂ per kWh${a?' · '+a:''}</div>`}
function ciTile(){const n=state.scen==='live'&&ciNow();if(!n)return'';const ad=ciAdvice(n),say=ad?`<span class="cisay">${ad}</span>`:'';
 if(n.est)return`<div class="citile est"><b><i style="background:${ciSwatch(n.v)}"></i>About ${n.v} g</b>CO₂/kWh, ${CI_IDX[n.idx]} (our estimate) ${say}<span class="cisay">Worked out from the mix below, as the Carbon Intensity service has no figure. Usually within about 30 g.</span></div>`;
 return`<div class="citile est"><b><i style="background:${ciSwatch(n.v)}"></i>${n.v} g</b>CO₂/kWh, ${CI_IDX[n.idx]||'national'} ${say}<button type="button" class="ciShow" aria-pressed="${!!state.ci}">${state.ci?'Hide map':'Show on map'}</button></div>`}
const CI_FN={biomass:'Biomass',coal:'Coal',imports:'Imports',gas:'Gas',nuclear:'Nuclear',other:'Other',hydro:'Hydro',solar:'Solar',wind:'Wind'},
 CI_FT={biomass:'bio',coal:'coal',imports:'ic',gas:'gas',nuclear:'nuc',hydro:'hyd',solar:'sol',wind:'off'},ciFC=f=>CI_FT[f]?TYPES[CI_FT[f]].c:f==='other'?'#b7b0a0':'#ccc';
function ciCard(S_){const k=ciSlot(),id=S_.id;if(k<0)return`<div class="ct"><i></i>${gw_('carbon','Carbon intensity')}</div><h2>${esc(S_.name)}</h2><p class="mute">No carbon data for this time.</p>`;
 const v=CI.r[k][id-1],ix=CI.ri[k][id-1],mix=CI.m[k][id-1].map((p,i)=>[CI.fuels[i],p]).filter(a=>a[1]>=.5).sort((a,b)=>b[1]-a[1]),n=ciNat();
 return`<div class="ct" style="--c:${ciSwatch(v)}"><i></i>${gw_('carbon','Carbon intensity')}</div><h2>${esc(S_.name)}</h2>
  <div class="kv"><span>${VIEW?'At '+ukTime(VIEW.at):ciAsOf()?'At '+ciAsOf()+' (latest)':'Now'}</span><b>${v} g CO₂/kWh</b></div><div class="kv"><span>Rating</span><b>${esc(CI_IDX[ix]||'–')}</b></div>
  ${n?`<div class="kv"><span>GB average</span><b>${n.v} g CO₂/kWh</b></div>`:''}
  <div class="cimix" aria-label="Generation mix in this region">${mix.map(([f,p])=>`<span style="flex-basis:${p}%;background:${ciFC(f)}" title="${CI_FN[f]||f} ${p}%"></span>`).join('')}</div>
  <p class="mute">${mix.slice(0,4).map(([f,p])=>`${CI_FN[f]||f} ${Math.round(p)}%`).join(' · ')}</p>
  <p class="mute">Half-hourly regional estimate from the <a href="https://carbonintensity.org.uk/" target="_blank" rel="noopener">Carbon Intensity API</a> (NESO). Region outlines on the map are approximate.</p>`}
function buildCI(){$('ciT').onchange=e=>setCI(e.target.checked);
 $('cbT').onchange=e=>setCB(e.target.checked,true);setCB(CB);
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ciShow');if(b){e.stopPropagation();setCI(!state.ci);renderMix()}},true);
 syncCI();const loop=()=>ciFetch().catch(()=>{}).finally(()=>{const behind=ciSrc!=='direct'||ciSlot()<0||!!ciAsOf();setTimeout(loop,(behind?5:15)*60e3)});loop()}
