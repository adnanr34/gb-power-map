/* ---------- live imports and exports: stats button, panel with every link, 24-hour chart, live country labels ---------- */
const IMEX={h:null,st:'idle',at:0,lbl:[]};
const icSites=()=>SITES.filter(s=>s.t==='ic');
const icCodes=()=>[...new Set(icSites().flatMap(s=>s.codes||[]))];
// cables to the same country share one label
const icByCountry=()=>Object.values(icSites().reduce((a,s)=>((a[s.country]=a[s.country]||[]).push(s),a),{}));
const icWord=v=>Math.abs(v)<20?'idle':v>0?'importing':'exporting';
function placeIC(){const p=$('icpanel'),b=$('icpanelBtn');if(mob()||!b){p.style.left=p.style.bottom='';return}
 const r=b.getBoundingClientRect();p.style.left=clamp(r.left-8,12,innerWidth-372)+'px';p.style.bottom=(innerHeight-Math.min(r.top,($('bar')||b).getBoundingClientRect().top)+10)+'px'}
// live text on the country labels out at sea, from the other country's side: "France: sending 2.1 GW"
function icLabels(){for(const[S,L]of IMEX.lbl){const s=S[0],v=S.reduce((a,s)=>a+(s.out||0),0),t=Math.abs(v)<20?`${s.country}: idle`:`${s.country}: ${v>0?'sending':'receiving'} ${gw(Math.abs(v))} GW`;
  L.el.classList.toggle('idle',Math.abs(v)<20);if(L.el.textContent!==t){L.el.textContent=t;L.w=0;L.el.title=`${S.filter(s=>s.status!=='build'&&s.status!=='closed').map(s=>s.name).join(', ')||s.name}: ${v>=20?'Britain is importing':v<=-20?'Britain is exporting':'no power flowing'}`}}}
// net imports over the last 24 hours (MW every 5 minutes) from whichever history is to hand
// the freshest of: the replay's history, our own fetch, the hourly saved snapshot, the copy built into the page
function icSeries(){const C0=icCodes(),end=H=>H.t0+(H.n-1)*H.step;
 const H=[HIST.H,IMEX.h,LIVE.hist,SNAP.hist].filter(H=>H&&H.n&&H.f&&C0.some(c=>H.f[c])).sort((a,b)=>end(b)-end(a))[0];if(!H)return null;
 wsKeep(H);const C=C0.filter(c=>H.f[c]),v=[];for(let i=0;i<H.n;i++)v.push(C.reduce((a,c)=>a+(natOne(c,H.t0+i*H.step)||0),0));return{t0:H.t0,step:H.step,v,end:end(H)}}
async function icHist(){if(IMEX.st==='loading'||Date.now()-IMEX.at<5*60e3)return;IMEX.st='loading';IMEX.at=Date.now();
 try{const iso=d=>new Date(d).toISOString().slice(0,16)+'Z',t1=Math.floor(Date.now()/3e5)*3e5,t0=t1-24*36e5;
  const r=await fetch(`${API}/datasets/FUELINST/stream?publishDateTimeFrom=${iso(t0)}&publishDateTimeTo=${iso(t1+3e5)}&${icCodes().map(c=>'fuelType='+c).join('&')}`);if(!r.ok)throw new Error('HTTP '+r.status);
  const F=histFuel(await r.json(),t0,t1);if(F.n<12)throw new Error('no history');IMEX.h=F;IMEX.st='idle';storeShow()}
 catch(e){IMEX.st='failed'}icPanel()}
function icChart(){const S=icSeries();if(!S)return`<p class="note">${IMEX.st==='loading'?'Loading the last 24 hours…':'The last 24 hours aren’t available right now.'}</p>`;
 const W=300,H=96,n=S.v.length,up=Math.max(300,...S.v),dn=Math.max(300,...S.v.map(v=>-v)),z=Math.round(clamp(H*up/(up+dn),H*.25,H*.75)),y=v=>v>=0?z-v/up*(z-4):z-v/dn*(H-4-z),x=i=>i/(n-1||1)*W;
 const pts=S.v.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' '),area=`0,${z} ${pts} ${W},${z}`;
 const hi=S.v.indexOf(Math.max(...S.v)),lo=S.v.indexOf(Math.min(...S.v)),tm=i=>ukTime(new Date(S.t0+i*S.step).toISOString());
 let mk='';if(VIEW){const i=Math.round((Date.parse(VIEW.at)-S.t0)/S.step);if(i>=0&&i<n)mk=`<line x1="${x(i)}" x2="${x(i)}" y1="0" y2="${H}" stroke="currentColor" stroke-opacity=".55" stroke-dasharray="3 3"/>`}
 const sum=S.v[hi]>20&&S.v[lo]<-20?`Most imported: ${gw(S.v[hi])} GW at ${tm(hi)}. Most exported: ${gw(-S.v[lo])} GW at ${tm(lo)}.`:S.v[lo]>=-20?`Britain imported all day, most at ${tm(hi)} (${gw(S.v[hi])} GW).`:`Britain exported all day, most at ${tm(lo)} (${gw(-S.v[lo])} GW).`;
 return`<figure class="icfig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net imports over the last 24 hours. ${sum}">
  <defs><clipPath id="icUp"><rect width="${W}" height="${z}"/></clipPath><clipPath id="icDn"><rect y="${z}" width="${W}" height="${H-z}"/></clipPath></defs>
  <polygon points="${area}" fill="#4b8fd6" fill-opacity=".4" clip-path="url(#icUp)"/><polygon points="${area}" fill="#e98b3a" fill-opacity=".45" clip-path="url(#icDn)"/>
  <polyline points="${pts}" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4"/><line x1="0" x2="${W}" y1="${z}" y2="${z}" stroke="currentColor" stroke-opacity=".3"/>${mk}
  <text x="4" y="11" class="ict">↑ into Britain</text><text x="4" y="${H-4}" class="ict">↓ out of Britain</text></svg>
  <figcaption><span>${tm(0)}</span><span>${Date.now()-S.end<45*60e3?'Net flow, last 24 hours':'Saved: 24 hours to '+ukTime(new Date(S.end).toISOString(),true)}</span><span>${tm(n-1)}</span></figcaption></figure><p class="note">${sum}</p>`}
function icPanel(){const el=$('icBody');if(!el||$('icpanel').hidden||!R.byType)return;
 const S=icSites(),net=R.ic||0,live=state.scen==='live',dem=Math.max(1,R.demand||1),by={};
 for(const s of S)by[s.country]=(by[s.country]||0)+(s.out||0);
 const from=Object.keys(by).filter(k=>by[k]>=20).sort((a,b)=>by[b]-by[a]),to=Object.keys(by).filter(k=>by[k]<=-20).sort((a,b)=>by[a]-by[b]);
 const list=(a,f)=>a.map(k=>`${esc(k)} ${gw(Math.abs(by[k]))} GW`).join(', ');
 const when=live?(isPast()?'at '+dataAt():'right now'):'in this what-if';
 const rows=S.slice().sort((a,b)=>(b.out||0)-(a.out||0)).map(s=>{const v=s.out||0,f=clamp(Math.abs(v)/s.mw,0,1),w=(f*50).toFixed(1);
  return`<li><span class="icn">${esc(s.name)}<small>${esc(s.country)} · ${gw(s.mw)} GW cable</small></span><span class="icbar" aria-hidden="true"><i class="${v<0?'ex':'im'}" style="${v<0?'right:50%':'left:50%'};width:${w}%"></i></span><b>${Math.abs(v)<20?'Idle':`${gw(Math.abs(v))} GW ${v>0?'in':'out'}`}<small>${Math.round(f*100)}% of capacity</small></b></li>`}).join('');
 el.innerHTML=`<div class="wtop"><div><p class="wbig">${gw(Math.abs(net))} <small>GW</small></p><p class="wsub">${Math.abs(net)<20?'Imports and exports balance':net>0?`Britain is importing ${when}`:`Britain is exporting ${when}`}${net>=20?`, about ${Math.round(net/dem*100)}% of the power in use`:''}.</p></div></div>
  ${from.length?`<p class="icby"><span>Importing from</span> ${list(from)}</p>`:''}${to.length?`<p class="icby"><span>Exporting to</span> ${list(to)}</p>`:''}
  <ul class="icl" aria-label="Each link">${rows}</ul>
  <p class="ickey"><span><i class="ex"></i>out of Britain</span><span><i class="im"></i>into Britain</span></p>
  ${live?icChart():'<p class="note">This what-if sets the flows to show an example. Switch back to Live for the real flows and the last 24 hours.</p>'}
  <p class="note">Undersea cables link Britain with mainland Europe and Ireland. Power flows towards whichever side wants it more at that moment, which mostly means the side where it costs more. So Britain tends to import when its own wind is light and demand is high, and export when it’s windy. Norway’s power is mostly hydro and France’s mostly nuclear. ${live?'Flows are from Elexon, updated every 5 minutes.':''}</p>`;
 const Z=live&&icSeries();if(live&&(!Z||Date.now()-Z.end>30*60e3))icHist()}
function imexUI(){$('icpanelBtn').onclick=()=>toggle('icpanel');addEventListener('resize',()=>{if(!$('icpanel').hidden)placeIC()})}
