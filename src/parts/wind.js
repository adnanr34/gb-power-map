/* ---------- wind: Blender turbines that face the local wind and spin at their farm's real output; wind readout, compass and map arrows ---------- */
// wind turbines: simple stand-ins first, swapped for the Blender models (parts/turbines.js) once unpacked
const tG=merge([new THREE.CylinderGeometry(.018,.038,1.25,12).translate(0,.625,0),rbox(.06,.055,.15,.018).clone().translate(0,1.2225,.02)]);
const rG=merge([new THREE.SphereGeometry(.03,12,8).scale(1,1,1.3),...[0,1,2].map(i=>{const b=new THREE.CylinderGeometry(.006,.026,.6,6).scale(1,1,.35);b.translate(0,.32,0);b.rotateZ(i*2.094);return b})]);
const tpG=new THREE.CylinderGeometry(.045,.05,.16,12).translate(0,.04,0);
const turbMesh={},TURB={state:null,err:null,near:0};
const _tm=new THREE.Matrix4(),_tq=new THREE.Quaternion(),_tq2=new THREE.Quaternion(),_tp=new THREE.Vector3(),_ts=new THREE.Vector3(),_ty=new THREE.Vector3(0,1,0),_tz=new THREE.Vector3(0,0,1),_th=new THREE.Vector3();
// one drawable set of turbines (tower parts plus rotor); a kind has a simple set for far away and, once unpacked, a detailed set for close by
function turbSet(parts,rgeo,n,hub){const mk=(g,m)=>{const x=new THREE.InstancedMesh(g,m,n);x.castShadow=true;x.receiveShadow=true;x.count=0;x.frustumCulled=false;scene.add(x);return x};
 return{meshes:parts.map(([g,m])=>mk(g,m)),rotor:mk(rgeo,TURB.white),hub}}
function buildTurbines(){const tm=toy(0xf1f1ee,{roughness:.45,envMapIntensity:.25});TURB.white=tm;
 for(const k of['off','on']){const L=turb[k];for(const t of L){t.yt=t.yaw=Math.PI-225*Math.PI/180+(t.ph-3.15)*.025;t.a=t.ph;t.w=0;t.near=false}
  turbMesh[k]={L,s:turbSet(k==='off'?[[tG,tm],[tpG,SM.yellow]]:[[tG,tm]],rG,L.length,new THREE.Vector3(0,1.25,.08)),d:null,placed:false};turbPlace(k,true)}
 turbUpgrade()}
// near turbines (within about ten tower heights of the camera) use the detailed set
function turbNear(k){const T=turbMesh[k];if(!T.d)return false;const c=camera.position;let ch=false;
 for(const t of T.L){const d2=(t.x-c.x)**2+(t.y-c.y)**2+(t.z-c.z)**2,n=d2<(t.near?15*15:12.5*12.5);if(n!==t.near){t.near=n;ch=true}}return ch}
// tower instances turn with the yaw; the rotor sits on the hub, spun about its own axis
function turbPlace(k,towers){const T=turbMesh[k],L=T.L,ix={s:0,d:0};
 for(const t of L){const key=t.near&&T.d?'d':'s',S=T[key],i=ix[key]++;_tq.setFromAxisAngle(_ty,t.yaw);_ts.set(t.k,t.k,t.k);
  if(towers){_tp.set(t.x,t.y,t.z);_tm.compose(_tp,_tq,_ts);for(const m of S.meshes)m.setMatrixAt(i,_tm)}
  _th.copy(S.hub).multiplyScalar(t.k).applyQuaternion(_tq);_tp.set(t.x+_th.x,t.y+_th.y,t.z+_th.z);_tq2.setFromAxisAngle(_tz,t.a);_tq.multiply(_tq2);_tm.compose(_tp,_tq,_ts);S.rotor.setMatrixAt(i,_tm)}
 for(const key of['s','d']){const S=T[key];if(!S)continue;S.rotor.count=ix[key];S.rotor.instanceMatrix.needsUpdate=true;if(towers)for(const m of S.meshes){m.count=ix[key];m.instanceMatrix.needsUpdate=true}}
}
async function turbUpgrade(){if(typeof TURB_GZ==='undefined')return;TURB.state='loading';
 try{const raw=Uint8Array.from(atob(TURB_GZ),c=>c.charCodeAt(0)),{G}=await lmGet(null,raw);
  const mat={white:TURB.white,dark:SM.dark,yellow:SM.yellow,base:SM.conc2};
  for(const k of['off','on']){const T=turbMesh[k];T.d=turbSet(G[k].map(([mk,g])=>[g,mat[mk]||TURB.white]),G.rot[0][1],T.L.length,new THREE.Vector3(0,1.24,.075));turbNear(k);turbPlace(k,true)}
  TURB.state='detailed';turbVis();if(CEL.on)celFlag()}
 catch(e){TURB.state='simple';TURB.err=String(e.message||e)}}
function turbVis(){for(const k in turbMesh){const v=!!state.f[k],T=turbMesh[k];for(const S of[T.s,T.d])if(S){S.rotor.visible=v;for(const m of S.meshes)m.visible=v}}}
// how fast a farm's rotors turn (radians a second on the map): parked when it isn't generating, faster as output rises
function farmSpin(s){if(s.status==='closed')return 0;const f=clamp((s.out||0)/(s.mw||1),0,1);return f<.01?0:.45+3.1*f}

/* the wind field: live Open-Meteo readings at about 25 places (weather on Live), or the preset's wind everywhere */
const MPH=2.23694,WIND={key:'',aimed:false,arrows:false,am:null,ao:null,apts:null,azoom:0};
function windAt(x,z){
 if(state.wx==='live'){if(!WXL.ok||!WXL.pts.length)return null;let W=0,u=0,v=0,s=0;
  for(const p of WXL.pts){const w=1/((x-p.x)**2+(z-p.z)**2+20)**1.5,b=p.wd*Math.PI/180;W+=w;u+=w*Math.sin(b)*p.ws;v+=w*Math.cos(b)*p.ws;s+=w*p.ws}
  return{ws:s/W,from:(Math.atan2(u,v)*180/Math.PI+360)%360,live:true}}
 const p=WX_PRESETS[state.wx]||WX_PRESETS.off;return{ws:p.wind*13,from:p.from,live:false}}
function windAim(){for(const k in turbMesh){const memo=new Map();for(const t of turbMesh[k].L){let w=memo.get(t.site);if(w===undefined){w=windAt(t.site.x,t.site.z);memo.set(t.site,w)}
  if(w){t.yt=Math.PI-w.from*Math.PI/180+(t.ph-3.15)*.025;if(!WIND.aimed)t.yaw=t.yt}}}
 WIND.aimed=WIND.aimed||!!windNational();for(const k in turbMesh)turbMesh[k].placed=false;
 windArrows(true);windChip()}
let _tLast=0;
function spinTurbines(time,anim){const dt=clamp(time-_tLast,0,.1);_tLast=time;
 const key=state.wx+'|'+WXL.got+'|'+WXL.ok;if(key!==WIND.key){WIND.key=key;windAim()}
 for(const k in turbMesh){const T=turbMesh[k];if(!state.f[k])continue;let yawed=false,spun=false;const lod=turbNear(k);
  for(const t of T.L){
   if(t.yaw!==t.yt){const d=((t.yt-t.yaw)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI,st=anim?.3*dt:9;t.yaw=Math.abs(d)<=st?t.yt:t.yaw+Math.sign(d)*st;yawed=true}
   if(anim){const r=farmSpin(t.site);t.w+=(r-t.w)*Math.min(1,dt*.7);if(t.w>.002){t.a+=t.w*dt;spun=true}}}
  if(yawed||spun||lod||!T.placed){turbPlace(k,yawed||lod||!T.placed);T.placed=true}}
 if(WIND.arrows)windArrows(false);batTick(time,anim);homeTick(time,anim);tourTick()}

/* wind arrows over land and sea: they point the way the wind blows, longer and warmer-coloured as it strengthens */
function windArrowGeo(w,l){const s=new THREE.Shape();s.moveTo(-.5*l,-.07*w);s.lineTo(.12*l,-.07*w);s.lineTo(.12*l,-.22*w);s.lineTo(.5*l,0);s.lineTo(.12*l,.22*w);s.lineTo(.12*l,.07*w);s.lineTo(-.5*l,.07*w);s.closePath();return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2)}
function windArrows(force){
 if(!WIND.am){if(!WIND.arrows)return;const pts=[],near=WXL_PTS.map(([lo,la])=>P(lo,la));
  for(let z=-84;z<=76;z+=6.5)for(let x=-46;x<=46;x+=6.5){const jx=x+(z/6.5%2?3.2:0);if(near.some(([a,b])=>Math.hypot(a-jx,b-z)<11))pts.push([jx,z])}
  WIND.apts=pts;const mk=(g,c,o)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false}),pts.length);m.renderOrder=6;m.frustumCulled=false;scene.add(m);return m};
  WIND.ao=mk(windArrowGeo(1.7,1.14),0x16222c,.42);WIND.am=mk(windArrowGeo(1,1),0xffffff,.92);WIND.am.material.vertexColors=false;force=true}
 const on=WIND.arrows&&!!WIND.apts;WIND.am.visible=WIND.ao.visible=on;if(!on)return;
 const zoom=camera.position.distanceTo(controls.target);if(!force&&Math.abs(zoom-WIND.azoom)<WIND.azoom*.08)return;WIND.azoom=zoom;
 const sc=clamp(zoom/42,.5,2.6),c=new THREE.Color();let any=false;
 WIND.apts.forEach(([x,z],i)=>{const w=windAt(x,z);if(!w){_ts.set(0,0,0);_tm.makeScale(0,0,0);WIND.am.setMatrixAt(i,_tm);WIND.ao.setMatrixAt(i,_tm);return}any=true;
  const b=w.from*Math.PI/180,dx=-Math.sin(b),dz=Math.cos(b),mph=w.ws*MPH,len=sc*(1.1+Math.min(mph,45)/14);
  _tq.setFromAxisAngle(_ty,Math.atan2(-dz,dx));_tp.set(x,Math.max(0,groundY(x,z))+1.2+.6*sc,z);_ts.set(len,1,sc*1.1);_tm.compose(_tp,_tq,_ts);WIND.am.setMatrixAt(i,_tm);
  _tp.y-=.02;WIND.ao.setMatrixAt(i,_tm.compose(_tp,_tq,_ts));
  WIND.am.setColorAt(i,c.setHex(mph<8?0xcfe8ff:mph<19?0xffffff:mph<32?0xffd27a:0xff9a66))});
 WIND.am.instanceMatrix.needsUpdate=WIND.ao.instanceMatrix.needsUpdate=true;if(WIND.am.instanceColor)WIND.am.instanceColor.needsUpdate=true}

/* readout: chip in the top panel and the Wind panel with a compass */
const COMPASS16=['north','north-north-east','north-east','east-north-east','east','east-south-east','south-east','south-south-east','south','south-south-west','south-west','west-south-west','west','west-north-west','north-west','north-north-west'];
const COMPASS_AB=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const dirIdx=b=>Math.round(((b%360)+360)%360/22.5)%16;
// Beaufort scale names (mph limits)
function beaufort(mph){const B=[[1,'Calm'],[4,'Light air'],[8,'Light breeze'],[13,'Gentle breeze'],[19,'Moderate breeze'],[25,'Fresh breeze'],[32,'Strong breeze'],[39,'Near gale'],[47,'Gale'],[55,'Strong gale'],[64,'Storm'],[73,'Violent storm']];for(const[m,n]of B)if(mph<m)return n;return'Hurricane force'}
function windNational(){if(state.wx==='live'){if(!WXL.ok)return null;const n=WXL.pts.length;let u=0,v=0,s=0;for(const p of WXL.pts){const b=p.wd*Math.PI/180;u+=Math.sin(b)*p.ws;v+=Math.cos(b)*p.ws;s+=p.ws}
  return{ws:s/n,from:(Math.atan2(u,v)*180/Math.PI+360)%360,live:true}}return windAt(0,0)}
function compassSVG(from,size,big){const a=(from+180)%360;// the arrow points where the wind is going
 return`<svg viewBox="-50 -50 100 100" width="${size}" height="${size}" aria-hidden="true" class="cmp"><circle r="46" class="cmpR"/>${big?[0,90,180,270].map((d,i)=>`<text x="${Math.sin(d*Math.PI/180)*35}" y="${-Math.cos(d*Math.PI/180)*35+5}" text-anchor="middle">${'NESW'[i]}</text>`).join('')+Array.from({length:16},(_,i)=>i%4?`<line y1="-46" y2="-40" transform="rotate(${i*22.5})" class="cmpT"/>`:'').join(''):''}<g transform="rotate(${a.toFixed(0)})"><path d="M0 ${big?-27:-36} L${big?10:14} ${big?6:10} L${big?3.5:5} ${big?3:5} L${big?3.5:5} ${big?27:34} L${big?-3.5:-5} ${big?27:34} L${big?-3.5:-5} ${big?3:5} L${big?-10:-14} ${big?6:10}Z" class="cmpA"/></g></svg>`}
function windFarms(){let o=0,c=0;for(const s of SITES)if((s.t==='off'||s.t==='on')&&s.status!=='build'&&s.status!=='closed'){o+=Math.max(0,s.out||0);c+=s.mw}return{o,c}}
function windChip(){const b=$('wpanelBtn');if(!b)return;const w=windNational();
 if(!w){b.innerHTML=`${compassSVG(225,20,false)}<span class="st">Wind</span>`;b.setAttribute('aria-label','Wind: waiting for live readings. Open the wind panel');b.classList.add('wait')}
 else{const mph=Math.round(w.ws*MPH),d=COMPASS16[dirIdx(w.from)];b.classList.remove('wait');
  b.innerHTML=`${compassSVG(w.from,20,false)}<span class="st">${mph}<span class="u"> mph</span></span>`;b.title=`Wind ${mph} mph from the ${d}${w.live?'':' (preset)'}`;
  b.setAttribute('aria-label',`Wind: ${mph} mph from the ${d}${w.live?', live average':', from the weather preset'}. Open the wind panel`)}
 if(!$('wpanel').hidden)windPanel()}
function windCard(s){const w=windAt(s.x,s.z);if(!w)return'';const mph=Math.round(w.ws*MPH),f=clamp((s.out||0)/(s.mw||1),0,1);
 return`<div class="kv"><span>Local wind${w.live?'':' (preset)'}</span><b>${mph} mph from the ${COMPASS_AB[dirIdx(w.from)]}</b></div><p class="mute">${s.status==='build'&&!s.out?'Not yet generating.':noFig(s)?`There’s no figure for this farm ${isPast()?'at this time':'just now'}, so its turbines are drawn still.`:f<.01?`Turbines parked: not generating ${isPast()?'at this time':'right now'}.`:`Turbines face into the wind and turn at a speed set by this farm’s output (${gw_('loadfactor',(f*100).toFixed(0)+'% of capacity')}).`}</p>`}
function windPanel(){const w=windNational(),F=windFarms(),el=$('windBody');
 const farms=`<div class="kv"><span>Wind farms · ${readingTime()}</span><b>${gw(F.o)} GW</b></div><div class="kv"><span>Share of their capacity</span><b>${F.c?(F.o/F.c*100).toFixed(0):0}%</b></div>`;
 if(!w){el.innerHTML=`<p class="note">Waiting for live wind readings from Open-Meteo. If they can’t be reached, choose a weather preset in Time &amp; weather.</p>${farms}`;return}
 const mph=Math.round(w.ws*MPH),d=COMPASS16[dirIdx(w.from)];let ex='';
 if(w.live&&WXL.pts.length){const ps=WXL.pts.map((p,i)=>({p,n:WXL_NAMES[i]})).filter(o=>o.n);ps.sort((a,b)=>b.p.ws-a.p.ws);const hi=ps[0],lo=ps[ps.length-1];
  if(hi&&lo)ex=`<div class="kv"><span>Windiest</span><b>${esc(hi.n)}, ${Math.round(hi.p.ws*MPH)} mph</b></div><div class="kv"><span>Calmest</span><b>${esc(lo.n)}, ${Math.round(lo.p.ws*MPH)} mph</b></div>`}
 el.innerHTML=`<div class="wtop">${compassSVG(w.from,112,true)}<div><p class="wbig">${mph} <small>mph</small></p><p class="wsub">${beaufort(mph)}</p><p class="wsub">from the <b>${d}</b></p></div></div>
 <p class="note">${w.live?`Average of live readings at ${WXL.pts.length} places${WXL.at?', '+esc(String(WXL.at).slice(11,16))+' UTC':''}, 10 m above the ground (Open-Meteo). Turbine hubs are much higher, where the wind is usually stronger.`:'From the weather preset you chose in Time &amp; weather, not the real weather.'}</p>${ex}${farms}
 <p class="note">The arrow shows where the wind is blowing <i>to</i>. On the map, each turbine turns to face into its local wind and spins at a speed set by its farm’s output from the grid data. Turbines stop in very light wind, or in storms (often above about 55 mph).</p>`}
// short place names for the readings, in the same order as WXL_PTS
const WXL_NAMES=['Shetland','Caithness','Lewis','Inverness','Aberdeen','Fort William','Edinburgh','Glasgow','Belfast','Derry','Newcastle','Carlisle','Leeds','Manchester','Anglesey','Lincoln','Norwich','Birmingham','Aberystwyth','Cardiff','Bristol','London','Kent','Southampton','Plymouth'];
function windUI(){$('wpanelBtn').onclick=()=>toggle('wpanel');
 const cb=$('wArrows');cb.checked=WIND.arrows;cb.onchange=()=>{WIND.arrows=cb.checked;windArrows(true)};windChip()}
