/* ---------- the way home (scenes 8 to 10 of the journey): the ride along the big lines, what a boil costs, and when power should be cleaner ----------
   The ride leaves from the biggest running station of whichever source is making the most, joins the grid at that station's substation, and follows the shortest way
   along the map's own high-voltage lines to the big substation nearest the visitor's town (or the example street). It's a picture, not a trace of anyone's own power. */
const RIDE={site:null,nodes:[],L:new Map(),p:[],len:0,end:null,f:0,m:null,go:false};
const nodeXZ=(n,o)=>[n.x,Math.max(0,groundY(n.x,n.z))+(o||0),n.z];
// chosen on arrival, so new figures never change the route half-way along it
function ridePlan(){const s=srcTop(tTopK()),[tx,tz]=tourTo(),adj=new Map(),add=(a,b,l)=>adj.has(a)?adj.get(a).push([b,l]):adj.set(a,[[b,l]]);
 for(const l of lines)if(!l.planned&&l.a&&l.b){add(l.a,l.b,l);add(l.b,l.a,l)}
 const N=[...adj.keys()],near=(x,z)=>N.reduce((a,n)=>Math.hypot(n.x-x,n.z-z)<Math.hypot(a.x-x,a.z-z)?n:a),from=adj.has(NI[s.n])?NI[s.n]:near(s.x,s.z),to=near(tx,tz);
 // the shortest way through the network
 const D=new Map([[from,0]]),pv=new Map(),done=new Set();for(;;){let u=null;for(const[n,d]of D)if(!done.has(n)&&(u===null||d<D.get(u)))u=n;if(u===null||u===to)break;done.add(u);
  for(const[v,l]of adj.get(u)){const d=D.get(u)+l.len;if(d<(D.get(v)??1e9)){D.set(v,d);pv.set(v,[u,l])}}}
 const nodes=[to],L=new Map();for(let n=to;pv.has(n)&&n!==from;){const[u,l]=pv.get(n);L.set(l,l.a===u?1:-1);nodes.unshift(u);n=u}
 // the path the camera follows: from the station to its substation, then along each line (undersea ones bend with their cable)
 const p=[[s.x,s.z]],put=(x,z)=>{const q=p[p.length-1];if(Math.hypot(x-q[0],z-q[1])>1e-3)p.push([x,z])};put(nodes[0].x,nodes[0].z);
 for(let i=1;i<nodes.length;i++){const l=pv.get(nodes[i])[1],q=l.mode==='dc'&&l.poly?l.poly:[[l.a.x,l.a.z],[l.b.x,l.b.z]];for(const[x,z]of L.get(l)>0?q:[...q].reverse())put(x,z)}
 const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 Object.assign(RIDE,{site:s,k:tTopK(),nodes,L,p,c,len:c[c.length-1],end:to,gap:Math.hypot(to.x-tx,to.z-tz),f:0,go:false})}
function rideAt(d){const{p,c,len}=RIDE;d=clamp(d,0,len);let i=1;while(i<c.length-1&&c[i]<d)i++;if(p.length<2)return p[0];const f=(d-c[i-1])/((c[i]-c[i-1])||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f]}
// the short link from the station to its substation, for the glow
const rideLink=()=>RIDE.p.length>1?[{ride:1,mode:'dc',poly:RIDE.p.slice(0,2),len:RIDE.c[1],flow:1}]:[];
const rideFlat=()=>RM()||LITE.on;
// where the camera ends up: the last substation and the town. With reduced motion, and on the 2D map, the whole route instead
const rideEndCam=()=>rideFlat()?(q=>{q[7]=RIDE.p.map(([x,z])=>[x,0,z]);return q})(nearFit(RIDE.p,PH()?52:42)):nearFit([[RIDE.end.x,RIDE.end.z],tourTo()],PH()?40:32);
/* the ride itself: one smooth glide, a little further out for longer routes. It eases out of wherever the camera is and into the last view, and corners are rounded off, so nothing swings */
function rideGo(){const e=rideEndCam(),ez=t=>t*t*(3-2*t),lv=new THREE.Vector3(),s0=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),t0=controls.target.clone(),
  E={t:new THREE.Vector3(e[0],e[5]||0,e[1]),r:e[2],p:e[3],a:e[4]||0},mid=clamp(RIDE.len*.55,PH()?46:36,72),da=Math.atan2(Math.sin(E.a-s0.theta),Math.cos(E.a-s0.theta)),R=5,sp=new THREE.Spherical();
 TOUR.far=Math.max(mid,E.r)*1.05;controls.minDistance=Math.min(controls.minDistance,s0.radius,E.r);RIDE.go=true;
 tween={t:0,dur:clamp(4.5+RIDE.len*.05,5,8.5),tt:E.t.clone(),tp:E.t.clone(),path(t){const k=ez(t),d=k*RIDE.len;let x=0,z=0;for(let i=-4;i<=4;i++){const q=rideAt(d+i*R/4);x+=q[0]/9;z+=q[1]/9}
  lv.set(x,Math.max(0,groundY(x,z)),z).lerpVectors(t0,lv.clone(),ez(Math.min(1,t/.25))).lerp(E.t,ez(clamp((t-.7)/.3,0,1)));
  const a=ez(Math.min(1,t/.35)),b=ez(clamp((t-.55)/.45,0,1)),r=Math.exp((Math.log(s0.radius)*(1-a)+Math.log(mid)*a)*(1-b)+Math.log(E.r)*b);
  controls.target.copy(lv);camera.position.setFromSpherical(sp.set(r,s0.phi+(E.p-s0.phi)*k,s0.theta+da*k)).add(lv);RIDE.f=k;if(t>=1)RIDE.go=false}};return true}
// a tap on the map, or Skip, brings the ride in to land in under a second; it never stops half-way
function rideSkip(){if(!tween||!tween.path)return false;if(!tween.fast){tween.fast=1;tween.dur=Math.min(tween.dur,.9/Math.max(.05,1-tween.t))}return true}
// the light that leads the way
function rideTick(){const on=RIDE.go&&!!tween&&!!tween.path;if(!on){RIDE.go=false;if(RIDE.m)RIDE.m.visible=false;return}
 if(!RIDE.m){tourHalo(true);HALO.m.visible=false;RIDE.m=new THREE.Sprite(HALO.m.material.clone());RIDE.m.renderOrder=7;scene.add(RIDE.m)}
 const[x,z]=rideAt(RIDE.f*RIDE.len),d=camera.position.distanceTo(controls.target)*.09;RIDE.m.visible=true;RIDE.m.position.set(x,Math.max(0,groundY(x,z))+1,z);RIDE.m.scale.set(d,d,1);RIDE.m.material.opacity=clamp(Math.min(tween.t*8,(1-tween.t)*8),0,1)}
const SITE_BIG={gas:'gas power station',wind:'wind farm',nuc:'nuclear power station',sol:'solar site',hyd:'hydro station',bio:'biomass station',ic:'cable from abroad'};
const siteBig=(s,k)=>s.cl?`group of ${k==='sol'?'solar':'wind'} farms`:SITE_BIG[k];
// a few of the places on the way
function rideVia(){const M=RIDE.nodes.slice(1,-1).map(n=>n.name);return M.length>2?[M[Math.floor(M.length/3)],M[Math.floor(M.length*2/3)]]:M}

/* ---------- what one boil costs ----------
   Ofgem's price cap: the average electricity unit rate for Direct Debit, in pence per kWh (no VAT on electricity from October 2026 to June 2027). It changes every three months: add the next one here. A two-minute boil is about 0.1 kWh.
   After the last date, the words still name the months the price was for */
const CAPS=[['2026-12-31',26.32,'October to December 2026'],['2027-03-31',32.69,'January to March 2027']];
const capNow=()=>{const d=new Date().toISOString().slice(0,10);return CAPS.find(c=>d<=c[0])||CAPS[CAPS.length-1]};

/* ---------- when power should be cleaner: NESO's own forecast for the next 24 hours. Left out when the service is down, in a replay and in the what-ifs ---------- */
const FCT={L:[],at:0};
async function fcLoad(){if(Date.now()-FCT.at<18e5)return;FCT.at=Date.now();try{const r=await fetch(`${CI_API}/intensity/${new Date().toISOString().slice(0,16)}Z/fw24h`);if(!r.ok)throw 0;FCT.L=((await r.json()).data||[]).map(d=>[Date.parse(d.from),d.intensity&&d.intensity.forecast]).filter(d=>d[1]!=null&&!isNaN(d[0]));if(TOUR.i>=0)tourText()}catch(e){FCT.L=[];FCT.at-=15e5}}   // after a failure, wait five minutes before asking again
function fcSay(){if(VIEW||state.scen!=='live')return'';const now=Date.now(),L=FCT.L.filter(d=>d[0]>now-18e5);if(L.length<12)return'';
 // the cleanest hour, against now
 let b=null;for(let i=0;i<L.length-1;i++){const v=(L[i][1]+L[i+1][1])/2;if(!b||v<b[1])b=[L[i][0],v]}
 if(L[0][1]-b[1]<Math.max(10,L[0][1]*.12))return'NESO forecasts little better over the next day.';
 const day=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Europe/London'});return`NESO forecasts the cleanest power around <b>${ukTime(b[0])}${day(b[0])===day(now)?' today':' tomorrow'}</b>.`}
