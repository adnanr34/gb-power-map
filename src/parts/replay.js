/* ---------- 24-hour replay: the grid as it was at any 5-minute step over the last day ---------- */
let VIEW=null;const HIST={st:'idle',H:null,src:null,err:null};
// sun height over the middle of GB at a UTC time (degrees)
function sunElUTC(d){const doy=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,dc=23.44*DEG2*Math.sin(2*Math.PI*(284+doy)/365),la=54.5*DEG2,B=2*Math.PI*(doy-81)/364,
 eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),H=(d.getUTCHours()+d.getUTCMinutes()/60+eq/60-2.5/15-12)*15*DEG2;
 return Math.asin(Math.sin(la)*Math.sin(dc)+Math.cos(la)*Math.cos(dc)*Math.cos(H))/DEG2}
const sunK=d=>Math.sin(Math.max(sunElUTC(d),0)*DEG2);
// Elexon's solar figure lags by a few hours: carry the last one forward scaled by how high the sun is now
function solarEst(L){const s=Math.max(0,+L.solar||0);if(!L.solarAt||!L.at)return s;const a=new Date(Date.parse(L.solarAt)+15*60e3),b=new Date(L.at);
 if(b-a<20*60e3)return s;const ka=sunK(a);return ka>.03?Math.round(s*Math.min(3,sunK(b)/ka)):0}
// compact history: {t0,step,f:{fuel:[...]},ws:{off|on|solar:[[ms,q]...]},u:{t0,step,ids,v:[[...]...]}|null}
function histFuel(rows,t0,t1){const step=3e5,N=Math.floor((t1-t0)/step)+1,f={};
 for(const r of rows){const i=Math.round((Date.parse(r.startTime)-t0)/step);if(i<0||i>=N)continue;(f[r.fuelType]=f[r.fuelType]||Array(N).fill(null))[i]=+r.generation}
 // drop steps no fuel reached (not yet published), then fill gaps from the step before
 let n=N;while(n>0&&!Object.values(f).some(a=>a[n-1]!=null))n--;
 for(const k in f){const a=f[k].slice(0,n);for(let i=0;i<n;i++)if(a[i]==null)a[i]=i?a[i-1]:0;f[k]=a}
 return{t0,step,f,n}}
function histWS(rows){const ws={off:[],on:[],solar:[]},K={'Wind Offshore':'off','Wind Onshore':'on','Solar':'solar'};
 for(const r of rows||[]){const k=K[r.psrType];if(k)ws[k].push([Date.parse(r.startTime)+9e5,+r.quantity])}
 for(const k in ws)ws[k].sort((a,b)=>a[0]-b[0]);return ws}
function histUnits(pn,bo,t0,n,step){const by={},add=(r,k)=>{const u=by[r.bmUnit]||(by[r.bmUnit]={p:[],b:[]});u[k].push([Date.parse(r.timeFrom),Date.parse(r.timeTo),r.levelFrom,r.levelTo,orderKey(r)])};
 for(const r of pn)add(r,'p');for(const r of bo)add(r,'b');
 const lv=(s,t)=>t>=s[0]&&t<=s[1]?s[2]+(s[3]-s[2])*(s[1]>s[0]?(t-s[0])/(s[1]-s[0]):0):null,ids=Object.keys(by),v=[];
 for(let i=0;i<n;i++){const t=t0+i*step,row=[];for(const id of ids){const U=by[id];let x=null,kk=-1;
   for(const s of U.p){const y=lv(s,t);if(y!=null){x=y;break}}
   for(const s of U.b){if(s[4]<=kk)continue;const y=lv(s,t);if(y!=null){x=y;kk=s[4]}}
   row.push(x==null?null:Math.round(x))}v.push(row)}
 return{t0,step,ids,v}}
async function fetchHist(onNat){const j=r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()},iso=d=>new Date(d).toISOString().slice(0,16)+'Z';
 const t1=Math.floor(Date.now()/3e5)*3e5,t0=t1-24*36e5;
 const[fi,ws]=await Promise.all([fetch(`${API}/datasets/FUELINST/stream?publishDateTimeFrom=${iso(t0)}&publishDateTimeTo=${iso(t1+3e5)}`).then(j),
  fetch(`${API}/generation/actual/per-type/wind-and-solar?from=${iso(t0-36e5)}&to=${iso(t1)}&format=json`).then(j).then(d=>d.data).catch(()=>[])]);
 const F=histFuel(fi,t0,t1);if(F.n<12)throw new Error('no history');
 const H={t0,step:F.step,f:F.f,n:F.n,ws:histWS(ws),u:null};onNat(H);
 // unit-level history (a few MB): physical notifications plus National Grid acceptances, sampled every 5 minutes
 // (instructions from before the day began can still be in force when it starts)
 try{const ids=[...new Set(Object.values(BMU).flat())];
  const get=(ds,back=0)=>Promise.all([...Array(Math.ceil(ids.length/70))].map((_,i)=>fetch(`${API}/datasets/${ds}/stream?from=${iso(t0-back)}&to=${iso(t1+3e5)}&${ids.slice(i*70,i*70+70).map(u=>'bmUnit='+encodeURIComponent(u)).join('&')}`).then(j))).then(a=>a.flat());
  const[pn,bo]=await Promise.all([get('PN'),get('BOALF',ORDERS_BACK).catch(()=>[])]);H.u=histUnits(pn,bo,t0,H.n,H.step)}catch(e){}
 return H}
// the map's data at history step i, in the same shape as a live snapshot
function frameAt(H,i){i=clamp(i,0,H.n-1);const t=H.t0+i*H.step,fuel={};for(const k in H.f)fuel[k]=H.f[k][i];
 const ip=(a,sun)=>{if(!a||!a.length)return null;if(t<=a[0][0])return a[0][1];const L=a[a.length-1];
  if(t>=L[0]){if(!sun)return L[1];const ka=sunK(new Date(L[0]));return ka>.03?Math.round(L[1]*Math.min(3,sunK(new Date(t))/ka)):0}
  let k=0;while(a[k+1][0]<t)k++;const[x0,y0]=a[k],[x1,y1]=a[k+1];return y0+(y1-y0)*(t-x0)/(x1-x0)};
 let units=null;const U=H.u;if(U&&U.v.length){const f=clamp((t-U.t0)/U.step,0,U.v.length-1),a=Math.floor(f),b=Math.min(a+1,U.v.length-1),w=f-a;units={};
  U.ids.forEach((id,k)=>{const x=U.v[a][k],y=U.v[b][k];if(x!=null||y!=null)units[id]=Math.round(x==null?y:y==null?x:x+(y-x)*w)})}
 const at=new Date(t).toISOString().slice(0,19)+'Z';
 return{at,fuel,off:ip(H.ws.off),on:ip(H.ws.on),solar:ip(H.ws.solar,true),solarAt:at,units,unitsAt:units?at:null,src:'Elexon BMRS',replay:true}}

/* replay bar */
const RP={i:0,play:null,raf:0};
function rpLabel(i){
 const H=HIST.H,t=new Date(H.t0+i*H.step);
 return t.toLocaleString('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' UK';
}
function rpSet(i,live){const H=HIST.H;if(!H)return;$('card').setAttribute('aria-live',live?'polite':'off');// a selected place isn't read out again at every step
 RP.i=clamp(i,0,H.n-1);const r=$('rpRange');r.value=RP.i;r.setAttribute('aria-valuetext',rpLabel(RP.i)+' time');
 VIEW=live?null:frameAt(H,RP.i);$('rpTime').textContent=live?readingTime():rpLabel(RP.i);$('rp').classList.toggle('past',!live);$('rpLive').disabled=!!live;
 if(!RP.raf)RP.raf=requestAnimationFrame(()=>{RP.raf=0;update();setMood();liveStatus();skyChip()})}
function rpStop(){if(RP.play){clearInterval(RP.play);RP.play=null}$('rpPlay').innerHTML=ICO_PLAY;$('rpPlay').setAttribute('aria-label','Play the last 24 hours')}
function rpToggle(){if(RP.play){rpStop();return}const H=HIST.H;if(!H)return;if(RP.i>=H.n-1||!VIEW)rpSet(0);
 $('rpPlay').innerHTML=ICO_PAUSE;$('rpPlay').setAttribute('aria-label','Pause');
 RP.play=setInterval(()=>{if(RP.i>=HIST.H.n-1){rpStop();rpSet(HIST.H.n-1,true);return}rpSet(RP.i+1)},matchMedia('(prefers-reduced-motion:reduce)').matches?400:160)}
function rpReady(H,src){HIST.H=H;HIST.src=src;HIST.st=H.u?'full':'nat';const r=$('rpRange');r.max=H.n-1;r.disabled=false;$('rpPlay').disabled=false;
 drawSpark();if(VIEW)rpSet(Math.min(RP.i,H.n-1));else{RP.i=H.n-1;r.value=RP.i;$('rpTime').textContent=readingTime()}rpNote()}
function rpNote(){const H=HIST.H,el=$('rpNote');if(!H){el.textContent=HIST.st==='loading'?'Loading the last 24 hours from Elexon…':'History isn\u2019t available right now.';return}
 const end=rpLabel(H.n-1);
 el.textContent=(HIST.src==='direct'?'Last 24 hours':'Saved history ending '+end)+(H.u?'':HIST.st==='nat'?' \u00b7 loading station detail\u2026':' \u00b7 national totals only')}
async function rpOpen(o){o=o??$('rp').hidden;$('rp').hidden=!o;$('rpBtn').setAttribute('aria-expanded',o);$('rpBtn').classList.toggle('on',o);
 if(!o){rpStop();if(VIEW)rpSet(RP.i,true);return}
 if(!state.ui.bar){state.ui.bar=true;syncUI()}
 if(HIST.H)drawSpark();
 const stale=HIST.src==='direct'&&HIST.H&&Date.now()-(HIST.H.t0+HIST.H.n*HIST.H.step)>20*60e3;
 if(HIST.st==='loading'||(HIST.H&&!stale))return;
 HIST.st='loading';$('rpRange').disabled=!HIST.H;$('rpPlay').disabled=!HIST.H;rpNote();
 try{const H=await fetchHist(H=>rpReady(H,'direct'));rpReady(H,'direct')}
 catch(e){const H=(LIVE.hist&&LIVE.hist.n)?LIVE.hist:SNAP.hist;if(H&&H.n){rpReady(H,'saved')}else{HIST.st='idle';rpNote()}}}
// a stacked strip of the national mix behind the slider, so peaks and troughs are visible before scrubbing
function drawSpark(c=$('rpSpark'),H=HIST.H){if(!H||!c.offsetWidth)return;const dpr=Math.min(2,devicePixelRatio||1),W=c.offsetWidth,Hh=c.offsetHeight;c.width=W*dpr;c.height=Hh*dpr;
 const x=c.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,Hh);
 const G=[['nuc',['NUCLEAR']],['bio',['BIOMASS']],['hyd',['NPSHYD','PS']],['off',['WIND']],['sol',null],['gas',['CCGT','OCGT']],['ic',Object.keys(H.f).filter(k=>/^INT/.test(k))]];
 const tot=[],layers=G.map(()=>[]);let mx=1;for(let i=0;i<H.n;i++){const fr=frameAt({...H,u:null},i);let s=0;
  G.forEach(([k,fs],j)=>{const v=Math.max(0,fs?fs.reduce((a,f)=>a+(+fr.fuel[f]||0),0):+fr.solar||0);s+=v;layers[j].push(s)});tot.push(s);mx=Math.max(mx,s)}
 const X=i=>H.n>1?i/(H.n-1)*W:0,Y=v=>Hh-v/mx*(Hh-2);
 x.globalAlpha=.8;for(let j=0;j<G.length;j++){x.beginPath();for(let i=0;i<H.n;i++)x.lineTo(X(i),Y(layers[j][i]));for(let i=H.n-1;i>=0;i--)x.lineTo(X(i),j?Y(layers[j-1][i]):Hh);x.closePath();x.fillStyle=TYPES[G[j][0]].c;x.fill()}
 x.globalAlpha=1}
const ICO_PLAY='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>',
 ICO_PAUSE='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke-width="3.2"/></svg>';
function buildReplay(){$('rpPlay').innerHTML=ICO_PLAY;$('rpBtn').onclick=()=>rpOpen();$('rpPlay').onclick=rpToggle;$('rpLive').onclick=()=>{rpStop();if(HIST.H)rpSet(HIST.H.n-1,true)};
 const r=$('rpRange');r.oninput=()=>{rpStop();rpSet(+r.value)};$('rpClose').onclick=()=>{rpOpen(false);$('rpBtn').focus()};
 addEventListener('resize',()=>{if(!$('rp').hidden)drawSpark()})}
// replay only makes sense on the live scenario
function rpSync(){const live=state.scen==='live';$('rpBtn').hidden=!live;if(!live&&!$('rp').hidden)rpOpen(false)}
