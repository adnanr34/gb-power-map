/* ---------- UI: lean top panel, search, sky chip, layers with key, bottom sheets on phones ---------- */
const order=['nuc','off','on','sol','hyd','bio','gas','oth','ic'];const META={...TYPES,oth:{name:'Other',c:'#9aa3a8'}};
const PANELS=['sky','wpanel','icpanel','layers','help','about','settings'],mob=()=>innerWidth<=700;let lastFocus=null;
const SVG=(b,v='0 0 32 32')=>`<svg viewBox="${v}" aria-hidden="true">${b}</svg>`;
const CLOUD=(f='#fff',s='#9aa7ad',dy=0)=>`<path transform="translate(0 ${dy})" d="M9 23h14a5 5 0 0 0 .6-10 7.5 7.5 0 0 0-14.2 1.8A4.2 4.2 0 0 0 9 23z" fill="${f}" stroke="${s}" stroke-width="1.6" stroke-linejoin="round"/>`;
const SUNP=(cx=16,cy=16,r=5.5)=>`<g stroke="#e39b1f" stroke-width="2" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return`<line x1="${(cx+c*(r+3)).toFixed(1)}" y1="${(cy+s*(r+3)).toFixed(1)}" x2="${(cx+c*(r+5.5)).toFixed(1)}" y2="${(cy+s*(r+5.5)).toFixed(1)}"/>`}).join('')}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f6b73c" stroke="#e39b1f" stroke-width="1.6"/>`;
const ICO={
 day:SVG(SUNP()),
 dusk:SVG(`<clipPath id="hz"><rect width="32" height="21"/></clipPath><g clip-path="url(#hz)">${SUNP(16,21,6)}</g><path d="M4 21h24M8 25h16" stroke="#e0793a" stroke-width="2" stroke-linecap="round"/>`),
 night:SVG(`<path d="M24 19.5A9.5 9.5 0 1 1 12.5 8a7.6 7.6 0 0 0 11.5 11.5z" fill="#ffe7a3" stroke="#c9a54a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="8" r="1.2" fill="#c9a54a"/>`),
 auto:SVG(`<circle cx="16" cy="16" r="10" fill="#fff" stroke="#6b7a76" stroke-width="1.8"/><path d="M16 10v6l4 2.5" stroke="#2f8f6b" stroke-width="2" fill="none" stroke-linecap="round"/>`),
 live:SVG(`${CLOUD('#fff','#8d9aa1',-1)}<circle cx="25" cy="8.5" r="4.2" fill="#34c07a" stroke="#fff" stroke-width="1.6"/>`),
 off:SVG(`<circle cx="16" cy="16" r="9" fill="none" stroke="#9aa3a8" stroke-width="1.8"/><path d="m10 22 12-12" stroke="#9aa3a8" stroke-width="1.8"/>`),
 clear:SVG(SUNP()),
 fair:SVG(`${SUNP(12,12,4.5)}${CLOUD('#fff','#9aa7ad',3)}`),
 cloudy:SVG(`${CLOUD('#e4e9ec','#9aa7ad',-4)}${CLOUD('#fff','#8d9aa1',2)}`),
 overcast:SVG(`${CLOUD('#b9c2c8','#7f8b92',-4)}${CLOUD('#cfd6da','#7f8b92',2)}`),
 windy:SVG(`<path d="M4 12h15a3.5 3.5 0 1 0-3.5-3.5M4 18h21a3.5 3.5 0 1 1-3.5 3.5M4 24h10" fill="none" stroke="#5d8ca8" stroke-width="2" stroke-linecap="round"/>`),
 rain:SVG(`${CLOUD('#dfe5e8','#7f8b92',-4)}<path d="M11 23l-2 5M17 23l-2 5M23 23l-2 5" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/>`),
 storm:SVG(`${CLOUD('#9ea8ae','#5f6a70',-4)}<path d="M17 19l-4 6h4l-3 6 7-8h-4l3-4z" fill="#ffd23f" stroke="#d49b12" stroke-width="1.2" stroke-linejoin="round"/>`),
 fog:SVG(`${CLOUD('#eef1f2','#9aa7ad',-5)}<path d="M5 22h22M8 26h18M5 30h16" stroke="#9aa7ad" stroke-width="2" stroke-linecap="round"/>`),
 snow:SVG(`${CLOUD('#fff','#8d9aa1',-4)}<g fill="#7fb4d8"><circle cx="11" cy="25" r="1.6"/><circle cx="17" cy="28" r="1.6"/><circle cx="23" cy="25" r="1.6"/><circle cx="14" cy="30.5" r="1.3"/></g>`)};
const TOD_OPTS=[['auto','Your clock'],['day','Day'],['dusk','Dusk'],['night','Night']];
const WX_OPTS=[['live','Live'],['off','Off'],['clear','Clear'],['fair','Fair'],['cloudy','Cloudy'],['overcast','Overcast'],['windy','Windy'],['rain','Rain'],['storm','Storm'],['fog','Fog'],['snow','Snow']];
const SHORT={hyd:'Hydro & storage',coal:'Coal (closed)'};
function tabs(){const tl=document.querySelector('.ltabs'),T=[...tl.children];const go=(t,f)=>{T.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$(x.getAttribute('aria-controls')).hidden=!on});if(f)t.focus()};
 tl.onclick=e=>{const t=e.target.closest('[role=tab]');if(t)go(t)};tl.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const i=T.findIndex(x=>x.getAttribute('aria-selected')==='true');go(T[(i+d+T.length)%T.length],1)}}
const KIND={off:'Offshore wind farm',on:'Onshore wind farm',nuc:'Nuclear power station',gas:'Gas power station',bio:'Biomass power station',hyd:'Hydro station',sol:'Solar farm',ic:'Interconnector',bat:'Battery storage site',coal:'Coal station (closed)'};

// the top card: open on a first visit, folded to its title bar after that (and on small screens), unless the visitor chose otherwise
function hudStart(){let c=null,seen=null;try{c=localStorage.getItem('gbmap.hud');seen=localStorage.getItem('gbmap.welcome')}catch(e){}
 if(innerWidth<=700||innerHeight<=500)return false;return c?c==='1':!seen}
const tight=()=>mob()||!state.ui.hud; // search is behind its icon
function toggle(id,open){const el=$(id),btn=$(id+'Btn'),o=open??el.hidden;
 if(o&&!tourOpen())closeEnergy();
 if(o)for(const p of PANELS)if(p!==id&&!$(p).hidden)toggle(p,false);
 if(o!==el.hidden){syncSheet();return}
 el.hidden=!o;if(btn)btn.setAttribute('aria-expanded',o);el.style.transform='';
 if(o){el.scrollTop=0;if(!el.contains(document.activeElement))lastFocus=document.activeElement;if(id==='wpanel')windPanel();if(id==='icpanel'){placeIC();icPanel()}
  requestAnimationFrame(()=>{const f=el.querySelector('[role=tab][aria-selected=true],[role=radio][aria-checked=true],input:not([type=checkbox]),.switch,button:not(.grab):not([data-close]),summary');f&&f.focus({preventScroll:true})})}
 else if(el.contains(document.activeElement)||document.activeElement===document.body){const vis=e=>e&&document.contains(e)&&e.offsetParent!==null;syncSheet();([lastFocus,btn,$('menuBtn'),$('helpBtn')].find(vis)||$('c')).focus({preventScroll:true})}
 syncSheet();if(o&&id!=='icpanel')placePanel(id)}
function syncSheet(){const any=PANELS.some(p=>!$(p).hidden);$('scrim').hidden=!(any&&mob());$('scrim').classList.toggle('clear',!$('layers').hidden);document.body.classList.toggle('sheet',any&&mob());document.body.classList.toggle('paned',!mob()&&PANELS.some(p=>p!=='icpanel'&&!$(p).hidden));PANELS.forEach(p=>$(p).classList.toggle('sheet',mob()))}
// each panel opens directly beneath the button that opens it (Settings, Help and About beneath Menu), kept within the top card's width where it fits
function placePanel(id){const p=$(id);if(mob()){p.style.removeProperty('--pt');p.style.removeProperty('--pl');return}
 const h=$('hud').getBoundingClientRect(),o=$(id+'Btn'),b=(o&&o.offsetParent?o:$('menuBtn')).getBoundingClientRect(),w=p.offsetWidth;
 p.style.setProperty('--pt',Math.round(h.bottom+8)+'px');p.style.setProperty('--pl',Math.round(Math.max(12,Math.min(b.left-8,h.right-w)))+'px')}
function escUI(){if($('experiments').open)return;if(!$('energy').hidden){closeEnergy(true);return}if(!tourOpen()&&!$('rp').hidden){$('rpClose').click();return}if(!tourOpen()&&$('card').classList.contains('reading')){setReading(false);$('siteDetails').focus();return}const open=PANELS.find(p=>!$(p).hidden);if(open){toggle(open,false);return}if(!$('scen').hidden&&$('hudBody').contains(document.activeElement)){scenOpen(false);$('scenBtn').focus();return}if(!$('results').hidden){closeResults();return}if(!$('mixMore').hidden){mixOpen(false);$('mixTap').focus();return}if(selected&&!tourOpen())$('close').click();else select(null)}
// full generation mix, opened from the stats bar
function mixOpen(o){if(!tourOpen()&&!$('energy').hidden){closeEnergy();return}o=o??$('mixMore').hidden;$('mixMore').hidden=!o;$('mixTap').setAttribute('aria-expanded',o);$('mixTap').title=o?'Hide the full generation mix':'Show the full generation mix';if(o){if(!state.ui.bar){state.ui.bar=true;syncUI()}renderMix()}}
// mix bar icons: a tiny pictogram per source, in dark or white ink depending on the slice's colour
const MIXP={w:'<path d="M12 12v9M12 12 9 3.5M12 12l7.5 3.5M12 12 4.5 15.5" fill="none" stroke-width="2.6"/>',sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" fill="none" stroke-width="2.2"/>',
 nuc:'<g fill="none" stroke-width="1.9"><ellipse cx="12" cy="12" rx="9.5" ry="3.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(-60 12 12)"/></g><circle cx="12" cy="12" r="2"/>',
 gas:'<path d="M12 2.5c4 5 6.5 7.5 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3 1.6-5 3.3-6.5.2 2 1 3.2 2.2 3.8C10.6 8.5 11 5.5 12 2.5z"/>',bio:'<path d="M4 20C3 10 9 4 20.5 4 20.5 15 14 21 4 20z"/>',hyd:'<path d="M12 2.5c3.5 5 6.5 8.5 6.5 12a6.5 6.5 0 0 1-13 0c0-3.5 3-7 6.5-12z"/>',
 ic:'<path d="M3 8h16M15 4l4 4-4 4M21 16H5M9 12l-4 4 4 4" fill="none" stroke-width="2.4"/>',bat:'<path d="M10 2.5h4v2.5h-4z"/><rect x="6.5" y="5" width="11" height="16.5" rx="2" fill="none" stroke-width="2.2"/><path d="M12.8 8.5 9.5 13.6h5l-3.3 5" fill="none" stroke-width="1.9"/>',coal:'<path d="M4 14 8 6l7-2 5 6-2 8-9 2z"/>',
 oth:'<path d="M13.5 2 5 13.5h6L10 22l9-12h-6z"/>'};
const MIXI=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${MIXP[k==='off'||k==='on'?'w':k]||MIXP.oth}</svg>`;
const mixInk=c=>{const C=new THREE.Color(c),L=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,y=.2126*L(C.r)+.7152*L(C.g)+.0722*L(C.b);return 1.05/(y+.05)>=4.5?'#fff':(y+.05)/.0711>=4.5?'#1f2a2a':'#000'};
// each slice shows its icon, and its name and share (or just the share) when they fit; re-checked when the bar changes size
function mixFit(){const bar=$('mix');if(!bar)return;for(const s of bar.children)s.classList.remove('nl','nn','ni');for(const s of bar.children){const w=s.clientWidth,em=s.querySelector('em');s.classList.toggle('ni',w<17);if(!em)continue;
  if(w<em.scrollWidth+25)s.classList.add('nn');if(w<em.scrollWidth+25)s.classList.add('nl')}
 if(!mixFit.ro&&window.ResizeObserver){mixFit.ro=new ResizeObserver(()=>requestAnimationFrame(mixFit));mixFit.ro.observe(bar)}}
function renderMix(){const el=$('mixMore');if(el.hidden||!R.byType)return;
 const bt=R.byType,keys=[...order,...('coal' in META&&!order.includes('coal')?['coal']:[])],v=k=>Math.max(0,bt[k]||0);
 const gen=keys.reduce((a,k)=>a+v(k),0)||1,pc=x=>x/gen*100,f1=x=>x<.05?'0':x<10?x.toFixed(1):x.toFixed(0);
 const ren=['off','on','sol','hyd','bio'].reduce((a,k)=>a+v(k),0),low=ren+v('nuc'),rows=keys.slice().sort((a,b)=>v(b)-v(a));
 const nm=k=>k==='ic'?'Imports':k==='coal'?'Coal':k==='hyd'?'Hydro':META[k].name;
 if(!$('energy').hidden)energyRows(rows,v,gen,pc,low,ren,nm,f1);
 const when=state.scen==='live'&&VIEW?`Replay: Elexon data for ${ukTime(VIEW.at,new Date(VIEW.at).toDateString()!==new Date().toDateString())} UK time`:state.scen==='live'&&LIVE?`${liveSrc==='direct'?'Live':'Latest'} Elexon data for ${ukTime(LIVE.at,new Date(LIVE.at).toDateString()!==new Date().toDateString())} UK time`:`Scenario: ${esc(SCEN[state.scen].label)} (modelled)`;
 const ic=R.ic||0;
 el.innerHTML=`<h2 id="mixH">Generation mix</h2><p class="sub">${when}</p>
 <div class="mtiles"><div><b>${f1(pc(low))}%</b>low-carbon</div><div><b>${f1(pc(ren))}%</b>renewable</div><div><b>${gw(gen)} GW</b>total supply</div><div><b>${gw(Math.abs(R.b6||0))} GW</b>${R.b6>=0?'Scotland → England':'England → Scotland'} (modelled)</div>${ciTile()}</div>
 <ul class="mrows">${rows.map(k=>{const p=pc(v(k));return`<li class="${v(k)>0?'':'zero'}"><span class="sw" style="background:${META[k].c}"></span><span class="nm">${nm(k)}</span><span class="mt"><i style="width:${Math.min(100,p)}%;background:${META[k].c}"></i></span><span class="gw">${gw(v(k))} GW</span><span class="pc">${f1(p)}%</span></li>`}).join('')}</ul>
 <p class="note">Shares are of all power supplied${v('ic')>0?', imports via interconnectors included':''}. ${ic<0?`Britain is exporting ${gw(-ic)} GW, which isn't counted. `:''}Hydro includes pumped storage; low-carbon is renewables plus nuclear. Data: <a href="https://bmrs.elexon.co.uk/">Elexon BMRS</a>.</p>`}

function sheetDrag(el){const h=el.querySelector('.grab');let y0=null,dy=0;
 h.addEventListener('pointerdown',e=>{if(!mob())return;y0=e.clientY;dy=0;h.setPointerCapture(e.pointerId);el.classList.add('drag')});
 h.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);el.style.transform=`translateY(${dy}px)`});
 const end=()=>{if(y0===null)return;y0=null;el.classList.remove('drag');el.style.transform='';if(dy>60||dy<4)toggle(el.id,false)};
 h.addEventListener('pointerup',end);h.addEventListener('pointercancel',()=>{y0=null;el.classList.remove('drag');el.style.transform=''})}
// radio groups: one tab stop, arrow keys move and choose
function radios(box,opts,cur,on,icons){box.innerHTML=opts.map(([k,n])=>`<button role="radio" data-k="${k}" aria-checked="${k===cur}" tabindex="${k===cur?0:-1}">${icons?ICO[k]:''}<span>${n}</span></button>`).join('');
 box.onclick=e=>{const b=e.target.closest('[role=radio]');if(b)on(b.dataset.k)};
 box.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const bs=[...box.children],i=bs.indexOf(document.activeElement),n=bs[(i+d+bs.length)%bs.length];n.focus();on(n.dataset.k)}}
function markRadios(box,cur){for(const b of box.children){const on=b.dataset.k===cur;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1}}
function setTod(v){state.tod=v;setMood();syncUI();snap()}
function setWx(v){state.wx=v;setWeather();syncUI();snap()}
const wxName=k=>WX_OPTS.find(o=>o[0]===k)[1];
function wxNote(){const el=$('wxNote');if(!el)return;const cred='Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a> (CC BY 4.0).';
 if(state.wx!=='live'){el.innerHTML=`${wxName(state.wx)==='Off'?'Weather is off.':'This is a preset, not the real weather.'} Choose <b>Live</b> for current conditions. Wind turbines always follow the grid data.`;return}
 if(WXL.ok){const t=WXL.at?ukTime(WXL.at+'Z'):'';el.innerHTML=`Current conditions at ${WXL.pts.length} places across GB and Northern Ireland${t?`, as of ${t} UK time`:''}: <b>${wxName(WXL.kind).toLowerCase()}</b> overall. Clouds, rain and storms sit where they're reported. ${cred}`}
 else el.innerHTML=WXL.busy||!WXL.tried?`Loading live weather… ${cred}`:`Live weather couldn't load in this view, so it shows fair weather instead. ${cred}`}
function skyChip(){const g=todTarget();document.body.classList.toggle('afterDark',g.el<0);const k=g.el>4?'day':g.el>-6?'dusk':'night',clock=g.k==='clock';
 const txt=clock?(VIEW?new Date(VIEW.at):new Date()).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):{day:'Day',dusk:'Dusk',night:'Night'}[g.k]||'';
 const live=state.wx==='live',wk=live?(WXL.ok?WXL.kind:'fair'):state.wx,w=state.wx!=='off'?wxName(wk)+(live?(WXL.ok?' (live)':' (live weather unavailable)'):' (preset)'):'';
 $('skyBtn').innerHTML=`<span class="si">${ICO[k]}</span>${w?`<span class="si">${ICO[wk]}</span>`:''}<span class="st">${txt}</span>`;
 $('skyBtn').title=(clock?(VIEW?'Replay time':'Your clock'):txt)+(w?' · '+w:'');$('skyBtn').setAttribute('aria-label',`Sky: ${clock?(VIEW?'following the replay, ':'following your clock, ')+txt:txt+(state.tod==='auto'?' (set by the scenario)':'')}${w?', weather '+w:''}. Change time of day and weather`);wxNote()}

/* other names people may type, and spelling made simple: no accents, no apostrophes, no capitals */
const CITY_ALT={Cardiff:'Caerdydd',Swansea:'Abertawe',Edinburgh:'Dùn Èideann',Glasgow:'Glaschu',Inverness:'Inbhir Nis',Aberdeen:'Obar Dheathain',Dundee:'Dùn Dè',Newcastle:'Newcastle upon Tyne',Hull:'Kingston upon Hull',Stoke:'Stoke-on-Trent',Brighton:'Hove'};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'‘]/g,'');
/* what a card says about a town's power, and how each kind of station works, in one line */
const HOWL={gas:'burning gas spins one turbine, and the leftover heat makes steam to spin another.',nuc:'splitting atoms makes heat. The heat makes steam, and the steam spins a turbine.',bio:'burning wood pellets or other plant matter makes steam, and the steam spins a turbine.',
 on:'wind turns the blades, and the blades turn a generator.',off:'wind turns the blades, and the blades turn a generator. A cable under the sea brings the power ashore.',sol:'sunlight makes electricity directly in the panels. Nothing turns.',hyd:'falling water spins a turbine.',
 ps:'water is pumped uphill when power is plentiful, then falls back through turbines when it’s needed.',bat:'it stores power when there’s plenty and gives it back when it’s needed. It doesn’t make any of its own.',ic:'a cable carries power between the two countries, whichever way it’s needed.'};
function feedHtml(x,z){const top=tMix().filter(m=>m.k!=='oth').slice(0,3).map(m=>`${Math.round(m.p*100)}% ${m.k==='ic'?'from abroad':m.n.toLowerCase()}`),
 N=SITES.filter(s=>(s.out||0)>=100&&!s.cl&&!['ic','bat'].includes(s.t)&&s.status!=='build'&&s.status!=='closed').map(s=>[Math.hypot(s.x-x,s.z-z)*6.21,s]).sort((a,b)=>a[0]-b[0]).slice(0,2);
 return`<h3>Where its power comes from</h3><p>The same shared mix as the rest of Great Britain: ${tList(top)}, with smaller shares from others.</p>${N.length?`<p>The nearest big sources running are ${N.map(([d,s])=>`<b>${esc(s.name)}</b> (${KIND[s.t].toLowerCase()}, about ${Math.max(1,Math.round(d/5)*5)} miles away)`).join(' and ')}. Their power goes into the shared mix too.</p>`:''}`}
function placeCard_(p){return`<div class="ct" style="--c:#f2c14e"><i></i>${p.ni===2?'City in Ireland':p.ni?'City in Northern Ireland':'Town or city'}</div><h2>${esc(p.name)}</h2>`+(p.ni?`<p>${p.ni===2?'Dublin':esc(p.name)} is on a separate grid, shared across the island of Ireland. This map’s live figures are for Great Britain, so they don’t show what powers homes here.</p><p>Undersea cables link the two grids, and power flows whichever way it’s needed. Tap one of the cables to see which way it’s going.</p>`:feedHtml(p.x,p.z))}
const DUBLIN=['Dublin',-6.26,53.35,2],placeObj=p=>{const[x,z]=P(p[1],p[2]);return{name:placeName(p),place:1,ni:p[3],x,z,foot:.7,y:Math.max(0,groundY(x,z))}};
function placeGo(p,fly=true){const o=placeObj(p);if(fly)flyTo(o.x,o.z,p[3]?30:22);select({city:o})}

/* search: stations, towns, substations, links and regions */
let SX=[],hits_=[],act=-1;
function buildSearch(){SX=[];const add=(name,kind,c,go,extra='',w=0,shut=0)=>SX.push({name,kind,c,go,w,shut,l:plain(name+' '+extra)});
 REGIONS.forEach(r=>add(r[0],'Region','#2f8f6b',()=>{select(null);flyTo(r[1],r[2],r[3],r[0]==='All GB'?.62:.9)},'',1e6));
 SITES.forEach(s=>add(s.name,s.sub==='ps'?'Pumped storage':s.t==='ic'?`Interconnector to ${s.country}`:KIND[s.t],TYPES[s.t].c,()=>{if(!state.f[s.t]){state.f[s.t]=1;applyFilters();syncUI();snap()}focusStation(s);select({site:s})},s.country||'',s.mw,s.status==='closed'?1:0));
 CITIES.forEach(c=>add(c[0],'Town or city','#f2b33d',()=>{flyTo(c.x,c.z,18);select({city:Object.assign(c,{foot:1.1,y:groundY(c.x,c.z)})})},CITY_ALT[c[0]]||'',c[3]*1e3));
 PLACES.forEach((p,i)=>add(placeName(p),p[3]?'City in Northern Ireland':'Town or city','#f2b33d',()=>placeGo(p),p[5]||'',p[3]?900:Math.max(1,200-i*.14)));add('Dublin','City in Ireland','#f2b33d',()=>placeGo(DUBLIN),'',900);
 nodeList.forEach(n=>add(n.name,'Substation','#a7acb0',()=>{flyTo(n.x,n.z,14);select({node:n})},'',0));
 lines.filter(l=>l.name).forEach(l=>add(l.name,l.planned?'HVDC link (being built)':'HVDC link','#163a4e',()=>{flyTo((l.a.x+l.b.x)/2,(l.a.z+l.b.z)/2,Math.max(30,(l.len||30)*1.1),.75);select({line:l})},'',0))}
const escR=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function runSearch(){const q=plain($('q').value.trim());$('qClear').hidden=!q;
 if(!q){hits_=SX.filter(x=>x.kind==='Region');act=-1;renderResults('Jump to a region');return}
 const sc=x=>x.l.startsWith(q)?0:x.l.includes(' '+q)||x.l.includes('('+q)?1:x.l.includes(q)?2:9;
 hits_=SX.map(x=>[sc(x),x]).filter(a=>a[0]<9).sort((a,b)=>a[0]-b[0]||a[1].shut-b[1].shut||b[1].w-a[1].w).slice(0,8).map(a=>a[1]);act=hits_.length?0:-1;renderResults()}
function renderResults(head){const ul=$('results'),q=$('q').value.trim();
 const hl=n=>q?esc(n).replace(new RegExp('('+escR(esc(q))+')','i'),'<mark>$1</mark>'):esc(n);
 ul.innerHTML=(head?`<li class="rh" role="presentation">${head}</li>`:'')+(hits_.length?hits_.map((x,i)=>`<li role="option" id="sr${i}" data-i="${i}" aria-selected="${i===act}" style="--c:${x.c}"><i></i><span>${hl(x.name)}</span><small>${esc(x.kind)}</small></li>`).join(''):`<li class="none" role="presentation">Nothing called “${esc(q)}” on the map</li>`);
 ul.hidden=false;$('q').setAttribute('aria-expanded','true');$('q').setAttribute('aria-activedescendant',act>=0?'sr'+act:'')}
function closeResults(){$('results').hidden=true;$('q').setAttribute('aria-expanded','false');$('q').removeAttribute('aria-activedescendant')}
function choose(i){const x=hits_[i];if(!x)return;closeResults();$('q').value='';$('qClear').hidden=true;if(mob()||matchMedia('(pointer:coarse)').matches)$('q').blur();else if(tight())searchToggle(false);PANELS.forEach(p=>toggle(p,false));rememberMap();x.go();if(selected&&!tourOpen())$('siteDetails').focus({preventScroll:true})}
function moveAct(d){if(!hits_.length)return;act=(act+d+hits_.length)%hits_.length;for(const li of $('results').querySelectorAll('[role=option]'))li.setAttribute('aria-selected',+li.dataset.i===act);$('q').setAttribute('aria-activedescendant','sr'+act);$('sr'+act)?.scrollIntoView({block:'nearest'})}

// larger screens: the details window sits at the right, under the top card; when it would meet an open panel (or there's no room) it moves to the left of it
function placeCard(){if(!tourOpen())return;const c=$('card'),S=c.style;for(const k of['--cr','--ch','--cb'])S.removeProperty(k);if(c.hidden||mob()||innerHeight<=500)return;
 const sc=c.scrollTop,W=c.offsetWidth,need=c.offsetHeight,R=id=>$(id).getBoundingClientRect(),hud=R('hud'),pan=PANELS.filter(p=>!$(p).hidden).map(R),tr=$('tour').hidden?null:R('tour'),bar=$('bar').getBoundingClientRect();
 let best=null;for(const r of[innerWidth-12,...pan.map(p=>p.left-8),hud.left-8]){const x=r-W;if(x<12)continue;const hit=o=>o.left<r&&o.right>x;
  let bot=bar.top-10;if(tr&&hit(tr))bot=Math.min(bot,tr.top-8);const top=Math.max(12,...[hud,...pan].filter(hit).map(o=>o.bottom+8)),h=bot-top;
  if(!best||h>best.h)best={r,bot,h};if(h>=Math.min(need,260))break}
 if(!best)return;S.setProperty('--cr',Math.round(innerWidth-best.r)+'px');S.setProperty('--cb',Math.round(innerHeight-best.bot)+'px');S.setProperty('--ch',Math.round(Math.max(140,best.h))+'px');c.scrollTop=sc}
function cardUI(){let q=0;const go=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(placeCard)};addEventListener('resize',go);if(window.ResizeObserver){const o=new ResizeObserver(go);for(const id of['hud','bar','tour',...PANELS])o.observe($(id))}}
function cardDeco(){siteSummary();placeCard();const c=$('card'),ct=c.querySelector('.ct');c.style.setProperty('--c',ct?ct.style.getPropertyValue('--c'):'');
 const S_=selected;const T=S_&&S_.t&&S_.mw!==undefined&&TYPES[S_.t],i=T&&ct&&ct.querySelector('i');if(i){const b=document.createElement('span');b.className='badge';b.style.color=mixInk(T.c);b.innerHTML=MIXI(S_.t);i.replaceWith(b)}
 $('cardFly').hidden=!S_||(S_.x===undefined&&!(S_.a&&S_.b))}
function cardFly(){const S_=selected;if(!S_)return;
 if(!tourOpen())rememberMap();
 if(S_.mw!==undefined&&S_.t)focusStation(S_);else if(S_.x!==undefined)flyTo(S_.x,S_.z,14);else if(S_.a)flyTo((S_.a.x+S_.b.x)/2,(S_.a.z+S_.b.z)/2,Math.max(26,(S_.len||20)*1.1),.75)}

function mapTip(flat){
 const touch=matchMedia('(pointer:coarse)').matches;
 $('hintTx').textContent='Drag to pan · '+(touch?'Pinch':'Scroll')+' to zoom'+(flat?'':touch?' · Two fingers to rotate':' · Right-drag to rotate');
}
let hintT=0,hintUp=null;
function hint(){if(tourOpen())return;clearTimeout(hintT);let seen=null;try{seen=localStorage.getItem('gbmap.hint')}catch(e){}if(seen)return;
 mapTip(LITE.on);
 const h=$('hint'),done=()=>{if(h.hidden)return;h.hidden=true;try{localStorage.setItem('gbmap.hint','1')}catch(e){}};h.hidden=false;$('hintOk').onclick=done;
 if(hintUp)canvas.removeEventListener('pointerup',hintUp);let n=0;const f=hintUp=()=>{if(++n>=4){setTimeout(done,1200);canvas.removeEventListener('pointerup',f)}};canvas.addEventListener('pointerup',f);hintT=setTimeout(done,45e3)}

// the main menu: shown each time the map opens (not for shared links to a view, the text view or the no-WebGL path);
// welcome(true) reopens it any time, from the Menu button or from Help
function welcome(force){
 if(force){for(const p of PANELS)if(!$(p).hidden)toggle(p,false);if(typeof tourOpen==='function'&&tourOpen())tourEnd();clearTimeout(hintT);$('hint').hidden=true}
 else if(parseLink()||location.hash==='#tv'||(typeof NOGL!=='undefined'&&NOGL)||/[?&]nowelcome\b/.test(location.search))return false;
 const w=$('welcome'),bg=[...document.body.children].filter(el=>el!==w&&!el.inert&&!el.matches('script,style,#loading'));
 if(matchMedia('(pointer:coarse)').matches)$('wlMove').innerHTML='<b>Drag to move, pinch to zoom</b> and use two fingers to rotate. Tap anything for details.';
 // How it works and About the data open as screens inside the menu, each with Back to menu and Go to the map
 const ab=$('about'),abB=$('wlAboutBody'),sb=$('setBody'),sbB=$('wlSetBody'),PG={wlHow:'wlHowBox',wlAbout:'wlAboutBox',wlSet:'wlSetBox'};let from=null;
 const page=id=>{const box=id&&PG[id];for(const k in PG)$(PG[k]).hidden=PG[k]!==box;$('wlMenu').hidden=!!box;w.classList.toggle('paged',!!box);
  if(box==='wlAboutBox'&&!abB.firstChild)[...ab.children].filter(e=>e.tagName==='DETAILS').forEach(e=>abB.appendChild(e));
  if(box!=='wlAboutBox')[...abB.children].forEach(e=>ab.appendChild(e));
  // Settings uses the same controls as the Settings panel on the map: they move into the menu page and back
  if(box==='wlSetBox'&&!sbB.firstChild)[...sb.children].forEach(e=>sbB.appendChild(e));if(box!=='wlSetBox')[...sbB.children].forEach(e=>sb.appendChild(e));
  w.scrollTop=0;if(box){from=id;requestAnimationFrame(()=>$(box).querySelector('h3').focus({preventScroll:true}))}else if(from){const f=$(from);from=null;requestAnimationFrame(()=>f.focus())}};
 const close=then=>{if(w.hidden)return;stopOpeningFrame();page(null);w.hidden=true;bg.forEach(e=>e.inert=false);try{localStorage.setItem('gbmap.welcome','1');}catch(e){}
  if(then)then();else{hint();const m=typeof LITE!=='undefined'&&LITE.on?$('lite'):$('c');m.focus({preventScroll:true})}};
 $('wlGo').onclick=()=>close();$('wlTv').onclick=()=>close(()=>tvOpen(true));$('wlTour').onclick=()=>close(()=>tourStart(0));
 $('wlHow').onclick=()=>page('wlHow');$('wlAbout').onclick=()=>page('wlAbout');$('wlSet').onclick=()=>page('wlSet');w.querySelectorAll('.wlBack').forEach(b=>b.onclick=()=>page(null));w.querySelectorAll('.wlMap').forEach(b=>b.onclick=()=>close());page(null);
 w.onkeydown=e=>{
  // Menu navigation must not pan the map or start a search behind it.
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();if(w.classList.contains('paged'))page(null);else close();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){const m=[...w.querySelectorAll('.wlmenu button')],i=m.indexOf(document.activeElement);if(i>=0){e.preventDefault();m[(i+(e.key==='ArrowDown'?1:m.length-1))%m.length].focus()}return}
  if(e.key==='Tab'){const f=[...w.querySelectorAll('button,summary,a[href],input,select')].filter(e=>e.offsetParent!==null),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}};
 // the lighter-map suggestion waits until the menu closes, so it never covers the menu
 {const la=$('liteAsk');if(la&&!la.hidden&&typeof LITE!=='undefined'){la.hidden=true;LITE.asked=false;setTimeout(liteOffer,4e3)}}
 bg.forEach(e=>e.inert=true);w.hidden=false;w.scrollTop=0;requestAnimationFrame(()=>$('wlGo').focus());return true}

// the ☰ button on the map opens a small menu: back to the main menu, Settings, About
function hamUI(){const b=$('menuBtn'),m=$('hamMenu'),items=()=>[...m.querySelectorAll('[role=menuitem]')].filter(el=>el.offsetWidth);
 const place=()=>{const r=b.getBoundingClientRect();m.style.left=Math.max(8,r.right-m.offsetWidth)+'px';m.style.top=(r.bottom+6)+'px'};
 const show=(o,focus=true)=>{if(o===!m.hidden)return;m.hidden=!o;b.setAttribute('aria-expanded',o);if(o){m.scrollTop=0;place();if(focus)items()[0].focus()}else if(m.contains(document.activeElement))b.focus({preventScroll:true})};
 bindSheetSwipe(m,()=>show(false));
 b.onclick=()=>{if(!tourOpen())closeEnergy();for(const p of PANELS)if(!$(p).hidden)toggle(p,false);show(m.hidden)};
 b.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();show(true)}};
 m.onkeydown=e=>{const it=items(),i=it.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();show(false)}
  else if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();
   const two=it.length>2&&it[1].offsetTop===it[2].offsetTop;
   const step=two&&(e.key==='ArrowDown'||e.key==='ArrowUp')?2:1;
   const next=e.key==='ArrowDown'||e.key==='ArrowRight'?(i===0?1:i+step):(i===0?it.length-1:Math.max(0,i-step));
   it[next>=it.length?0:next].focus();
  }
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();it[e.key==='Home'?0:it.length-1].focus()}
  else if(e.key==='Tab')show(false,false)};
 const pick=f=>()=>{m.hidden=true;b.setAttribute('aria-expanded',false);f()};
 $('hmWind').onclick=pick(()=>toggle('wpanel',true));
 $('hmText').onclick=pick(()=>tvOpen(true,b));
 $('hmScen').onclick=pick(showScenarios);
 $('hmShare').onclick=pick(()=>{b.focus();share()});
 $('hmMain').onclick=pick(()=>welcome(true));$('hmTour').onclick=pick(()=>{tourStart(0);TOUR.ret=b});$('hmHelp').onclick=pick(()=>{lastFocus=b;toggle('help',true)});$('hmSet').onclick=pick(()=>{lastFocus=b;toggle('settings',true)});$('hmAbout').onclick=pick(()=>{lastFocus=b;toggle('about',true)});
 document.addEventListener('pointerdown',e=>{if(!m.hidden&&!m.contains(e.target)&&!b.contains(e.target))show(false,false)},true);
 addEventListener('resize',()=>{if(!m.hidden)place()})
 // Esc closes whichever panel holds the focus
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;const p=PANELS.find(p=>!$(p).hidden&&$(p).contains(document.activeElement));if(p){e.preventDefault();toggle(p,false)}})}

// phones, and the folded top card: search sits behind an icon, so the map gets the space
function searchClear(){$('hud').classList.remove('srch');$('qBtn').setAttribute('aria-expanded',false)}
function searchToggle(o){const h=$('hud'),b=$('qBtn');o=o??!h.classList.contains('srch');h.classList.toggle('srch',o);b.setAttribute('aria-expanded',o);if(o)$('q').focus();else if(document.activeElement===$('q'))b.focus()}
function scenOpen(o){$('scen').hidden=!o;$('scenBtn').setAttribute('aria-expanded',o)}
function buildUI(){setupPins();cardUI();buildExplorer();buildControlIcons();
 // the big focus frame round the map (and the ring on the menu's first button) is for keyboard users: hidden while someone is using touch or a mouse
 {const b=document.body.classList;b.toggle('ptr',matchMedia('(pointer:coarse)').matches);addEventListener('pointerdown',()=>b.add('ptr'),true);addEventListener('keydown',()=>b.remove('ptr'),true)}
 document.querySelectorAll('.cyr').forEach(e=>e.textContent=new Date().getFullYear()); // Elexon's licence asks for the year in its credit
 $('scenBtn').onclick=()=>scenOpen($('scen').hidden);$('hudLive').onclick=()=>{$('scen').querySelector('[data-s=live]').click();$('hudMin').focus()};
 $('scen').innerHTML=Object.entries(SCEN).map(([k,s])=>`<button data-s="${k}">${s.label}</button>`).join('');
 $('scen').onclick=e=>{const k=e.target.closest('button')?.dataset.s;if(!k)return;state.scen=k;state.wind=SCEN[k].wind;state.demand=SCEN[k].demand;syncUI();update();setMood(SCEN[k].mood);skyChip()};
 $('types').innerHTML=Object.entries(TYPES).map(([k,t])=>{const S=SITES.filter(s=>s.t===k),cap=S.reduce((a,s)=>a+s.mw,0),nm=SHORT[k]||t.name;
  return`<button class="chip" data-t="${k}" aria-pressed="true" style="--c:${t.c}" title="${t.name}: ${S.length} ${S.length===1?'site':'sites'}">${fuelBadge(k)}<span>${nm}<small>${gw(cap)} GW</small></span></button>`}).join('');
 $('types').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.t;state.f[k]=state.f[k]?0:1;applyFilters();syncUI();snap()};
 document.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{for(const k in TYPES)state.f[k]=+b.dataset.all;applyFilters();syncUI();snap()});
 $('ltypes').innerHTML=[['oh','Overhead lines','On pylons'],['ug','Underground cables','Cities, wind, solar, batteries'],['ss','Subsea cables','HVDC, wind farms, Europe']].map(([k,n,d])=>`<button class="chip" data-l="${k}" aria-pressed="true"><span class="sw ${k}"></span><span>${n}<small>${d}</small></span></button>`).join('');
 $('ltypes').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.l;state.lf[k]=state.lf[k]?0:1;applyFilters();syncUI();snap()};
 tabs();
 {const c=new THREE.Color();$('heatGrad').style.background=`linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(f=>'#'+loadColor(f,c).getHexString()).join(',')})`}
 $('heat').onchange=e=>{state.heat=e.target.checked;paintLines();syncUI();snap()};
 $('wind').oninput=e=>{state.wind=+e.target.value;syncUI();update()};
 $('dem').oninput=e=>{state.demand=+e.target.value;syncUI();update()};
 $('lblMode').onchange=e=>{state.labels=e.target.value;snap()};
 $('flowT').onchange=e=>{state.flow=e.target.checked;snap()};
 $('tilt').onchange=e=>{state.tilt=e.target.checked;snap()};
 $('qMode').onchange=e=>{setQuality(e.target.value);snap()};
 radios($('todSeg'),TOD_OPTS,state.tod,setTod,true);radios($('wxGrid'),WX_OPTS,state.wx,setWx,true);
 $('hudMin').onclick=()=>{state.ui.hud=!state.ui.hud;searchClear();if(!mob()&&innerHeight>500)try{localStorage.setItem('gbmap.hud',state.ui.hud?'1':'0')}catch(e){}syncUI();snap()};$('barMin').onclick=()=>{state.ui.bar=!state.ui.bar;syncUI();snap()};
 $('mixTap').onclick=()=>mixOpen();$('mixTap').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mixOpen()}};
 $('cardMin').onclick=()=>{const m=$('card').classList.toggle('min');$('cardMin').textContent=m?'▾':'▴';$('cardMin').setAttribute('aria-expanded',!m)};
 $('cardFly').onclick=cardFly;
 $('layersBtn').onclick=()=>toggle('layers');hamUI();{const v=`Version ${APPVER}`,cl='https://github.com/adnanr34/gb-power-map/blob/main/CHANGELOG.md';$('wlVer').textContent=v+'.';$('aboutVer').innerHTML=`${v}. <a href="${cl}" target="_blank" rel="noopener">What’s changed</a>`}$('skyBtn').onclick=()=>toggle('sky');windUI();imexUI();tourUI();
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>toggle(b.dataset.close,false));
 $('scrim').onclick=()=>PANELS.forEach(p=>toggle(p,false));
 PANELS.forEach(p=>{sheetDrag($(p));bindSheetSwipe($(p),()=>toggle(p,false))});
 addEventListener('resize',()=>{syncSheet();for(const p of PANELS)if(!$(p).hidden)p==='icpanel'?placeIC():placePanel(p)});
 // search
 buildSearch();const q=$('q');
 q.addEventListener('input',runSearch);q.addEventListener('focus',runSearch);
 q.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==q)closeResults()},120));
 q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();if($('results').hidden)runSearch();else moveAct(1)}else if(e.key==='ArrowUp'){e.preventDefault();moveAct(-1)}
  else if(e.key==='Enter'){e.preventDefault();choose(act>=0?act:0)}else if(e.key==='Escape'){e.preventDefault();if(q.value){q.value='';runSearch()}else{closeResults();q.blur()}}});
 $('results').addEventListener('pointerdown',e=>{const li=e.target.closest('[role=option]');if(li){e.preventDefault();choose(+li.dataset.i)}});
 $('qClear').onclick=()=>{q.value='';q.focus();runSearch()};
 addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();for(const p of PANELS)if(!$(p).hidden)toggle(p,false);if(tight())searchToggle(true);else q.focus()}});
 $('qBtn').onclick=()=>searchToggle();q.addEventListener('blur',()=>{if(tight()&&!q.value)setTimeout(()=>{const a=document.activeElement;if(a!==q&&!$('results').contains(a)&&a!==$('qBtn'))searchToggle(false)},250)});q.addEventListener('keydown',e=>{if(e.key==='Escape'&&tight()&&!q.value)searchToggle(false)});
 setInterval(skyChip,30e3);if(!welcome())hint();
}
function syncUI(){document.querySelectorAll('#scen button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===state.scen));
 $('whatif').hidden=state.scen==='live';$('hud').classList.toggle('min',!state.ui.hud);
 $('hudWhat').hidden=state.ui.hud||state.scen==='live';$('hudWhat').firstChild.textContent='Scenario: '+SCEN[state.scen].label;
 $('wind').value=state.wind;$('windv').textContent=state.wind+'%';$('dem').value=state.demand;$('demv').textContent=state.demand.toFixed(1)+' GW';
 document.querySelectorAll('#types .chip').forEach(b=>b.setAttribute('aria-pressed',!!state.f[b.dataset.t]));document.querySelectorAll('#ltypes .chip').forEach(b=>b.setAttribute('aria-pressed',!!state.lf[b.dataset.l]));
 $('hudBody').hidden=!state.ui.hud&&!$('experiments').open;$('hudMin').textContent=state.ui.hud?'▴':'▾';$('hudMin').setAttribute('aria-expanded',state.ui.hud);$('hudMin').setAttribute('aria-label',state.ui.hud?'Collapse panel':'Expand panel');
 $('bar').classList.toggle('min',!state.ui.bar);$('barMin').textContent=state.ui.bar?'▾':'▴ Stats';$('barMin').setAttribute('aria-expanded',state.ui.bar);$('barMin').setAttribute('aria-label',state.ui.bar?'Collapse stats':'Show stats');
 $('tilt').checked=state.tilt;$('qMode').value=state.quality||'auto';$('lblMode').value=state.labels;$('flowT').checked=state.flow;$('heat').checked=state.heat;$('heatKey').hidden=!state.heat;
 markRadios($('todSeg'),state.tod);markRadios($('wxGrid'),state.wx);skyChip();
 $('liveDot').className=state.scen==='live'&&$('live').className==='on'?'on':'';$('liveDot').title=state.scen==='live'?'Live data':''}

// The menu now looks directly onto the map. Keep wind figures in How it works.
function menuWind(){const el=$('wlWind');if(!el)return;if(!R.byType){el.textContent='';return}const w=Math.max(0,R.byType.off||0)+Math.max(0,R.byType.on||0),gen=order.reduce((a,k)=>a+Math.max(0,R.byType[k]||0),0)||1;
 el.textContent=gw(w)+' GW from wind · '+Math.round(w/gen*100)+'% of GB supply · '+readingTime()}

// Match the opening composition to the shape of the screen. Once the visitor
// leaves the title, resizing or returning to the menu must preserve their camera.
const portraitOpening=matchMedia('(orientation: portrait)');
function frameOpening(){
 if(!$('welcome').hidden&&!LITE.on){
  linkView({v:portraitOpening.matches?'15,26,147,43,55':'-7,23,140,-26,58'});
 }
}
function stopOpeningFrame(){
 portraitOpening.removeEventListener('change',frameOpening);
}
function openingView(){
 if($('welcome').hidden||LITE.on)return homeView();
 frameOpening();
 portraitOpening.addEventListener('change',frameOpening);
}

// Explore only. Keep the canvases in charge of gestures, including pinch and drag.
let pinLayer,nearby,groups=[],points=[],pinKey='',pinTime=0;
// one button for each place, made once and kept: adding, removing or refilling elements while the map moves makes the browser restyle the page
const pinEls=new Map();let pinShown=[];
// Reserve space for controls before placing labels or markers. Measured again only when one of them changes size, and now and then in case one has moved.
let boxes=null,boxTime=0,boxWatch=null;
function mapObstacles(){
 if(boxes&&performance.now()-boxTime<450)return boxes;
 const els=[...document.querySelectorAll('#hud,#bar,#magnify button,#hint,#card,#rp,#settings,#layers,#qbox,#menuBtn,#nearer,#further')];
 if(!boxWatch){
  const stale=()=>{boxes=null;pinKey='';LITE.dirty=true};
  addEventListener('resize',stale);boxWatch=true;
  if(window.ResizeObserver){const o=new ResizeObserver(stale);for(const e of els)o.observe(e)}
 }
 boxTime=performance.now();
 return boxes=els.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)
  .map(r=>[r.left-4,r.top-4,r.right+4,r.bottom+4]);
}
const retired=p=>p.data.site?.status==='closed'?1:0;
// working places first, then closed stations, then lines and cables
const pinRank=p=>p.data.line?2:retired(p);
const byRank=(a,b)=>pinRank(a)-pinRank(b);
// a pylon for overhead lines, two joined dots for buried and undersea cables
const PYLON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21L11 3h2l4 18M5 8h14M7 13h10M8.5 17l7-4M15.5 17l-7-4"/></svg>';
const JOINED='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6.5 17.5l11-11"/><circle cx="5.5" cy="18.5" r="2.6" fill="currentColor"/><circle cx="18.5" cy="5.5" r="2.6" fill="currentColor"/></svg>';
const lineArt=p=>'<span class="lsym" aria-hidden="true" style="--tone:'+p.color+'">'+(p.over?PYLON:JOINED)+'</span>';
function pinPoints(){
 const out=[];
 function add(data,name,kind,color,x,y,z,priority,size,over){
  const [a,b,ok]=tXY([x,y,z]);
  if(ok&&a>=0&&b>=0&&a<innerWidth&&b<innerHeight)
   out.push({data,name,kind,color,x:a,y:b,at:[x,y,z],priority,size,over});
 }
 for(const s of SITES)if(state.f[s.t]){
  const v=Math.abs(s.out||0);
  add({site:s},s.name,TYPES[s.t].name,TYPES[s.t].c,s.x,(s.group?.position.y||0)+.2,s.z,v,Math.round(clamp(Math.sqrt(v)*.9,14,34)));
 }
 for(const c of CITIES)if(state.labels!=='off')
  add({city:c},c[0],'City','#f2c14e',c.x,groundY(c.x,c.z)+.2,c.z,c[3]*130,12);
 for(const l of lines){
  const p=l.parts.filter(p=>p.vis&&p.xz).sort((a,b)=>b.xz.length-a.xz.length)[0];
  if(!p)continue;
  const [x,z]=p.xz[Math.floor(p.xz.length/2)];
  add({line:l},lnName(l),l.kv==='HVDC'?'HVDC link':l.kv+' kV line','#'+STYLE[p.style].c.toString(16).padStart(6,'0'),x,groundY(x,z)+.2,z,80,20,p.style==='oh');
 }
 return out.sort((a,b)=>byRank(a,b)||b.priority-a.priority);
}
function pinDistance(p,x,y){return Math.hypot(p.x-x,p.y-y)}
const movePin=(b,g)=>{b.style.translate=g.x+'px '+g.y+'px'};
// write to the page only what has changed
function putPin(b,k,v,write){if(b._was[k]!==v){b._was[k]=v;write(v)}}
function pinButton(g){
 const o=pinObject(g);let b=pinEls.get(o);
 if(!b){
  b=document.createElement('button');b.className='ap';b._was={};
  b.onclick=()=>openPins(b._pin.items,true);
  pinEls.set(o,b);pinLayer.append(b);
 }
 return b;
}
function drawPins(now){
 if(!pinLayer)return;
 const active=!TV.open&&$('pinToggle').checked&&!tourOpen()&&$('welcome').hidden;
 const key=[active,LITE.on,innerWidth,innerHeight,...(LITE.on?Object.values(LITE.V):camera.matrixWorld.elements)].join(',');
 const since=performance.now()-pinTime;
 if(key===pinKey&&since<450)return;
 // While the map moves, pins slide with their places and are grouped afresh about seven times a second.
 // A tap (now), a keyboard user's highlighted pin and anything that resets pinKey get the new groups at once.
 if(!now&&active&&pinKey&&since<140&&groups.length&&pinRing.hidden&&pinKey.startsWith([active,LITE.on,innerWidth,innerHeight].join(','))){
  // work out every place first, then move them all: reading the page between moves makes the browser restyle it for each pin
  for(const g of groups)[g.x,g.y]=tXY(g.at);
  groups.forEach((g,i)=>movePin(pinShown[i],g));
  return;
 }
 pinTime=performance.now();pinKey=key;
 points=active?pinPoints():[];groups=[];
 const coarse=matchMedia('(pointer:coarse)').matches;
 const zoom=LITE.on?800/LITE.V.s:camera.position.distanceTo(controls.target);
 // Use the same distance in both projections. Leave selection geometry alone.
 const distance=LITE.on?innerHeight/(2*LITE.V.s*Math.tan(camera.fov*Math.PI/360)):zoom;
 pinLayer.classList.toggle('overview',distance>=55);
 const spacing=(coarse?41:35)+clamp((zoom-45)/12,0,4);
 // Keep the miniature's existing labels clear. A covered object remains
 // selectable by proximity even when it cannot host a visible marker.
 const exclusions=active?mapObstacles().concat(LITE.on?LITE.labels||[]:placed):[];
 const covered=p=>p.x<15||p.y<19||p.x>innerWidth-20||p.y>innerHeight-15||
  (exclusions.some(([l,t,r,b])=>p.x+20>l&&p.x-15<r&&p.y+15>t&&p.y-19<b));
 // Every place near a marker joins its list, however many there are: the list scrolls.
 const nearest=p=>{
  let best,d=spacing;
  for(const g of groups){const r=pinDistance(g,p.x,p.y);if(r<d){best=g;d=r}}
  return best;
 };
 const deferred=[];
 for(const p of points){
  if(covered(p)){deferred.push(p);continue}
  const g=nearest(p);
  if(g)g.items.push(p);else groups.push({...p,items:[p]});
 }
 for(const p of deferred)nearest(p)?.items.push(p);
 for(const g of groups){
  g.items.sort((a,b)=>byRank(a,b)||pinDistance(a,g.x,g.y)-pinDistance(b,g.x,g.y));
  // a covered place that joined a line's pin gives it its symbol; the pin stays where it can be seen
  const [p]=g.items;
  if(g.data.line&&!p.data.line)Object.assign(g,{data:p.data,name:p.name,kind:p.kind,color:p.color,size:p.size});
 }
 const current=pinLayer.contains(document.activeElement)?document.activeElement._pin:null;
 pinShown=groups.map((g,i)=>{
  const b=pinButton(g),n=g.items.length,s=g.data.site;
  b._pin=g;movePin(b,g);
  putPin(b,'tab',i===0?0:-1,v=>b.tabIndex=v);
  putPin(b,'size',g.size,v=>b.style.setProperty('--size',v+'px'));
  putPin(b,'tone',g.color,v=>b.style.setProperty('--tone',v));
  // the count is always there, hidden when there's only one place
  putPin(b,'art',s?fuelBadge(s.t):g.data.line?lineArt(g):'<span class="spot"></span>',v=>{b.innerHTML=v+'<b>1</b>';b._was.n=0;b._was.idle=false});
  // a working station that's making almost nothing goes pale
  putPin(b,'idle',!!s&&s.status!=='closed'&&Math.abs(s.out||0)<20,v=>b.firstChild.classList.toggle('idle',v));
  putPin(b,'n',n,v=>{const c=b.lastChild;c.firstChild.data=v;c.style.visibility=v>1?'':'hidden'});
  putPin(b,'fade',(retired(g)||s?.status==='build')&&n===1?'.7':'1',v=>b.style.opacity=v);
  putPin(b,'label',g.name+(n>1?', '+n+' nearby. Choose a place':'')+'. Arrows move between groups. Type to find a place or line.',v=>b.setAttribute('aria-label',v));
  putPin(b,'off',false,()=>b.style.visibility='');
  return b;
 });
 const used=new Set(pinShown);
 for(const b of pinEls.values())if(!used.has(b))putPin(b,'off',true,()=>b.style.visibility='hidden');
 if(current&&!nearby.open){
  const match=pinShown.find(el=>pinObject(el._pin)===pinObject(current));
  if(match){if(match!==document.activeElement)match.focus({preventScroll:true});showPin(match._pin)}
  else if(!selected)restorePin(current);
  else{
   // its place has joined a neighbour's pin, which takes over the highlight
   const host=pinShown.find(el=>el._pin.items.some(q=>pinObject(q)===pinObject(current)));
   (host||mapCanvas()).focus({preventScroll:true});if(host)showPin(host._pin);
  }
 }
 if(document.activeElement===returnPin){
  const point=points.find(q=>pinObject(q)===pinObject(returnPin._pin));
  if(point){returnPin._pin=point;showPin(point)}else mapCanvas().focus({preventScroll:true});
 }
}
function pinChoices(x,y,touch){
 drawPins(true);
 // Hit the painted symbol or its count before searching nearby objects.
 // Other map taps still reach objects that have no marker.
 for(const button of pinShown){
  const g=button._pin;
  if(g.items.length<2 || pinDistance(g,x,y)>32)continue;
  const badge=button.lastChild.getBoundingClientRect();
  if(pinDistance(g,x,y)<=g.size/2+2 ||
     (x>=badge.left-2&&x<=badge.right+2&&y>=badge.top-2&&y<=badge.bottom+2))
   return [...new Set([...g.items,...points.filter(p=>pinDistance(p,x,y)<=6)])];// and a neighbour that the count covers
 }
 const radius=touch?24:14;
 const rank=list=>list.map(p=>[p,pinDistance(p,x,y)]).filter(a=>a[1]<=radius).sort((a,b)=>a[1]-b[1]);
 const nearest=rank(points);
 if(!nearest.length)return [];
 const [,d]=nearest[0];
 // A precise hit on an isolated object needs no confirmation. For
 // less precise gestures keep competitors within the uncertainty band.
 const margin=touch?6:2.5;
 const limit=Math.max(d+margin,touch?12:6);
 const candidates=nearest.filter(a=>a[1]<=limit).map(a=>a[0]);
 // Include working neighbours when a closed site is within the hit band.
 if(candidates.some(retired))for(const [p] of nearest)
  if(p.data.site&&!retired(p))candidates.push(p);
 return [...new Set(candidates)].sort(byRank);
}
function cityChoices(c,e){
 const list=pinChoices(e.clientX,e.clientY,e.pointerType==='touch');
 const city=points.find(p=>p.data.city===c);
 if(!city||!list.length)return [];
 return [...new Set([...list,city])].sort(byRank);
}
function openPins(items,keyboard=false){
 function choose(p){if(keyboard)keyboardCard(p);else select(p.data)}
 if(items.length===1){choose(items[0]);return}
 nearby.innerHTML='<header><strong>Choose a place <span></span></strong><button aria-label="Close">×</button></header><div class="places"></div><div class="scrollHint" hidden></div>';
 nearby.querySelector('strong span').textContent=items.length;
 nearby.querySelector('button').onclick=()=>nearby.close();
 const list=nearby.querySelector('.places'),hint=nearby.querySelector('.scrollHint');
 for(const [i,p] of items.entries()){
  // lines sit under their own heading when places come before them
  if(i&&p.data.line&&!items[i-1].data.line){
   const h=document.createElement('h3');h.textContent='Power lines and cables';list.append(h);
  }
  const b=document.createElement('button');
  b.innerHTML=(p.data.site?fuelBadge(p.data.site.t):p.data.line?lineArt(p):'<i style="--tone:'+p.color+'"></i>')+'<span>'+esc(p.name)+'<small>'+esc(p.kind)+(retired(p)?' · Closed':'')+'</small></span>';
  b.onclick=()=>{nearby.close();choose(p)};
  list.append(b);
 }
 function updateHint(){
  const end=list.scrollHeight-list.clientHeight;
  hint.hidden=end<=1;
  hint.textContent=list.scrollTop>=end-1?'↑ Scroll back':'Scroll for more ↓';
 }
 const observer=new ResizeObserver(updateHint);
 nearby.addEventListener('close',()=>observer.disconnect(),{once:true});
 list.onscroll=updateHint;
 nearby.showModal();
 observer.observe(list);
 updateHint();
}
// The list opens under the finger. The click that follows this tap mustn't press a row,
// and a quick second tap in the same spot is a double-tap: it closes the list and zooms, as it does elsewhere on the map.
function guardMenu(e,t0,at){
 const abort=new AbortController(),opts={capture:true,signal:abort.signal},touch=e.pointerType==='touch';
 const stop=event=>{event.preventDefault();event.stopImmediatePropagation()};
 let twice=false;
 document.addEventListener('pointerdown',event=>{
  if(twice||performance.now()-t0>350||Math.hypot(event.clientX-e.clientX,event.clientY-e.clientY)>24){abort.abort();return}
  twice=true;stop(event);nearby.close();
  if(LITE.on)LITE.cv.dispatchEvent(new MouseEvent('dblclick',{clientX:e.clientX,clientY:e.clientY}));
  else flyTo(at[0],at[2],Math.max(15,camera.position.distanceTo(controls.target)*.5));
 },opts);
 for(const k of ['click','dblclick'])document.addEventListener(k,event=>{
  if(!event.isTrusted||!event.detail||(!touch&&!twice))return;
  stop(event);
 },opts);
 setTimeout(()=>abort.abort(),650);
}
function adaptiveTap(e){
 const items=pinChoices(e.clientX,e.clientY,e.pointerType!=='mouse');
 if(!items.length)return false;
 // a tap on a substation's own yard, clear of the painted pins, is for the substation
 if(!LITE.on&&!groups.some(g=>pinDistance(g,e.clientX,e.clientY)<=g.size/2+4)&&pick(e.clientX,e.clientY,0)?.node)return false;
 openPins(items);
 if(items.length>1)guardMenu(e,performance.now(),items[0].at);
 return true;
}
function setupPins(){
 pinLayer=document.createElement('div');pinLayer.id='pinLayer';
 $('labels').before(pinLayer);
 nearby=document.createElement('dialog');nearby.id='nearby';nearby.setAttribute('aria-label','Choose a place');document.body.append(nearby);
 nearby.onkeydown=e=>e.stopPropagation();
 nearby.onpointerdown=e=>{if(e.target===nearby)nearby.close()};
 const t=$('pinToggle');
 try{t.checked=localStorage.getItem('gbmap.pins')!=='0'}catch{}
 t.onchange=()=>{drawPins();try{localStorage.setItem('gbmap.pins',t.checked?'1':'0')}catch{}};
 setupMapKeys();
 let hot;
 const cue=document.createElement('div');cue.id='pinCue';cue.hidden=true;document.body.appendChild(cue);
 function clearCue(){hot?.classList.remove('hot');cue.hidden=true}
 addEventListener('pointermove',e=>{
  clearCue();
  if(e.pointerType!=='mouse'||e.buttons||!$('pinToggle').checked||tourOpen())return;
  const c=e.target._pinCity;
  if(!c&&![canvas,$('lite')].includes(e.target))return;
  const list=c?cityChoices(c,e):pinChoices(e.clientX,e.clientY,false);
  if(!list.length)return;
  hot=pinShown[groups.findIndex(g=>g.items.includes(list[0]))];
  hot?.classList.add('hot');
  cue.textContent=(list.length>1?'Choose · ':'')+list[0].name+(list.length>1?' +'+(list.length-1):'');
  cue.hidden=false;
  cue.style.left=clamp(e.clientX+12,6,innerWidth-cue.offsetWidth-6)+'px';
  cue.style.top=(e.clientY>75?e.clientY-cue.offsetHeight-13:e.clientY+16)+'px';
 });
 for(const k of ['pointerdown','keydown','wheel','blur','resize'])addEventListener(k,clearCue,true);
 document.addEventListener('mouseleave',clearCue);
 function frame(){requestAnimationFrame(frame);drawPins()}
 requestAnimationFrame(frame);
}

// A single map tab stop, directional group navigation and direct lookup.
let keyOrigin=null,returnPin,pinName,pinRing;
const mapCanvas=()=>LITE.on?LITE.cv:canvas;
const pinObject=p=>p.data.site||p.data.city||p.data.line;
function keyboardCard(p){
 keyOrigin=p;select(p.data);
 if(!$('card').hidden)$('close').focus({preventScroll:true});
}
function restorePin(p){
 const q=points.find(a=>pinObject(a)===pinObject(p));
 if(!q||!$('pinToggle').checked){mapCanvas().focus({preventScroll:true});return}
 returnPin.hidden=false;returnPin._pin=q;
 returnPin.setAttribute('aria-label',q.name+'. Enter reopens card. Arrows browse groups. Type to find.');
 returnPin.focus({preventScroll:true});showPin(q);
}
function showPin(p){
 if(!p)return;
 pinName.textContent=p.name+(p.items?.length>1?' · '+p.items.length+' choices':'');
 pinRing.style.left=p.x+'px';pinRing.style.top=p.y+'px';
 pinName.classList.toggle('below',p.y<110);
 pinName.hidden=pinRing.hidden=false;
}
function setupMapKeys(){
 pinName=document.createElement('div');pinName.id='keyName';
 pinRing=document.createElement('div');pinRing.id='keyRing';
 returnPin=document.createElement('button');returnPin.id='keyReturn';returnPin.tabIndex=-1;returnPin.hidden=true;
 returnPin.onclick=()=>{if(returnPin._pin)keyboardCard(returnPin._pin)};
 // Keep the invoking control available while the modal owns focus.
 function retireReturn(){
  if(document.activeElement!==returnPin&&!find.open){
   returnPin.hidden=true;returnPin._pin=null;
  }
 }
 returnPin.onblur=()=>requestAnimationFrame(retireReturn);
 pinLayer.after(returnPin);
 document.body.append(pinName,pinRing);pinName.hidden=pinRing.hidden=true;
 const find=document.createElement('dialog');find.id='pinFind';
 find.setAttribute('aria-label','Find on this map');
 find.innerHTML='<header><label for="pinQuery">Find on this map</label><button aria-label="Close">×</button></header><input id="pinQuery" type="search" placeholder="Source, city or line" autocomplete="off"><p role="status"></p><section></section>';
 document.body.append(find);
 const input=find.querySelector('input'),list=find.querySelector('section');
 find.querySelector('button').onclick=()=>find.close();
 find.onclose=retireReturn;
 function results(){
  const term=input.value.trim().toLowerCase();
  const matches=points.filter(p=>p.name.toLowerCase().includes(term))
   .sort((a,b)=>retired(a)-retired(b)||Number(b.name.toLowerCase()===term)-Number(a.name.toLowerCase()===term)||a.name.localeCompare(b.name));
  list.replaceChildren();
  find.querySelector('p').textContent=matches.length?matches.length+' in view · Enter opens first result':'No matches in view';
  for(const p of matches){
   const b=document.createElement('button');
   b.textContent=p.name+' · '+p.kind+(retired(p)?' · Closed':'');
   b.onclick=()=>{find.close();keyboardCard(p)};
   list.append(b);
  }
 }
 input.oninput=results;
 find.onkeydown=e=>{
  e.stopPropagation();
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();find.close();return}
  if(e.key==='Enter'&&e.target===input){e.preventDefault();list.firstChild?.click();return}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();
   (e.key==='ArrowDown'?(e.target===input?list.firstChild:e.target.nextElementSibling):e.target===input?list.lastChild:e.target.previousElementSibling||input)?.focus();
  }
 };
 function move(e){
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!$('pinToggle').checked||tourOpen()||!points.length)return;
  const p=e.target._pin;
  // / opens the main search and + and - zoom, here as everywhere on the map; anything else typed on a pin looks for a place
  if(p&&e.key.length===1&&!' /+-=_'.includes(e.key)){
   e.preventDefault();e.stopPropagation();input.value=e.key;
   results();find.showModal();input.focus();return;
  }
  if(!p||!e.key.startsWith('Arrow'))return;
  e.preventDefault();e.stopPropagation();
  const horizontal=/Right|Left/.test(e.key),sign=/Left|Up/.test(e.key)?-1:1;
  const options=pinShown.filter(b=>b!==e.target);
  function cost(b){
   const dx=b._pin.x-p.x,dy=b._pin.y-p.y;
   const forward=sign*(horizontal?dx:dy),side=Math.abs(horizontal?dy:dx);
   return (forward>1?forward:10000+forward)+side*2;
  }
  options.sort((a,b)=>cost(a)-cost(b))[0]?.focus({preventScroll:true});
 }
 for(const el of [pinLayer,returnPin,canvas,$('lite')]){
  el.addEventListener('keydown',move);
  el.addEventListener('focusin',e=>{if(e.target._pin)showPin(e.target._pin)});
  el.addEventListener('focusout',()=>{pinName.hidden=pinRing.hidden=true});
 }
}
