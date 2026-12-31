/* ---------- 24-hour replay: the grid as it was at any 5-minute step over the last day ---------- */
let VIEW=null;const HIST={st:'idle',H:null,src:null,err:null};
// sun height over the middle of GB at a UTC time (degrees)
function sunElUTC(d){const doy=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,dc=23.44*DEG2*Math.sin(2*Math.PI*(284+doy)/365),la=54.5*DEG2,B=2*Math.PI*(doy-81)/364,
 eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),H=(d.getUTCHours()+d.getUTCMinutes()/60+eq/60-2.5/15-12)*15*DEG2;
 return Math.asin(Math.sin(la)*Math.sin(dc)+Math.cos(la)*Math.cos(dc)*Math.cos(H))/DEG2}
const sunK=d=>Math.sin(Math.max(sunElUTC(d),0)*DEG2);
// Elexon's solar figure arrives about three hours late, so until then it's estimated from two things: the last reading, scaled by how high the sun
// has climbed since, and yesterday at the same time. The lower the sun was at the last reading, the less that reading says about now.
// a: readings [[ms at the middle of the half-hour, MW]...], oldest first. Tried on nine fortnights of 2026 (DATA_SOURCES.md)
// A later reading never fills in for an earlier time, unless it and the one before are at most two hours apart. null: nothing here says
const SUN_BACK=28*36e5,SUN_GAP=2*36e5,SUN_HALF=9e5;
function sunAt(a,t){
 const last=t=>{let k=-1;while(a[k+1]&&a[k+1][0]<=t)k++;return k},
  read=(t,edge)=>{const k=last(t),p=a[k],n=a[k+1];return p&&n&&n[0]-p[0]<=SUN_GAP?p[1]+(n[1]-p[1])*(t-p[0])/(n[0]-p[0]):p&&p[0]===t?p[1]:!p&&n&&n[0]-t<=edge?n[1]:null};
 if(!a||!a.length)return null;const v=read(t,SUN_HALF);if(v!=null)return Math.max(0,v);
 const L=a[last(t)];if(!L||t-L[0]>=SUN_BACK)return null;
 const y=read(t-864e5,36e5),ka=sunK(new Date(L[0])),k=sunK(new Date(t)),c=ka>0?L[1]*Math.min(3,k/ka):0;
 if(y==null)return t-L[0]<=SUN_HALF?Math.max(0,L[1]):ka>.03||k<=.03?Math.round(Math.max(0,c)):null;// a reading from first light says nothing about noon
 const w=clamp(Math.max(ka/.3,1-(t-L[0])/36e5),0,1);return Math.round(Math.max(0,w*c+(1-w)*y))}
// a number, or null for a blank: an empty answer isn't a zero
const num=v=>{const n=typeof v==='string'&&!v.trim()||v==null||typeof v==='boolean'?NaN:+v;return isFinite(n)?n:null};
/* Every half-hourly wind and solar reading this page has been given, from Elexon or the saved copy, in one place: WS.solar=[[ms at the middle of the half-hour, MW, ms when published]...],
   oldest first. The live view, the replay and the journey all read from it, so the same moment always gets the same answer, and changing where the national figures come from loses nothing.
   Elexon sometimes sends a half-hour again with a corrected figure: the one published last counts, whatever order they come in.
   One published before its half-hour was over can't be a measurement, so it's left out: in March and April 2026 Elexon sent 1,427 of those, with almost no wind, and corrected every one */
const WS={off:[],on:[],solar:[]},wsSeen=new WeakSet();
// two figures published at the same moment: the larger, so the order can't matter. The same for national figures, below
const wsMerge=(...S)=>{const m=new Map();for(const a of S)for(const[x,q,p]of a||[]){const v=num(q),at=+p||0,h=m.get(x);if(v!=null&&isFinite(x)&&!(at&&at<x+SUN_HALF)&&(!h||at>h[2]||at===h[2]&&v>h[1]))m.set(x,[x,Math.max(0,v),at])}return[...m.values()].sort((a,b)=>a[0]-b[0])};
/* The national figures (one for each fuel or cable, every 5 minutes) are kept the same way: NAT.CCGT = Map of 5-minute time -> [MW or null, ms when published]. null: Elexon sent a blank.
   A blank never replaces a figure, and never means zero. The figure before it stands in for up to 20 minutes; a later one never does.
   A moment counts as complete when every main source has a figure and no blank is left open. Only complete moments are shown, live or replayed: otherwise it's the last one before, with its own time.
   A smaller fuel or cable that Elexon stops listing at all counts as gone after those 20 minutes, so that a change to its list can't stop the map */
const NAT={},NAT_STEP=3e5,NAT_HOLD=4,NAT_MAIN=['CCGT','NUCLEAR','WIND'],natG=t=>Math.floor(t/NAT_STEP)*NAT_STEP;
const STORE={v:0,shown:0};// v goes up when the store learns something new, so the map knows to draw again
function natPut(f,ms,q,pub){const t=natG(ms),v=num(q),at=+pub||0;if(!isFinite(t))return;const m=NAT[f]||(NAT[f]=new Map()),h=m.get(t);
 if(v==null){if(!h){m.set(t,[null,at]);STORE.v++}return}
 if(!h||h[0]==null||at>h[1]||at===h[1]&&v>h[0]){m.set(t,[v,at]);if(!h||h[0]!==v)STORE.v++}}
const natRows=rows=>{for(const r of rows||[])natPut(r.fuelType,Date.parse(r.startTime),r.generation,Date.parse(r.publishTime))};
// one fuel at a time: its figure; null when Elexon sent a blank and there's none just before; undefined when it isn't listed
function natOne(f,t){const m=NAT[f];let v;if(m)for(let i=0,k=natG(t);i<=NAT_HOLD;i++,k-=NAT_STEP){const h=m.get(k);if(h){if(h[0]!=null)return h[0];v=null}}return v}
const natFull=t=>NAT_MAIN.some(f=>NAT[f]?.get(natG(t))?.[0]!=null)&&NAT_MAIN.every(f=>!NAT[f]||natOne(f,t)!=null)&&Object.keys(NAT).every(f=>natOne(f,t)!==null);
// the last complete moment at or before a time (null: none in the day before it)
function natWhen(t){if(natFull(t))return t;for(let i=1,k=natG(t);i<=288;i++)if(natFull(k-=NAT_STEP))return k;return null}
const natFuel=t=>{const o={};for(const f in NAT){const v=natOne(f,t);if(v!=null)o[f]=v}return o};
// a day of history without the steps before its first complete moment, or after its last. null: it has none
function histTrim(H){if(!H||!H.f)return null;wsKeep(H);let a=0,b=H.n-1;const ok=i=>natFull(H.t0+i*H.step);while(a<=b&&!ok(a))a++;while(b>a&&!ok(b))b--;if(a>b)return null;
 return a||b<H.n-1?{...H,t0:H.t0+a*H.step,n:b-a+1,f:Object.fromEntries(Object.entries(H.f).map(([k,v])=>[k,v.slice(a,b+1)]))}:H}
const isoS=t=>new Date(t).toISOString().slice(0,19)+'Z';
// a set of figures for time t whose national figures and wind split are looked up when they're read, so a correction from anywhere shows everywhere. kept: worked out from the store, so never put into it
const fromStore=(d,t)=>Object.defineProperties({...d,at:isoS(t),kept:true},{fuel:{get:()=>natFuel(t),enumerable:true},off:{get:()=>wsAt('off',t),enumerable:true},on:{get:()=>wsAt('on',t),enumerable:true}});
// remember all that a set of figures (live, saved or a day of history) says. A replayed moment is worked out from these, so it's never one of them. A wind reading without its own time is left out
function wsKeep(L){const id=L&&(L.ws||L);if(!L||L.replay||L.kept||wsSeen.has(id))return;wsSeen.add(id);const H=L.hist||(L.f?L:null),h=H&&H.ws||L.ws||{},one=(at,v,p)=>at?[[Date.parse(at)+SUN_HALF,v,p]]:0,was=JSON.stringify(WS),known=Date.parse(L.fetched)||0;// a saved copy holds what was newest when it was made
 WS.off=wsMerge(WS.off,h.off,one(L.offAt,L.off,L.offPub));WS.on=wsMerge(WS.on,h.on,one(L.onAt,L.on,L.onPub));WS.solar=wsMerge(WS.solar,h.solar,L.sun,one(L.solarAt,L.solar,L.solarPub));if(JSON.stringify(WS)!==was)STORE.v++;
 if(H&&H.f)for(const f in H.f){H.f[f].forEach((v,i)=>{if(v!=null)natPut(f,H.t0+i*H.step,v,known)});for(const i of H.b?.[f]||[])natPut(f,H.t0+i*H.step,null)}
 if(L.fuel&&L.at)for(const f in L.fuel)natPut(f,Date.parse(L.fuelAt?.[f]||L.at),L.fuel[f],known)}
// wind on land or at sea at a time, used only to share out the national wind figure. Between readings close together it's worked out; otherwise the last one stands for up to 28 hours
function wsAt(k,t){const a=WS[k];let i=-1;while(a[i+1]&&a[i+1][0]<=t)i++;const p=a[i],n=a[i+1];
 return p&&n&&n[0]-p[0]<=SUN_GAP?p[1]+(n[1]-p[1])*(t-p[0])/(n[0]-p[0]):p&&t-p[0]<SUN_BACK?p[1]:!p&&n&&n[0]-t<=SUN_HALF?n[1]:null}
// null: daylight, and nothing to go on. After dark it's zero either way
function sunOf(L){const t=Date.parse(L.at);wsKeep(L);const v=L.replay||L.solar!=null&&!L.solarAt&&!L.sun&&!L.hist?num(L.solar):sunAt(WS.solar,t);
 return v??(sunK(new Date(t))>0?null:0)}
const solarEst=L=>sunOf(L)??0;
// how much of a day's daylight has no solar figure: 'all', 'some' or ''. The chart can't show a gap by itself: it would look like none was made
function sunMiss(H){let n=0,d=0;wsKeep(H);for(let i=0;i<H.n;i++){const t=H.t0+i*H.step;if(sunK(new Date(t))>0){d++;if(sunAt(WS.solar,t)==null)n++}}return n&&n===d?'all':n?'some':''}
// compact history: {t0,step,f:{fuel:[...]},ws:{off|on|solar:[[ms,q]...]},u:{t0,step,ids,v:[[...]...]}|null}
function histFuel(rows,t0,t1){natRows(rows);const step=NAT_STEP,N=Math.floor((t1-t0)/step)+1,f={};
 for(const k of new Set(rows.map(r=>r.fuelType)))f[k]=Array.from({length:N},(_,i)=>NAT[k].get(natG(t0+i*step))?.[0]??null);
 // drop steps no fuel reached (not yet published). A null is a gap: natOne says what stands in for it
 let n=N;while(n>0&&!Object.values(f).some(a=>a[n-1]!=null))n--;
 for(const k in f)f[k]=f[k].slice(0,n);return{t0,step,f,n}}
function histWS(rows){const ws={off:[],on:[],solar:[]},K={'Wind Offshore':'off','Wind Onshore':'on','Solar':'solar'};
 for(const r of rows||[]){const k=K[r.psrType];if(k)ws[k].push([Date.parse(r.startTime)+9e5,r.quantity,Date.parse(r.publishTime)||0])}
 for(const k in ws)ws[k]=wsMerge(ws[k]);return ws}
function histUnits(pn,bo,t0,n,step){const by={},add=(r,k)=>{const u=by[r.bmUnit]||(by[r.bmUnit]={p:[],b:[]});u[k].push([Date.parse(r.timeFrom),Date.parse(r.timeTo),r.levelFrom,r.levelTo,orderKey(r)])};
 for(const r of pn)add(r,'p');for(const r of bo)add(r,'b');
 const lv=(s,t)=>t>=s[0]&&t<=s[1]?s[2]+(s[3]-s[2])*(s[1]>s[0]?(t-s[0])/(s[1]-s[0]):0):null,ids=Object.keys(by),v=[];
 for(let i=0;i<n;i++){const t=t0+i*step,row=[];for(const id of ids){const U=by[id];let x=null,kk=-1,pf=-1;
   for(const s of U.p){const y=lv(s,t);if(y!=null&&s[0]>=pf){x=y;pf=s[0]}}
   for(const s of U.b){if(s[4]<=kk)continue;const y=lv(s,t);if(y!=null){x=y;kk=s[4]}}
   row.push(x==null?null:Math.round(x))}v.push(row)}
 return{t0,step,ids,v}}
async function fetchHist(onNat){const j=r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()},iso=d=>new Date(d).toISOString().slice(0,16)+'Z',o=()=>giveUp(6e4);
 const t1=Math.floor(Date.now()/3e5)*3e5,t0=t1-24*36e5;
 const[fi,ws]=await Promise.all([fetch(`${API}/datasets/FUELINST/stream?publishDateTimeFrom=${iso(t0)}&publishDateTimeTo=${iso(t1+3e5)}`,o()).then(j),
  fetch(`${API}/generation/actual/per-type/wind-and-solar?from=${iso(t0-4*36e5)}&to=${iso(t1)}&format=json`,o()).then(j).then(d=>d.data).catch(()=>[])]);
 const F=histTrim({...histFuel(fi,t0,t1),ws:histWS(ws),u:null});if(!F||F.n<12)throw new Error('no history');
 const H={...F};await sunTopUp(t1);onNat(H);
 // unit-level history (a few MB): physical notifications plus National Grid acceptances, sampled every 5 minutes
 // (instructions from before the day began can still be in force when it starts)
 try{const{pn,bo,off}=await unitRows((ds,q)=>fetch(`${API}/datasets/${ds}/stream?from=${iso(t0-(ds==='PN'?0:ORDERS_BACK))}&to=${iso(t1+3e5)}&${q}`,o()).then(j));H.u={...histUnits(pn,bo,H.t0,H.n,H.step),off}}catch(e){}
 return H}
// the map's data at history step i, in the same shape as a live snapshot
function frameAt(H,i){wsKeep(H);i=clamp(i,0,H.n-1);let t=H.t0+i*H.step;t=natWhen(t)??t;
 // station figures: every five minutes when fetched here; half-hourly in the saved copy, plus one at its very end (U.end), with the steps between worked out.
 // Past the last figure it's held, and says its own time. A unit that sent nothing at the nearer figure has none here either
 let units=null,ut=t,filled=false;const U=H.u;if(U&&U.v.length){const n=U.v.length,m=U.end?n-1:n,a=clamp(Math.floor((t-U.t0)/U.step),0,m-1),b=a+1<m?a+1:n-1,ta=U.t0+a*U.step,tb=b===a?ta:b<m?ta+U.step:U.end,w=tb>ta?clamp((t-ta)/(tb-ta),0,1):0;
  units={};if(t>=tb)ut=tb;filled=w>0&&w<1;U.ids.forEach((id,k)=>{const x=U.v[a][k],y=U.v[b][k],v=x==null||y==null?w<.5?x:y:x+(y-x)*w;if(v!=null)units[id]=Math.round(v)})}
 return Object.defineProperty(fromStore({solarAt:isoS(t),units,unitsOff:U&&U.off,filled,unitsAt:units?isoS(ut):null,src:'Elexon BMRS',replay:true},t),'solar',{get:()=>sunAt(WS.solar,t),enumerable:true})}
// the store has learnt something: draw again if real figures are on show, whichever reader brought it
function storeShow(){if(STORE.v!==STORE.shown&&state.scen==='live')update()}

/* replay bar */
const RP={i:0,play:null,raf:0};
function rpLabel(i){
 const H=HIST.H,x=H.t0+i*H.step,t=new Date(natWhen(x)??x);// in a gap, the time of the figures on show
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
 drawSpark();if(VIEW)rpSet(Math.min(RP.i,H.n-1));else{RP.i=H.n-1;r.value=RP.i;$('rpTime').textContent=readingTime()}rpNote();storeShow()}
function rpNote(){const H=HIST.H,el=$('rpNote');if(!H){el.textContent=HIST.st==='loading'?'Loading the last 24 hours from Elexon…':'History isn\u2019t available right now.';return}
 const end=rpLabel(H.n-1);
 el.textContent=(HIST.src==='direct'?'Last 24 hours':'Saved history ending '+end)+(H.u?H.u.step>H.step?' \u00b7 station figures are half-hourly, filled in between':'':HIST.st==='nat'?' \u00b7 loading station detail\u2026':' \u00b7 national totals only')+({all:' \u00b7 no solar figures, so the chart leaves solar out',some:' \u00b7 some solar figures are missing'}[sunMiss(H)]||'')}
async function rpOpen(o){o=o??$('rp').hidden;$('rp').hidden=!o;$('rpBtn').setAttribute('aria-expanded',o);$('rpBtn').classList.toggle('on',o);
 if(!o){rpStop();if(VIEW)rpSet(RP.i,true);return}
 if(!state.ui.bar){state.ui.bar=true;syncUI()}
 if(HIST.H)drawSpark();
 const stale=HIST.src==='direct'&&HIST.H&&Date.now()-(HIST.H.t0+HIST.H.n*HIST.H.step)>20*60e3;
 if(HIST.st==='loading'||(HIST.H&&!stale))return;
 HIST.st='loading';$('rpRange').disabled=!HIST.H;$('rpPlay').disabled=!HIST.H;rpNote();
 try{const H=await fetchHist(H=>rpReady(H,'direct'));rpReady(H,'direct')}
 catch(e){const H=histTrim(LIVE.hist)||histTrim(SNAP.hist);if(H&&H.n){rpReady(H,'saved')}else{HIST.st='idle';rpNote()}}}
// a stacked strip of the national mix behind the slider, so peaks and troughs are visible before scrubbing
function drawSpark(c=$('rpSpark'),H=HIST.H){if(!H||!c.offsetWidth)return;const dpr=Math.min(2,devicePixelRatio||1),W=c.offsetWidth,Hh=c.offsetHeight;c.width=W*dpr;c.height=Hh*dpr;
 const x=c.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,Hh);
 const G=[['nuc',['NUCLEAR']],['bio',['BIOMASS']],['hyd',['NPSHYD','PS']],['off',['WIND']],['sol',null],['gas',['CCGT','OCGT']],['ic',Object.keys(H.f).filter(k=>/^INT/.test(k))]];
 const tot=[],layers=G.map(()=>[]);let mx=1;for(let i=0;i<H.n;i++){const fr=frameAt({...H,u:null},i),F=fr.fuel;let s=0;
  G.forEach(([k,fs],j)=>{const v=Math.max(0,fs?fs.reduce((a,f)=>a+(+F[f]||0),0):+fr.solar||0);s+=v;layers[j].push(s)});tot.push(s);mx=Math.max(mx,s)}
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
