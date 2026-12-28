/* ---------- shareable links: the view lives in the URL fragment (#...), so nothing goes to a server ---------- */
const SHARE_BASE='https://adnanr34.github.io/gb-power-map/';
const shareBase=()=>/^https?:$/.test(location.protocol)&&!/(^|\.)claude\.(ai|site)$|claudeusercontent/.test(location.hostname)?location.origin+location.pathname:SHARE_BASE;
const r1=v=>Math.round(v*10)/10;
// Endpoints and circuit details survive reordering of the line array.
const routeKey=l=>[l.a.id,l.b.id,l.kv,l.mode,l.name||''].join(':');
function linkState(){const q=[],off=camera.position.clone().sub(controls.target),d=off.length();
 q.push('v='+[r1(controls.target.x),r1(controls.target.z),r1(d),Math.round(Math.atan2(off.x,off.z)/DEG2),Math.round(Math.acos(clamp(off.y/d,-1,1))/DEG2)].join(','));
 const S_=selected;if(S_){const k=S_.a&&S_.b?'l:'+routeKey(S_):S_.ci?'r:'+S_.id:S_.mw!==undefined&&S_.t?'s:'+S_.name:S_.kv===undefined&&S_.id&&NI[S_.id]===S_?'n:'+S_.id:S_.place?'p:'+S_.name:Array.isArray(S_)?'c:'+S_[0]:null;if(k)q.push('sel='+encodeURIComponent(k))}
 if(selected&&LITE.on)q.push('flat='+[LITE.V.x,LITE.V.z,LITE.V.s].map(v=>v.toFixed(3)).join(','));
 if(state.scen!=='live')q.push('sc='+state.scen,'w='+state.wind,'d='+state.demand);else if(VIEW)q.push('t='+VIEW.at.slice(0,16)+'Z');
 if(state.ci)q.push('ci=1');if(state.style&&state.style!=='mini')q.push('style='+state.style);if(typeof TV!=='undefined'&&TV.open)q.push('text=1');if(typeof LITE!=='undefined'&&LITE.on)q.push('lite=1');if(!state.heat)q.push('heat=0');
 const hid=Object.keys(TYPES).filter(k=>!state.f[k]);if(hid.length)q.push('hide='+hid.join('.'));
 if(state.tod&&state.tod!=='auto')q.push('tod='+state.tod);if(state.wx!=='live')q.push('wx='+state.wx);
 return q.join('&')}
function parseLink(h=location.hash){const o={};for(const kv of h.replace(/^#/,'').split('&')){const i=kv.indexOf('=');if(i>0)o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))}return o.v||o.sel||o.sc||o.t?o:null}
// settings first (before the scene is built), so the link wins over saved preferences
function linkSettings(o){if(!o)return;if(o.sc&&SCEN[o.sc]){state.scen=o.sc;if(o.w)state.wind=clamp(+o.w||0,0,100);if(o.d)state.demand=clamp(+o.d||30,15,48)}else if(o.v||o.sel||o.t)state.scen='live';
 state.ci=o.ci==='1';state.style=['cel','flat'].includes(o.style)?'cel':'mini';state.heat=o.heat!=='0';const hid=(o.hide||'').split('.');for(const k in TYPES)state.f[k]=hid.includes(k)?0:1;
 if(o.tod&&TOD_FIXED[o.tod])state.tod=o.tod;else state.tod='auto';if(o.wx&&(o.wx==='live'||WX_PRESETS[o.wx]))state.wx=o.wx}
// then the camera, the selection and the replay time; returns true when the link set the camera
function linkView(o){if(!o)return false;let cam=false;
 const v=(o.v||'').split(',').map(Number);if(v.length===5&&v.every(isFinite)){const[x,z,d,az,po]=v,a=az*DEG2,p=clamp(po,5,85)*DEG2,D=clamp(d,3,260);
  controls.target.set(clamp(x,-40,40),0,clamp(z,-75,65));camera.position.set(controls.target.x+D*Math.sin(p)*Math.sin(a),D*Math.cos(p),controls.target.z+D*Math.sin(p)*Math.cos(a));controls.update();tween=null;cam=true}
 if(o.sel){const[k,...rest]=o.sel.split(':'),id=rest.join(':');let p=null;
  if(k==='s'){const s=SITES.find(s=>s.name===id);if(s)p={site:s}}else if(k==='n'&&NI[id])p={node:NI[id]};
  else if(k==='l'){const line=lines.find(l=>routeKey(l)===id);if(line)p={line}}
  else if(k==='c'){const c=CITIES.find(c=>c[0]===id);if(c)p={city:Object.assign(c,{foot:1.1,y:groundY(c.x,c.z)})}}
  else if(k==='p'){const c=PLACES.concat([DUBLIN]).find(c=>placeName(c)===id);if(c)p={city:placeObj(c)}}
  else if(k==='r'&&CI_REG[+id]){const{cen}=ciGrid();if(cen[+id]){state.ci=true;syncCI();p={region:{ci:true,id:+id,name:CI_REG[+id],x:cen[+id][0],z:cen[+id][1],foot:1.6}}}}
  if(p){select(p);const o2=p.site||p.node||p.city||p.region;if(!cam&&p.line){cardFly();cam=true}else if(!cam&&o2.x!==undefined){controls.target.set(o2.x,0,o2.z);camera.position.set(o2.x+14,22,o2.z+16);controls.update();cam=true}}}
 if(o.t&&state.scen==='live'){const T=Date.parse(o.t);if(isFinite(T)){rpOpen(true);let n=0;const w=setInterval(()=>{const H=HIST.H;if(!H&&++n<200)return;clearInterval(w);if(!H)return;
   const i=Math.round((T-H.t0)/H.step);if(i>=0&&i<H.n)rpSet(i);else $('rpNote').textContent=`That link was for ${ukTime(new Date(T).toISOString(),true)} UK time, which is outside the 24 hours available here, so this shows live.`},300)}}
 if(o.text==='1')setTimeout(()=>tvOpen(true),0);
 if(o.lite){LITE_PREF=o.lite==='1';if(LITE.cv)liteSet(LITE_PREF)}
 if(o.lite==='1'&&LITE.on&&o.flat){
  const v=o.flat.split(',').map(Number);
  if(v.length===3&&v.every(Number.isFinite)&&v[2]>0){
   [LITE.V.x,LITE.V.z,LITE.V.s]=v;liteClamp();LITE.dirty=true;
  }
 }
 return cam}
let linkLast='';
function linkSync(){const h=linkState();if(h===linkLast)return;linkLast=h;try{history.replaceState(null,'','#'+h)}catch(e){}}
function toast(msg,link){const t=$('toast');t.innerHTML='';const s=document.createElement('span');s.textContent=msg;t.append(s);
 if(link){const i=document.createElement('input');i.value=link;i.readOnly=true;i.setAttribute('aria-label','Link to this view');t.append(i);setTimeout(()=>{i.focus();i.select()},50)}
 t.hidden=false;clearTimeout(toast.k);toast.k=setTimeout(()=>t.hidden=true,link?9000:2600)}
async function share(){const url=shareBase()+'#'+linkState(),title='What Powers the UK?',text=selected?`${$('siteLabel').querySelector('h2')?.textContent||selected.name||title} · What Powers the UK?`:'Explore Great Britain’s electricity system';
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);toast('Link copied: it opens this exact view.')}catch(e){toast('Copy this link to share the view:',url)}}
function buildShare(){const bar=$('bar'),bh=()=>document.body.style.setProperty('--barH',(bar.hidden?0:bar.offsetHeight)+'px');if(window.ResizeObserver)new ResizeObserver(bh).observe(bar);bh();
 $('shareBtn').onclick=share;$('cardShare').onclick=share;setInterval(linkSync,700);
 addEventListener('hashchange',()=>{const h=location.hash.replace(/^#/,'');if(h===linkLast)return;const o=parseLink();if(!o)return;linkSettings(o);syncUI();applyFilters();setMood();setWeather();syncCI();update();linkView(o)})}
