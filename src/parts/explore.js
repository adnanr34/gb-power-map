// Exploration uses the existing map, fuel symbols, data and sheet controls.
// The journey retains its own controls and camera choreography.
function fuelBadge(k){
 const base=k==='off'?'M3 20q2 2 4 0t4 0t4 0t4 0':k==='on'?'M3 21l9-3 9 3':'';
 const art=base?MIXI(k).replace('</svg>',`<path d="${base}" fill="none" stroke-width="1.7"/></svg>`):MIXI(k);
 return `<span aria-hidden="true" class="fuel fuel-${k}" style="--fuel:${META[k].c};--pen:${mixInk(META[k].c)}">${art}</span>`;
}
function readingTime(s){
 if(state.scen!=='live')return 'Simulation';
 const d=VIEW||LIVE;
 if(!d)return 'Loading';
 const date=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Europe/London'});
 const status=VIEW?'Replay':liveSrc!=='direct'?'Saved':Date.now()-Date.parse(d.at)>=NOW_FOR?'Latest':'Live';
 const at=figAt(s);return status+' '+ukTime(at,date(at)!==date(Date.now()));
}
function renderDock(){
 if(!R.byType)return;
 const bt=R.byType,positive=k=>Math.max(0,bt[k]||0);
 const sorted=order.filter(k=>positive(k)>0).sort((a,b)=>positive(b)-positive(a));
 const total=sorted.reduce((n,k)=>n+positive(k),0);
 const wind=positive('on')+positive('off'),lead=sorted[0]||'oth',isWind=wind>=positive(lead);
 const name=isWind?'wind':lead==='ic'?'imports':lead==='hyd'?'hydro':META[lead].name.toLowerCase();
 const title=total?Math.round((isWind?wind:positive(lead))*100/total)+'% '+name:'GB supply';
 const symbol=isWind?fuelBadge('off'):fuelBadge(lead);

 $('glance').innerHTML=symbol+`<span><b>${title}</b><small>${readingTime()}</small></span>
  <span class="load"><b>${gw(R.demand)} GW</b><small>Demand</small></span>
  <span class="leaders">${sorted.slice(0,4).map(fuelBadge).join('')}</span>`;
 const sim=state.scen!=='live';
 $('quickReplay').textContent=sim?'Return to live':'24h replay';
 $('energyReplay').textContent=sim?'What if…':!$('rp').hidden?'Back to replay':'24h replay';
 $('goLive').textContent=sim||VIEW?'Return to live':liveSrc==='direct'?'Refresh data':'Try live data';
 $('extraStats').innerHTML=$('stats').innerHTML;
 $('moreNote').textContent=[$('headline').textContent,$('wash').hidden?'':$('wash').textContent,$('live').hidden?'':$('live').textContent].filter(Boolean).join(' ');
}
function energyRows(rows,v,gen,pc,low,ren,nm,f1){
 $('sourceTime').textContent=state.scen==='live'?readingTime()+' UK · Elexon':SCEN[state.scen].label+' · Simulation';
 $('energySum').innerHTML=`<b>${gw(gen)} GW supply</b><span>${f1(pc(low))}% low-carbon</span><span>${f1(pc(ren))}% renewable</span>`;
 $('sources').innerHTML=rows.filter(k=>v(k)>0).map(k=>{
  const p=pc(v(k));
  return `<li>${fuelBadge(k)}<strong>${nm(k)}</strong><span>${gw(v(k))} GW</span><b>${f1(p)}%</b>
   <div aria-hidden="true"><i style="width:${p}%;background:${META[k].c}"></i></div></li>`;
 }).join('');
}
let energyReturn=null;
function moreFigures(open){
 $('bar').classList.toggle('allData',open);
 $('moreTools').hidden=!open;
 $('allFigures').setAttribute('aria-expanded',open);
 $('allFigures').textContent=open?'‹ Back to summary':'All sources, flows and notes  ›';
 $('bar').scrollTop=0;
}
function openEnergy(e){
 for(const id of PANELS)if(!$(id).hidden)toggle(id,false);
 renderDock();energyReturn=e.currentTarget;
 $('energy').hidden=false;
 $('mixMore').hidden=false;
 $('glance').setAttribute('aria-expanded','true');
 $('openEnergy').setAttribute('aria-expanded','true');
 moreFigures(false);
 renderMix();
 $('fold').focus({preventScroll:true});
}
function closeEnergy(focus=false){
 if($('energy').hidden)return;
 $('energy').hidden=true;
 $('mixMore').hidden=true;
 moreFigures(false);
 $('glance').setAttribute('aria-expanded','false');
 $('openEnergy').setAttribute('aria-expanded','false');
 if(focus)energyReturn?.focus({preventScroll:true});
}
function showScenarios(){
 closeEnergy();
 const dialog=$('experiments');
 dialog.insertBefore($('hudBody'),$('expDone'));
 $('hudBody').hidden=false;
 scenOpen(true);
 dialog.showModal();dialog.scrollTop=0;
}
function setReading(open){
 const card=$('card');
 if(!open){card.classList.remove('notesOpen');const notes=$('cardBody').querySelector('details');if(notes)notes.open=false}
 card.classList.toggle('reading',open);
 card.scrollTop=0;
 $('siteDetails').setAttribute('aria-expanded',open);
 $('siteDetails').textContent=open?'Back':'Site details';
}
function siteSummary(){
 const s=selected,body=$('cardBody'),site=s?.t&&s.mw!==undefined;
 const name=body.querySelector('h2')?.textContent||s.name||'Selection';
 const type=body.querySelector('.ct')?.textContent||'Region';
 const values=body.querySelectorAll('.kv b');
 let info='';
 if(site){
  const label=state.scen!=='live'?'simulated':s.t==='ic'?'':s.units?'declared':'estimated';
  info=s.status&&['closed','build'].includes(s.status)?stName[s.status]:
   [values[1]?.textContent,label].filter(Boolean).join(' ');
  info=offNow(s)||info;
  info+=' · '+fmt(s.mw)+' MW capacity';
 }
 $('siteLabel').innerHTML=`<div>${site?fuelBadge(s.t):''}<div><small><span>${esc(type)}</span><span> · </span><span>${readingTime(site?s:null)}</span></small><h2>${esc(name)}</h2></div></div>${info?'<strong>'+esc(info)+'</strong>':''}`;
 if(!tourOpen()){
  for(const [id,label] of [['cardFly','Focus on '+name],['cardShare','Share '+name]]){
   $(id).setAttribute('aria-label',label);$(id).title=label;
  }
 }
 $('siteDetails').textContent=$('card').classList.contains('reading')?'Back':site?'Site details':'Details';
 $('findNode').hidden=!(site&&NI[s.n]);
 if(site&&!tourOpen()){
  // Preserve the actual glossary, unit definitions and link metadata.
  const rows=body.querySelectorAll('.kv'),output=rows[1];
  const notes=document.createElement('details');
  notes.innerHTML='<summary>How it works and data sources</summary>';
  notes.open=$('card').classList.contains('notesOpen');
  notes.ontoggle=()=>{if(notes.isConnected)$('card').classList.toggle('notesOpen',notes.open)};
  if(output)output.firstElementChild.textContent=state.scen!=='live'?'Simulated output':s.t==='ic'?'Flow':s.units?'Declared output':'Estimated output';
  for(const p of body.querySelectorAll('p.mute')){
   if(p.textContent.startsWith('Live from Elexon'))p.textContent=p.textContent.replace('Live from','From');
   if(p.textContent.startsWith('Live flow'))p.textContent='Flow on this link from Elexon.';
  }
  for(const child of [...body.children])if(child!==rows[0]&&child!==output&&!child.matches('h2,.ct'))notes.append(child);
  body.append(notes);
 }
}
// Retain the camera only for automatic framing. A visitor's own move wins.
let beforeFocus=null;
function rememberMap(){
 if(tourOpen()||beforeFocus)return;
 beforeFocus=LITE.on?{lite:{...LITE.V}}:{pos:camera.position.clone(),target:controls.target.clone()};
}
function leaveSite(){
 const saved=beforeFocus;
 beforeFocus=null;
 if(!saved||tourOpen())return;
 if(LITE.on&&saved.lite){Object.assign(LITE.V,saved.lite);LITE.dirty=true}
 if(!LITE.on&&saved.pos){
  tween={t:RM()?1:0,ft:controls.target.clone(),fp:camera.position.clone(),tt:saved.target,tp:saved.pos};
 }
}
// Keep the compact replay subject inside the uncovered map, including after rotation.
let replayFitFrame=0;
function queueReplayFit(){
 cancelAnimationFrame(replayFitFrame);
 if(!$('rp').hidden&&selected&&!tourOpen())replayFitFrame=requestAnimationFrame(fitReplaySite);
}
function fitReplaySite(){
 const card=$('card'),line=selected?.a&&selected?.b;
 const s=line?{x:(selected.a.x+selected.b.x)/2,z:(selected.a.z+selected.b.z)/2}:selected;
 if(!s||s.x===undefined||tourOpen()||$('rp').hidden||!card.offsetWidth||card.classList.contains('reading'))return;
 if(innerWidth>700&&innerHeight>500)return;
 if(!LITE.on&&tween){queueReplayFit();return}
 const side=getComputedStyle(card).getPropertyValue('--side-replay').trim()==='1';
 const bar=$('bar').getBoundingClientRect();
 const top=$('hud').getBoundingClientRect().bottom,bottom=side?bar.top:card.getBoundingClientRect().top;
 const mid=side?bar.left+bar.width/2:innerWidth/2;
 if(bottom<=top)return;
 const height=line?2:selY(selected);
 const [x,y]=tXY([s.x,height,s.z]);
 const margin=Math.min(48,(bottom-top)/2);
 const fitsX=side?Math.abs(x-mid)<=Math.max(24,bar.width/2-104):x>=20&&x<=innerWidth-20;
 if(y>=top+margin&&y<=bottom-margin&&fitsX)return;
 const aim=(top+bottom)/2;
 if(LITE.on){
  rememberMap();
  LITE.V.x=s.x+(LITE.cv.clientWidth/2-mid)/LITE.V.s;LITE.V.z=s.z+(LITE.cv.clientHeight/2-aim)/LITE.V.s;
  liteClamp();LITE.dirty=true;pinKey='';
  return;
 }
 // Translate the camera and target equally. Intersect the desired screen ray
 // with the level of the selection so that angle and zoom stay fixed.
 const ray=new THREE.Raycaster();
 ray.setFromCamera({x:2*mid/innerWidth-1,y:1-2*aim/innerHeight},camera);
 const hit=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-height),new THREE.Vector3());
 if(!hit)return;
 const target=controls.target.clone();
 target.x=clamp(target.x+s.x-hit.x,-40,40);
 target.z=clamp(target.z+s.z-hit.z,-75,65);
 const delta=target.clone().sub(controls.target);
 if(delta.lengthSq()<1e-8)return;
 rememberMap();
 tween={t:RM()?1:0,dur:.32,ft:controls.target.clone(),fp:camera.position.clone(),tt:target,tp:camera.position.clone().add(delta)};
}
function fitSelection(){
 if(!selected||tourOpen()||selected.x===undefined)return;
 if(!$('rp').hidden&&(innerWidth<=700||innerHeight<=500)){queueReplayFit();return}
 if(LITE.on){
  const [,y]=liteS(selected.x,selected.z);
  if(y>$('card').getBoundingClientRect().top-24){
   rememberMap();LITE.V.x=selected.x;LITE.V.z=selected.z;liteClamp();LITE.dirty=true;
  }
  return;
 }
 if(tween)return;
 const p=new THREE.Vector3(selected.x,selected.y||0,selected.z).project(camera);
 const top=$('card').getBoundingClientRect().top;
 if((1-p.y)*innerHeight/2>top-24){
  rememberMap();
  flyTo(selected.x,selected.z,camera.position.distanceTo(controls.target),controls.getPolarAngle());
 }
}
function focusStation(s){
 rememberMap();
 const close=s.hero&&s.t!=='off';
 flyTo(s.x,s.z,close?(mob()?9:7):s.t==='off'?26:14,close ? .94 : .9);
}
function stepZoom(factor){
 beforeFocus=null;
 if(LITE.on){liteZoom(1/factor,innerWidth/2,innerHeight/2);return}
 tween=null;
 const off=camera.position.clone().sub(controls.target);
 camera.position.copy(controls.target).add(off.setLength(clamp(off.length()*factor,controls.minDistance,controls.maxDistance)));
 controls.update();
}
// Keep native scrolling until a vertical drag starts at the top of a sheet.
function bindSheetSwipe(el,dismiss){
 const mix=el.id==='bar',reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let drag=null,settle=null;
 function reset(){
  drag=null;
  el.style.removeProperty('translate');
 }
 el.addEventListener('touchstart',e=>{
  reset();
  if(dismiss&&(!mob()||e.target.closest('.grab')))return;
  if(e.touches.length!==1||tourOpen()||el.scrollTop>0||
     e.target.closest('input,select,textarea,#rp')||
     (mix&&$('energy').hidden&&!$('rp').hidden))return;
  const {clientX:x,clientY:y}=e.touches[0];
  const expanded=!!dismiss||(mix?!$('energy').hidden:el.classList.contains('reading'));
  drag={x,y,expanded,dy:0};
 },{passive:true});
 el.addEventListener('touchmove',e=>{
  if(!drag)return;
  if(!e.cancelable||e.touches.length!==1)return reset();
  const dx=e.touches[0].clientX-drag.x,dy=e.touches[0].clientY-drag.y;
  if(!drag.active){
   if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;
   if(Math.abs(dx)>=Math.abs(dy)||el.scrollTop>0||
      (dy<0&&drag.expanded)||(dy>0&&mix&&!drag.expanded))return reset();
   settle?.cancel();
   drag.active=true;
   drag.sign=Math.sign(dy);
  }
  e.preventDefault();
  drag.dy=drag.sign* Math.max(0,dy*drag.sign);
  // Resist lifting the compact card away from the bottom edge.
  drag.offset=drag.dy<0?Math.max(-48,drag.dy*.45):drag.dy;
  el.style.translate='0 '+drag.offset+'px';
 },{passive:false});
 el.addEventListener('touchcancel',reset);
 el.addEventListener('touchend',e=>{
  const swipe=drag;
  reset();
  if(!swipe?.active||tourOpen())return;
  if(e.cancelable)e.preventDefault(); // Don't also tap a button under the finger.
  const previous=el.getBoundingClientRect().top+swipe.offset;
  if(Math.abs(swipe.dy)>=32){
   if(swipe.dy<0){
    if(mix)$('openEnergy').click();
    else setReading(true);
   }else if(dismiss)dismiss();
   else if(mix)closeEnergy(true);
   else $('close').click();
  }
  if(!reduce.matches&&el.offsetHeight){
   const delta=previous-el.getBoundingClientRect().top;
   settle=el.animate([{translate:'0 '+delta+'px'},{translate:'0 0'}],
    {duration:190,easing:'ease-out'});
  }
 },{passive:false});
}

function buildExplorer(){
 const q=$('q'),dialog=$('experiments');
 $('brand').innerHTML=fuelBadge('off')+'What Powers the UK?';

 $('replayMix').onclick=openEnergy;
 $('expDone').onclick=()=>dialog.close();
 bindSheetSwipe(dialog,()=>dialog.close());
 $('hud').insertBefore($('qbox'),$('hud').querySelector('.row'));
 $('menuBtn').setAttribute('aria-label','Menu');


 const placeholder=()=>q.placeholder=innerWidth<355||matchMedia('(orientation: landscape) and (max-height: 500px)').matches||parseFloat(getComputedStyle(document.documentElement).fontSize)>20?'Search':mob()?'Town or station':'Find a town, station or substation';
 placeholder();addEventListener('resize',placeholder);
 q.addEventListener('focus',()=>{closeEnergy();for(const id of PANELS)if(!$(id).hidden)toggle(id,false)});
 addEventListener('resize',queueReplayFit);
 if(window.ResizeObserver){
  const ro=new ResizeObserver(queueReplayFit);
  ro.observe($('card'));ro.observe($('hud'));
 }
 const moved=()=>{cancelAnimationFrame(replayFitFrame);beforeFocus=null};
 controls.addEventListener('start',moved);
 for(const event of ['pointerdown','wheel'])$('lite').addEventListener(event,moved);
 addEventListener('keydown',e=>{if(!e.target.matches('input,select')&&/^(Arrow.+|[wasd+_=\-])$/i.test(e.key))moved()});
 $('nearer').onclick=()=>stepZoom(.75);
 $('further').onclick=()=>stepZoom(1/.75);
 for(const id of ['glance','openEnergy','siteMix'])$(id).onclick=openEnergy;
 $('fold').onclick=()=>closeEnergy(true);
 $('allFigures').onclick=()=>moreFigures($('moreTools').hidden);
 $('flows').onclick=()=>{closeEnergy(true);toggle('icpanel',true)};
 $('mixShare').onclick=share;
 $('cardFly').addEventListener('click',()=>{
  if(!$('card').classList.contains('reading')&&selected)queueReplayFit();
 });
 $('siteDetails').onclick=()=>setReading(!$('card').classList.contains('reading'));
 $('findNode').onclick=()=>{rememberMap();const node=NI[selected.n];select({node});cardFly();$('siteDetails').focus()};
 $('close').onclick=()=>{
  if(!$('rp').hidden&&!tourOpen()){expandReplay();return}
  const from=keyOrigin&&pinObject(keyOrigin)===selected?keyOrigin:null;
  keyOrigin=null;select(null);
  if(!from){mapCanvas().focus({preventScroll:true});return}
  requestAnimationFrame(()=>{pinKey='';drawPins();restorePin(from)});
 };
 dialog.onclose=()=>{$('hud').append($('hudBody'));scenOpen(false);syncUI();$('menuBtn').focus()};
 $('scen').addEventListener('click',e=>{if(!dialog.open)return;$('hudBody').hidden=false;if(e.target.closest('button')?.dataset.s==='live')dialog.close()});
 const backLive=()=>{rpOpen(false);$('scen').querySelector('[data-s=live]').click()};
 // The full controls, with Play: a selected place would shrink them to the slider. The map stays where it is.
 const fullReplay=()=>{if($('rp').hidden&&selected&&!tourOpen()){beforeFocus=null;keyOrigin=null;select(null)}rpOpen(true)};
 $('quickReplay').onclick=()=>state.scen!=='live'?backLive():$('rp').hidden?fullReplay():rpOpen(false);
 $('energyReplay').onclick=()=>{
  if(state.scen!=='live'){showScenarios();return}
  closeEnergy();fullReplay();$($('rpClose').getClientRects().length?'rpClose':'fullReplay').focus();
 };
 $('goLive').onclick=async()=>{
  if(VIEW||state.scen!=='live'){backLive();closeEnergy(true);return}
  const b=$('goLive');b.disabled=true;b.textContent='Checking…';
  try{await refreshLive()}finally{b.disabled=false;renderDock();toast(liveSrc==='direct'?readingTime():'Live unavailable · '+readingTime())}
 };
 $('rpClose').addEventListener('click',()=>{if(!tourOpen())requestAnimationFrame(()=>$(selected?'siteMix':'openEnergy').focus())});
 // The handle is optional. All sheet states have visible keyboard controls too.
 for(const id of ['bar','card']){
  const el=$(id);let startY=null;
  bindSheetSwipe(el);
  el.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch')return;
   if(tourOpen()||e.target.closest('button,input,a')||e.clientY-el.getBoundingClientRect().top>28)return;
   startY=e.clientY;el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointercancel',()=>startY=null);
  el.addEventListener('pointerup',e=>{
   if(startY===null)return;
   const dy=e.clientY-startY;startY=null;
   if(Math.abs(dy)<35)return;
   if(id==='bar'){if(dy>0)closeEnergy(true);else if($('energy').hidden)$('openEnergy').click()}
   else if(dy>0&&!el.classList.contains('reading'))$('close').click();
   else setReading(dy<0);
  });
 }
}

// Use the same symbols for menu entries and their destination headings.
function buildControlIcons(){
 const art={
  Tour:'M6 19h10a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h8m-3-3 3 3-3 3M6 17a2 2 0 1 0 .01 4A2 2 0 0 0 6 17',
  Wind:'M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-2-5M5 16h10a3 3 0 1 1-3 3',
  Scen:'M10 3h4m-4 0v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
  Text:'M3 5h18v14H3zM3 10h18M3 15h18M10 10v9',
  Share:'M12 15V3m-4 4 4-4 4 4M5 11H3v10h18V11h-2',
  Set:'M3 7h5m4 0h9M8 5h4v4H8zM3 17h10m4 0h4m-8-2h4v4h-4z',
  Help:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v-.2',
  About:'M4 4v16h17M9 16v-5m5 5V6m5 10V9',
  Main:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  Sky:'M2 18h20M5 21h14M6 15a6 6 0 0 1 12 0M12 3v3m-8 1 2 2m14-2-2 2M2 14h1m18 0h1',
  Layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  Link:'M3 8h17l-4-4m5 12H4l4 4'
 };
 const headings={windH:'Wind',expTitle:'Scen',setH:'Set',helpH:'Help',aboutH:'About',skyH:'Sky',layersH:'Layers',icH:'Link'};
 function mark(el,k){
  el.insertAdjacentHTML('afterbegin',`<svg class="mapSymbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${art[k]}"/></svg>`);
 }
 for(const [id,k] of Object.entries(headings))mark($(id),k);
 for(const el of $('hamMenu').querySelectorAll('button'))mark(el,el.id.slice(2));
}
