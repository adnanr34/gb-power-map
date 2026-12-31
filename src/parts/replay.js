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
const wsMerge=(...S)=>{const m=new Map();for(const a of S)for(const[x,q,p]of a||[]){const v=num(q),at=+p||0,h=m.get(x);if(v!=null&&isFinite(x)&&!(at&&at<x+SUN_HALF)&&(!h||at>=h[2]))m.set(x,[x,Math.max(0,v),at])}return[...m.values()].sort((a,b)=>a[0]-b[0])};
// remember all that a set of figures (live, saved or a day of history) says about wind and solar. A replayed moment is worked out from these, so it's never one of them
function wsKeep(L){const id=L&&(L.ws||L);if(!L||L.replay||wsSeen.has(id))return;wsSeen.add(id);const h=L.hist&&L.hist.ws||L.ws||{};
 WS.off=wsMerge(WS.off,h.off);WS.on=wsMerge(WS.on,h.on);WS.solar=wsMerge(WS.solar,h.solar,L.sun,L.solarAt?[[Date.parse(L.solarAt)+SUN_HALF,L.solar,L.solarPub]]:0)}
// wind on land or at sea at a time, used only to share out the national wind figure. Between readings close together it's worked out; otherwise the last one stands for up to 28 hours
function wsAt(k,t){const a=WS[k];let i=-1;while(a[i+1]&&a[i+1][0]<=t)i++;const p=a[i],n=a[i+1];
 return p&&n&&n[0]-p[0]<=SUN_GAP?p[1]+(n[1]-p[1])*(t-p[0])/(n[0]-p[0]):p&&t-p[0]<SUN_BACK?p[1]:!p&&n&&n[0]-t<=SUN_HALF?n[1]:null}
// null: daylight, and nothing to go on. After dark it's zero either way
function sunOf(L){const t=Date.parse(L.at);wsKeep(L);const v=L.replay||L.solar!=null&&!L.solarAt&&!L.sun&&!L.hist?num(L.solar):sunAt(WS.solar,t);
 return v??(sunK(new Date(t))>0?null:0)}
const solarEst=L=>sunOf(L)??0;
// how much of a day's daylight has no solar figure: 'all', 'some' (an hour or more) or ''. The chart can't show a gap by itself: it would look like none was made
function sunMiss(H){let n=0,d=0;wsKeep(H);for(let i=0;i<H.n;i++){const t=H.t0+i*H.step;if(sunK(new Date(t))>0){d++;if(sunAt(WS.solar,t)==null)n++}}return n&&n===d?'all':n>=12?'some':''}
// compact history: {t0,step,f:{fuel:[...]},ws:{off|on|solar:[[ms,q]...]},u:{t0,step,ids,v:[[...]...]}|null}
function histFuel(rows,t0,t1){const step=3e5,N=Math.floor((t1-t0)/step)+1,f={};
 for(const r of rows){const i=Math.round((Date.parse(r.startTime)-t0)/step);if(i<0||i>=N)continue;(f[r.fuelType]=f[r.fuelType]||Array(N).fill(null))[i]=num(r.generation)}
 // drop steps no fuel reached (not yet published), then fill gaps from the step before
 let n=N;while(n>0&&!Object.values(f).some(a=>a[n-1]!=null))n--;
 for(const k in f){const a=f[k].slice(0,n),z=a.find(v=>v!=null)??0;for(let i=0;i<n;i++)if(a[i]==null)a[i]=i?a[i-1]:z;f[k]=a}
 return{t0,step,f,n}}
function histWS(rows){const ws={off:[],on:[],solar:[]},K={'Wind Offshore':'off','Wind Onshore':'on','Solar':'solar'};
 for(const r of rows||[]){const k=K[r.psrType];if(k)ws[k].push([Date.parse(r.startTime)+9e5,r.quantity,Date.parse(r.publishTime)||0])}
 // published at the same moment with different figures: the larger, so the order can't matter
 for(const k in ws)ws[k]=wsMerge(ws[k].sort((a,b)=>a[2]-b[2]||num(a[1])-num(b[1])));return ws}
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
 const F=histFuel(fi,t0,t1);if(F.n<12)throw new Error('no history');
 const H={t0,step:F.step,f:F.f,n:F.n,ws:histWS(ws),u:null};wsKeep(H);await sunTopUp(t1);onNat(H);
 // unit-level history (a few MB): physical notifications plus National Grid acceptances, sampled every 5 minutes
 // (instructions from before the day began can still be in force when it starts)
 try{const{pn,bo,off}=await unitRows((ds,q)=>fetch(`${API}/datasets/${ds}/stream?from=${iso(t0-(ds==='PN'?0:ORDERS_BACK))}&to=${iso(t1+3e5)}&${q}`,o()).then(j));H.u={...histUnits(pn,bo,t0,H.n,H.step),off}}catch(e){}
 return H}
// the map's data at history step i, in the same shape as a live snapshot
function frameAt(H,i){wsKeep(H);i=clamp(i,0,H.n-1);const t=H.t0+i*H.step,fuel={};for(const k in H.f)fuel[k]=H.f[k][i];
 // station figures: every five minutes when fetched here; half-hourly in the saved copy, plus one at its very end (U.end), with the steps between worked out.
 // Past the last figure it's held, and says its own time. A unit that sent nothing at the nearer figure has none here either
 let units=null,ut=t,filled=false;const U=H.u;if(U&&U.v.length){const n=U.v.length,m=U.end?n-1:n,a=clamp(Math.floor((t-U.t0)/U.step),0,m-1),b=a+1<m?a+1:n-1,ta=U.t0+a*U.step,tb=b===a?ta:b<m?ta+U.step:U.end,w=tb>ta?clamp((t-ta)/(tb-ta),0,1):0;
  units={};if(t>=tb)ut=tb;filled=w>0&&w<1;U.ids.forEach((id,k)=>{const x=U.v[a][k],y=U.v[b][k],v=x==null||y==null?w<.5?x:y:x+(y-x)*w;if(v!=null)units[id]=Math.round(v)})}
 const at=new Date(t).toISOString().slice(0,19)+'Z';
 return{at,fuel,off:wsAt('off',t),on:wsAt('on',t),solar:sunAt(WS.solar,t),solarAt:at,units,unitsOff:U&&U.off,filled,unitsAt:units?new Date(ut).toISOString().slice(0,19)+'Z':null,src:'Elexon BMRS',replay:true}}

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
 el.textContent=(HIST.src==='direct'?'Last 24 hours':'Saved history ending '+end)+(H.u?H.u.step>H.step?' \u00b7 station figures are half-hourly, filled in between':'':HIST.st==='nat'?' \u00b7 loading station detail\u2026':' \u00b7 national totals only')+({all:' \u00b7 no solar figures, so the chart leaves solar out',some:' \u00b7 some solar figures are missing'}[sunMiss(H)]||'')}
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
