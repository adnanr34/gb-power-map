/* ---------- text view: every figure on the map as readable tables, for screen readers and anyone without 3D ---------- */
const TV_OFF=s=>s.status==='closed'||s.status==='build';
const TV={open:false,sort:'out',dir:-1,type:'all',q:'',last:null,t:0};
const TV_SRC=s=>{if(s.status==='closed')return'Closed';if(s.status==='build')return'Under construction';if(state.scen!=='live')return'Scenario estimate';
 if(s.t==='ic')return'Live link flow';if(s.units){const[a,n,r]=s.units;return`Declared (${a} of ${n} units running${r<n?`, ${n-r} not reported`:''})`}return noFig(s)?isPast()?'No figure for this time':'No figure just now':s.miss?'Estimated (its own figure didn’t arrive)':'Estimated'};
const TV_SUB=s=>s.sub==='ps'?'Pumped storage':s.t==='ic'?'Interconnector':TYPES[s.t].name;
function tvOut(s){if(s.status==='closed'||s.status==='build')return'None';if(noFig(s))return'No figure';const o=s.out||0;
 if(s.t==='ic')return o>=0?`${fmt(o)} MW in`:`${fmt(-o)} MW out`;if(s.sub==='ps'&&o<0)return`${fmt(-o)} MW pumping`;return`${fmt(o)} MW`}
function tvOpen(on,from){on=!!on;if(on===TV.open)return;TV.open=on;const el=$('tv');el.hidden=!on;
 // the rest of the page is inert while the text view is open, so keyboard and screen readers stay inside it
 for(const n of document.body.children)if(n!==el&&n.tagName!=='SCRIPT')n.inert=on;
 if(on){TV.back=from||document.activeElement;tvRender(true);$('tvH').focus()}else{if(TV.back&&document.contains(TV.back))TV.back.focus({preventScroll:true});else $('c').focus({preventScroll:true})}
 linkSync&&linkSync()}
function tvWhen(){if(state.scen!=='live')return`${esc(SCEN[state.scen].label)}: an example scenario with approximate figures (c. 2025), not live data.`;
 const at=VIEW?VIEW.at:LIVE.at;return`${VIEW?'Replaying':liveSrc==='direct'?'Live':'Latest saved'} figures for ${ukTime(at,new Date(at).toDateString()!==new Date().toDateString())} UK time.${VIEW?' Go back to the map and press Live on the replay bar to return to now.':liveSrc==='direct'?' Updates every 5 minutes.':' This copy can’t fetch new data itself.'}`}
function tvRender(full){if(!TV.open||!R.byType)return;
 if(full||!$('tvBody').firstChild){const bt=R.byType,v=k=>Math.max(0,bt[k]||0),gen=order.reduce((a,k)=>a+v(k),0)||1,windP=(v('off')+v('on'))/gen*100,ic=R.ic,n=ciNow();
  const ICS=SITES.filter(s=>s.t==='ic').sort((a,b)=>Math.abs(b.out||0)-Math.abs(a.out||0));
  const k=ciSlot(),reg=k>=0?CI.r[k].map((g,i)=>[CI_REG[i+1],g,CI_IDX[CI.ri[k][i]]||'']):[];
  $('tvBody').innerHTML=`
  <p class="tvwhen">${tvWhen()}</p>
  <p class="tvlead">${$('headline').innerHTML}</p>
  <h3 id="tvKey">Key figures</h3>
  <dl class="tvkv" aria-labelledby="tvKey">
   <div><dt>Demand</dt><dd>${gw(R.demand)} GW</dd></div>
   <div><dt>Wind share</dt><dd>${windP.toFixed(0)}% of generation</dd></div>
   <div><dt>${ic>=0?'Imports':'Exports'}</dt><dd>${gw(Math.abs(ic))} GW, net through interconnectors</dd></div>
   <div><dt>Scotland–England flow</dt><dd>${gw(Math.abs(R.b6))} GW ${R.b6>=0?'south to England':'north to Scotland'}${state.scen==='live'?' (modelled)':''}</dd></div>
   ${state.scen==='live'&&n?`<div><dt>Carbon intensity</dt><dd>${n.est?`About ${n.v} g CO₂ per kWh, rated ${CI_IDX[n.idx]}. This is our own estimate from the mix below, because ${CI_DOWN[0].toLowerCase()+CI_DOWN.slice(1)}.`:`${n.v} g CO₂ per kWh (GB average)${CI_IDX[n.idx]?`, rated ${CI_IDX[n.idx]}`:''}.`} ${ciAdvice(n)}</dd></div>`:''}
  </dl>
  <h3 id="tvMixH">Generation by source</h3>
  <div class="tvwrap" id="tvMixW" role="region" aria-labelledby="tvMixH" tabindex="0"><table>
   <thead><tr><th scope="col">Source</th><th scope="col" class="n">Output</th><th scope="col" class="n">Share</th></tr></thead>
   <tbody>${order.filter(k=>k!=='ic'&&v(k)>0).sort((a,b)=>v(b)-v(a)).map(k=>`<tr><th scope="row"><i class="sw" style="background:${META[k].c}" aria-hidden="true"></i>${esc(META[k].name)}</th><td class="n">${gw(v(k))} GW</td><td class="n">${(v(k)/gen*100).toFixed(0)}%</td></tr>`).join('')}
   ${noSol()?`<tr><th scope="row"><i class="sw" style="background:${META.sol.c}" aria-hidden="true"></i>Solar</th><td class="n">No figure</td><td class="n"></td></tr>`:''}
   ${v('ic')>0?`<tr><th scope="row"><i class="sw" style="background:${META.ic.c}" aria-hidden="true"></i>Imports (net)</th><td class="n">${gw(v('ic'))} GW</td><td class="n">${(v('ic')/gen*100).toFixed(0)}%</td></tr>`:''}</tbody>
   <tfoot><tr><th scope="row">Total supply</th><td class="n">${gw(gen)} GW</td><td class="n">100%</td></tr></tfoot></table></div>
  <h3 id="tvIcH">Interconnectors</h3>
  <div class="tvwrap" id="tvIcW" role="region" aria-labelledby="tvIcH" tabindex="0"><table>
   <thead><tr><th scope="col">Link</th><th scope="col">Country</th><th scope="col" class="n">Flow</th><th scope="col" class="n">Capacity</th></tr></thead>
   <tbody>${ICS.map(s=>`<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.country||'')}</td><td class="n">${s.status==='build'?'Not yet open':(s.out||0)>=0?`${fmt(s.out||0)} MW into GB`:`${fmt(-s.out)} MW out of GB`}</td><td class="n">${fmt(s.mw)} MW</td></tr>`).join('')}</tbody></table></div>
  ${state.scen==='live'?`<h3 id="tvCiH">Carbon intensity by region</h3>${reg.length?`
  <div class="tvwrap" id="tvCiW" role="region" aria-labelledby="tvCiH" tabindex="0"><table>
   <thead><tr><th scope="col">Region</th><th scope="col" class="n">g CO₂ per kWh</th><th scope="col">Level</th></tr></thead>
   <tbody>${reg.map(([nm,g,lv])=>`<tr><th scope="row"><i class="sw" style="background:${ciSwatch(g)}" aria-hidden="true"></i>${esc(nm)}</th><td class="n">${g}</td><td>${esc(lv)}</td></tr>`).join('')}</tbody></table></div>
  <p class="mute">${ciAsOf()?`Latest available half-hour: ${ciAsOf()} UK time (the Carbon Intensity API is running behind). `:''}Half-hourly regional estimates from the NESO Carbon Intensity API. Northern Ireland isn’t covered.</p>`:'<p class="mute">No regional figures: the Carbon Intensity service has none for this time.</p>'}`:''}
  <h3 id="tvStH">Power stations and wind farms</h3>
  <div class="tvctl" role="group" aria-label="Filter stations">
   <label>Type <select id="tvType"><option value="all">All types</option>${Object.keys(TYPES).filter(t=>t!=='ic'&&SITES.some(s=>s.t===t)).map(t=>`<option value="${t}"${TV.type===t?' selected':''}>${esc(TYPES[t].name)}</option>`).join('')}</select></label>
   <label>Name <input id="tvQ" type="search" value="${esc(TV.q)}" placeholder="Filter by name" autocomplete="off"></label></div>
  <p class="mute" id="tvCount" role="status"></p>
  <div class="tvwrap" id="tvStW" role="region" aria-labelledby="tvStH" tabindex="0"><table id="tvSt">
   <thead><tr>${[['name','Name',''],['type','Type',''],['mw','Capacity','n'],['out','Output','n'],['pct','Of capacity','n'],['src','Source','']].map(([k,l,c])=>`<th scope="col" class="${c}" aria-sort="${TV.sort===k?(TV.dir>0?'ascending':'descending'):'none'}"><button data-sort="${k}">${l}<span aria-hidden="true">${TV.sort===k?(TV.dir>0?' ▲':' ▼'):''}</span></button></th>`).join('')}</tr></thead>
   <tbody id="tvStB"></tbody></table></div>
  <p class="mute">Declared outputs are each unit’s own plan for this moment, sent to the grid operator and updated with any instruction it gives, from Elexon. They aren’t meter readings. A unit that isn’t reported may or may not be running. Estimated sites get a share worked out from the national total for their fuel or from similar stations. The national totals above are measured, except solar, which is estimated. Line flows on the map come from a simplified model.</p>
  <p class="mute">Contains BMRS data © Elexon Limited copyright and database right ${new Date().getFullYear()} (<a href="https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/" target="_blank" rel="noopener">licence</a>). Carbon intensity from the Carbon Intensity API (NESO, CC BY 4.0).</p>`;
  $('tvType').onchange=e=>{TV.type=e.target.value;tvRows()};$('tvQ').oninput=e=>{TV.q=e.target.value;tvRows()};
  $('tvSt').querySelector('thead').onclick=e=>{const b=e.target.closest('[data-sort]');if(!b)return;const k=b.dataset.sort;TV.dir=TV.sort===k?-TV.dir:(k==='name'||k==='type'||k==='src'?1:-1);TV.sort=k;tvRender(true);const nb=$('tvSt').querySelector(`[data-sort="${k}"]`);nb&&nb.focus()}}
 tvRows()}
function tvRows(){const q=TV.q.trim().toLowerCase(),pct=s=>s.mw?Math.abs(s.out||0)/s.mw:0;
 const L=SITES.filter(s=>s.t!=='ic'&&(TV.type==='all'||s.t===TV.type)&&(!q||s.name.toLowerCase().includes(q)));
 const key={name:s=>s.name,type:TV_SUB,mw:s=>s.mw,out:s=>TV_OFF(s)?-1:s.out||0,pct,src:TV_SRC}[TV.sort];
 L.sort((a,b)=>{const x=key(a),y=key(b);return(typeof x==='string'?x.localeCompare(y):x-y)*TV.dir||a.name.localeCompare(b.name)});
 $('tvStB').innerHTML=L.map(s=>`<tr><th scope="row">${esc(s.name)}</th><td>${esc(TV_SUB(s))}</td><td class="n">${fmt(s.mw)} MW</td><td class="n">${tvOut(s)}</td><td class="n">${TV_OFF(s)?'–':(pct(s)*100).toFixed(0)+'%'}</td><td>${esc(TV_SRC(s))}</td></tr>`).join('');
 $('tvCount').textContent=`${L.length} of ${SITES.filter(s=>s.t!=='ic').length} sites shown`}
// refresh with the map, at most twice a second, without moving focus or wiping what's typed in the filter
function tvSoon(){if(!TV.open)return;clearTimeout(TV.t);TV.t=setTimeout(()=>{const a=document.activeElement,inCtl=a&&(a.id==='tvQ'||a.id==='tvType'||a.closest&&a.closest('#tvSt thead'));if(inCtl){tvRows();return}const id=a&&a.id,sc=$('tv').scrollTop;tvRender(true);$('tv').scrollTop=sc;if(id&&$(id)&&document.activeElement!==$(id))$(id).focus({preventScroll:true})},500)}
function buildTV(){$('tvClose').onclick=()=>tvOpen(false);$('tvMenu').onclick=()=>{tvOpen(false);welcome(true)};
 for(const id of ['tvSkip','tvBtn','tvHelp'])$(id).onclick=e=>{e.preventDefault();const p=PANELS.find(p=>!$(p).hidden);if(p)toggle(p,false);tvOpen(true,e.currentTarget.id==='tvSkip'?$('c'):$('layersBtn'))};
 $('tv').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();tvOpen(false)}})}
