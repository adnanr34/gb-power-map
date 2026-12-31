/* ---------- 2D lite map: a flat top-down map on a plain canvas, for slower devices; the 3D renderer pauses while it's on ---------- */
const LITE={on:false,cv:null,cx:null,land:null,V:{x:-1,z:-6,s:8},dirty:true,last:0,drawn:0,ptr:new Map(),drag:null,moved:0,asked:false};
let LITE_PREF=false;try{LITE_PREF=localStorage.getItem('gbmap.lite')==='1';LITE.asked=localStorage.getItem('gbmap.liteAsked')==='1'}catch(e){}
const LITE_EDGE='rgba(33,26,8,.72)',LITE_KV={400:3,275:2,HVDC:3};
// land and sea, painted once from the height grid
function liteLand(){if(LITE.land)return LITE.land;const c=document.createElement('canvas');c.width=HW;c.height=HH;const x=c.getContext('2d'),im=x.createImageData(HW,HH),d=im.data;
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),SEA0=[126,190,214],SEA1=[184,226,238],SAND=[233,224,192],L0=[205,226,163],L1=[170,200,128],L2=[164,150,118],L3=[226,222,212];
 for(let k=0;k<HW*HH;k++){const v=HB[k];let c3;
  if(v<64)c3=mix(SEA0,SEA1,Math.pow(v/63,2));else if(v<96)c3=mix(SEA1,SAND,(v-64)/31);
  else{const e=hmElev(v);c3=e<250?mix(L0,L1,e/250):e<700?mix(L1,L2,(e-250)/450):mix(L2,L3,Math.min(1,(e-700)/500))}
  d[k*4]=c3[0];d[k*4+1]=c3[1];d[k*4+2]=c3[2];d[k*4+3]=255}
 x.putImageData(im,0,0);return LITE.land=c}
const liteS=(x,z)=>{const V=LITE.V,W=LITE.cv.clientWidth,H=LITE.cv.clientHeight;return[W/2+(x-V.x)*V.s,H/2+(z-V.z)*V.s]};
const liteW=(sx,sy)=>{const V=LITE.V,W=LITE.cv.clientWidth,H=LITE.cv.clientHeight;return[V.x+(sx-W/2)/V.s,V.z+(sy-H/2)/V.s]};
const liteR=s=>clamp(Math.sqrt(s.mw)*.11*Math.sqrt(LITE.V.s/8),2.5,28);
function liteClamp(){const V=LITE.V;V.s=clamp(V.s,3,90);V.x=clamp(V.x,-45,45);V.z=clamp(V.z,-80,70)}
// every visible cable or line part, with its owner, colour, width and flow direction
function liteParts(){const out=[];
 for(const l of lines)for(const p of l.parts){if(!p.vis||!p.xz)continue;out.push({p,own:{line:l},w:LITE_KV[l.kv]||2,dir:l.flow>=0?1:-1,load:l.planned?0:Math.min(1,Math.abs(l.flow)/l.rating),planned:l.planned,sel:selected===l})}
 for(const c of cables){const s=c.site;if(!state.f[s.t])continue;for(const p of s.parts){if(!p.vis||!p.xz)continue;const sg=s.t==='ic'||s.t==='bat'||s.sub==='ps',f=sg?(s.out||0):Math.max(0,s.out||0);out.push({p,own:{site:s},w:1.5,dir:sg&&f<0?-1:1,load:Math.min(1,Math.abs(f)/(s.mw||1)),sel:selected===s&&s.t==='ic'})}}
 return out}
function liteDraw(dt){LITE.labels=[];LITE.blocks=tourOpen()?[]:mapObstacles();
 const cv=LITE.cv,x=LITE.cx,dpr=Math.min(devicePixelRatio,2),W=cv.clientWidth,H=cv.clientHeight;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#9ccfe2';x.fillRect(0,0,W,H);const V=LITE.V;
 const[ox,oy]=liteS(HM.x0-HST/2,HM.z0-HST/2);x.imageSmoothingEnabled=true;x.drawImage(liteLand(),ox,oy,HW*HST*V.s,HH*HST*V.s);
 // the picture's edges melt into the plain sea around it
 {const w=HW*HST*V.s,h=HH*HST*V.s,f=Math.min(w,h)*.06;for(const[a,b,c,d,X,Y,wd,ht]of[[ox,0,ox+f,0,ox-1,oy-1,f+1,h+2],[ox+w,0,ox+w-f,0,ox+w-f,oy-1,f+1,h+2],[0,oy,0,oy+f,ox-1,oy-1,w+2,f+1],[0,oy+h,0,oy+h-f,ox-1,oy+h-f,w+2,f+1]]){const g=x.createLinearGradient(a,b,c,d);g.addColorStop(0,'#9ccfe2');g.addColorStop(1,'#9ccfe200');x.fillStyle=g;x.fillRect(X,Y,wd,ht)}}
 if(state.ci&&state.scen==='live'&&ciTex){ciPaint();x.globalAlpha=.55;x.drawImage(liteCI(),ox,oy,HW*HST*V.s,HH*HST*V.s);x.globalAlpha=1}
 // lines: a dark casing, then the colour (load colour when "colour by how full" is on)
 const P=liteParts(),anim=state.flow&&!wxReduce,zw=clamp(Math.sqrt(V.s/8),.8,2.2);x.lineCap=x.lineJoin='round';
 for(const q of P){q.pts=(q.p.jc?[q.p.jc,...q.p.xz]:q.p.xz).map(([a,b])=>liteS(a,b))}
 const path=q=>{x.beginPath();q.pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b))};
 for(const q of P){path(q);x.strokeStyle='rgba(30,40,40,.55)';x.lineWidth=q.w*zw+2;x.setLineDash([]);x.stroke()}
 // whatever is selected has the 3D map's outline: gold, clear of the shape, with a dark edge
 for(const[c,w]of[[LITE_EDGE,9],['#ffcf3a',6.4],['rgba(30,40,40,.8)',2.4]])for(const q of P)if(q.sel){path(q);x.strokeStyle=c;x.lineWidth=q.w*zw+w;x.stroke()}
 // the journey's lit lines: the chosen ones glow, the rest fade back; they pulse together in "Keep the lights on"
 const lit=TOUR.i>=0&&FX.cur.glow?GLOWS[FX.cur.glow.split('|')[0]]():null,pul=lit&&TOUR_STEPS[TOUR.i].freq?.45+.55*GLOW.p.value:1;
 for(const q of P){const c=lit&&!q.planned?q.own.line?lit(q.own.line):q.own.site.t==='ic'&&(FX.cur.glow==='net'||FX.cur.glow==='ics')?tBeat().ctry&&q.own.site.country===(TOUR.cty||ctryTop())?'#ffffff':CABLE_PINK:FX.cur.glow.startsWith('route')&&q.own.site===RIDE.site?srcCol(RIDE.k):null:null;if(c&&tBeat().hl&&q.own.line===(TOUR.ln||lnTop())){path(q);x.globalAlpha=1;x.strokeStyle='#17303a';x.lineWidth=q.w*zw+9;x.setLineDash([]);x.stroke();x.strokeStyle='#ffffff';x.lineWidth=q.w*zw+5;x.stroke();continue}path(q);x.globalAlpha=lit?c?pul:.3:1;x.strokeStyle=c||(q.planned?'#9aa4a8':'#'+q.p.col.getHexString());x.lineWidth=q.w*zw+(c?2:0);x.setLineDash(q.planned||(q.p.style!=='oh'&&!c)?[6,4]:[]);x.stroke()}
 x.globalAlpha=1;
 x.setLineDash([]);
 // flow dots travel the way power flows, faster on busier lines
 if(anim){x.fillStyle='rgba(255,255,255,.92)';for(const q of P){if(q.planned||q.load<.02)continue;q.p.lo=((q.p.lo||0)+dt*(.5+1.6*q.load)*q.dir)%1;
  let acc=0;const gap=18,segs=[];for(let i=1;i<q.pts.length;i++){const[a,b]=q.pts[i-1],[c,d]=q.pts[i],L=Math.hypot(c-a,d-b);segs.push([a,b,c,d,L,acc]);acc+=L}
  if(acc<8)continue;for(let t=((q.p.lo+1)%1)*gap;t<acc;t+=gap){const s=segs.find(s=>t<=s[5]+s[4])||segs[segs.length-1],f=(t-s[5])/(s[4]||1);x.beginPath();x.arc(s[0]+(s[2]-s[0])*f,s[1]+(s[3]-s[1])*f,Math.max(1.2,q.w*zw*.42),0,6.283);x.fill()}}}
 // cities
 const nCity=state.labels==='off'?0:V.s<6?6:V.s<12?(state.labels==='all'?24:12):99;x.font='600 12px Fredoka,Nunito,system-ui,sans-serif';x.textBaseline='middle';
 if(!(TOUR.i>=0&&FX.V&&!/^(kettle|line|mach|gsp|prim|box|meter)$/.test(FX.V.camK)))CITIES.slice(0,nCity).forEach(c=>{const[a,b]=liteS(...P_(c));if(a<-60||b<-20||a>W+60||b>H+20)return;x.fillStyle='#2d3a3a';x.beginPath();x.arc(a,b,2.5,0,6.283);x.fill();liteText(c[0],a+5,b,'#2d3a3a')});
 // stations: a disc sized by capacity, filled in the fuel's colour by how much of it is running
 const S=SITES.filter(s=>state.f[s.t]).sort((a,b)=>b.mw-a.mw);
 for(const s of S){const[a,b]=liteS(s.x,s.z),r=liteR(s);if(a<-r||b<-r||a>W+r||b>H+r)continue;const T=TYPES[s.t],off=s.status==='closed'||s.status==='build',f=off?0:clamp(Math.abs(s.out||0)/(s.mw||1),0,1);
  x.beginPath();x.arc(a,b,r,0,6.283);x.fillStyle=off?'rgba(255,255,255,.55)':'#fffdf6';x.fill();
  if(f>.005){x.beginPath();x.moveTo(a,b);x.arc(a,b,r,-Math.PI/2,-Math.PI/2+f*6.283);x.closePath();x.fillStyle=T.c;x.fill()}
  x.beginPath();x.arc(a,b,r,0,6.283);x.lineWidth=1.6;x.strokeStyle=off?'#8a8f96':'rgba(30,40,40,.75)';if(off)x.setLineDash([3,2]);x.stroke();x.setLineDash([])}
 if(V.s>=14){x.font='600 11.5px Fredoka,Nunito,system-ui,sans-serif';const min=V.s>=30?0:V.s>=20?400:900;for(const s of S){if(s.mw<min||s.cl)continue;const[a,b]=liteS(s.x,s.z),r=liteR(s);if(a<0||b<0||a>W||b>H)continue;liteText(s.name,a+r+4,b,'#2d3a3a',2*r+8)}}
 // towns, substations and searched places have little or nothing of their own here, so the ring stands round the spot
 if(selected&&selected.x!==undefined&&!(selected.t&&!state.f[selected.t])){const[a,b]=liteS(selected.x,selected.z),r=selected.group?liteR(selected)+3:9;
  if(nodeList.includes(selected)){x.beginPath();x.arc(a,b,3,0,6.283);x.fillStyle='#2d3a3a';x.fill()}
  for(const[c,w]of[[LITE_EDGE,5.4],['#ffcf3a',2.8]]){x.beginPath();x.arc(a,b,r,0,6.283);x.strokeStyle=c;x.lineWidth=w;x.stroke()}}
 if(TOUR.i>=0)liteScene(x,W,H);
 LITE.dirty=false;LITE.drawn=performance.now()}
// the journey's pins and streams of light, drawn flat
function liteScene(x,W,H){
 if(BEA.on){const L=[];for(const key of BEA.keys)for(const p of BEA.by[key]){const v=BEA.cap?p.s.mw||0:p.s.out||0;if(v>=20||beaRest(key)&&isRest(p.s))L.push([Math.max(0,v),key,p,v<20])}L.sort((a,b)=>(a[1]===BEA.sel)-(b[1]===BEA.sel)||b[0]-a[0]);
  for(const[v,key,p,rest]of L){const[a,b]=liteS(p.x,p.z),h=15+Math.sqrt(v)*.42;if(a<-h||b<0||a>W+h||b>H+h)continue;const T=key==='wind'?tWindCol:(META[key]||TYPES[key]).c;x.globalAlpha=BEA.sel&&key!==BEA.sel?.25:rest?.9:1;x.drawImage(pinCan(key,T,rest?1:''),a-h*.4,b-h,h*.8,h)}x.globalAlpha=1}
 const S=TOUR.streams;if(S&&FX.cur.streams){const[hx,hy]=liteS(...tourTo()),t=wxReduce?0:performance.now()/1e3;
  for(let k=0;k<S.n;k+=5){const p=S.P[k];if(p.o>TOUR.fill)continue;const[a,b]=liteS(p.x,p.z),f=(t*.16+p.ph)%1,d=Math.hypot(hx-a,hy-b);x.fillStyle=p.c;x.beginPath();x.arc(a+(hx-a)*f,b+(hy-b)*f-Math.sin(Math.PI*f)*d*.12,2.6,0,6.283);x.fill()}
  x.beginPath();x.arc(hx,hy,9,0,6.283);x.fillStyle='#ffd24a';x.fill();x.lineWidth=2.5;x.strokeStyle='#5a4300';x.stroke()}}
// the journey's view on the flat map: the same place, in the middle of the space the card leaves
function liteTour([x,z,d,,,,fit,near]){const V=LITE.V,[a,b,c,e]=tourSpace(),w=innerWidth,h=innerHeight;
 if(fit){const p=GBPTS.map(q=>P(...q)).concat(SITES.map(s=>[s.x,s.z])),X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);V.s=Math.min((c-a)/(x1-x0),(e-b)/(z1-z0));x=(x0+x1)/2;z=(z0+z1)/2}
 // one power line: both its ends, with room for their names
 else if(near){const X=near.map(q=>q[0]),Z=near.map(q=>q[2]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);V.s=Math.min((c-a-110)/Math.max(.1,x1-x0),(e-b-70)/Math.max(.1,z1-z0),32);x=(x0+x1)/2;z=(z0+z1)/2}
 else V.s=h/(2*Math.max(d,40)*Math.tan(camera.fov*Math.PI/360));
 V.s=clamp(V.s,2,90);V.x=x+(w/2-(a+c)/2)/V.s;V.z=z+(h/2-(b+e)/2)/V.s;LITE.dirty=true}
const P_=c=>P(c[1],c[2]);
// the region tint, upscaled and softened once per carbon update so its edges don't show as steps
function liteCI(){const k=ciPaint.k+'|'+(CI&&CI.t.length)+'|'+CB;if(LITE.ciK===k&&LITE.ciD===CI&&LITE.ciC)return LITE.ciC;LITE.ciD=CI;const c=LITE.ciC||document.createElement('canvas'),F=3;c.width=HW*F;c.height=HH*F;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.filter='blur(2px)';x.imageSmoothingEnabled=true;x.drawImage(ciTex.image,0,0,c.width,c.height);x.filter='none';LITE.ciK=k;return LITE.ciC=c}
// back: how far a name steps left past its own dot when there's no room on the right
function liteText(t,a,b,col,back=12){const x=LITE.cx;
 if(!tourOpen()){
  const w=x.measureText(t).width;
  const choices=[a,a-back-w];
  const left=choices.find(u=>u>=4&&u+w<innerWidth-4&&b>=10&&b<innerHeight-10&&
   !LITE.blocks.concat(LITE.labels).some(([l,y,r,h])=>u-3<r&&u+w+3>l&&b-9<h&&b+9>y));
  if(left===undefined)return;
  a=left;LITE.labels.push([a-3,b-9,a+w+3,b+9]);
 }
 x.lineWidth=3.5;x.strokeStyle='rgba(255,253,246,.92)';x.strokeText(t,a,b);x.fillStyle=col;x.fillText(t,a,b)}
// what's under a point on screen: a station, then a line or cable, then a carbon region
function litePick(sx,sy){let best=null,bd=1e9;
 for(const s of SITES){if(!state.f[s.t])continue;const[a,b]=liteS(s.x,s.z),d=Math.hypot(a-sx,b-sy),r=Math.max(liteR(s)+3,10);if(d<r&&d-liteR(s)<bd){bd=d-liteR(s);best={site:s}}}
 if(best)return best;let lb=8,lo=null;
 for(const q of liteParts()){const pts=q.p.xz.map(([a,b])=>liteS(a,b));for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],L2=(c-a)**2+(d-b)**2||1,t=clamp(((sx-a)*(c-a)+(sy-b)*(d-b))/L2,0,1),dd=Math.hypot(a+(c-a)*t-sx,b+(d-b)*t-sy);if(dd<lb){lb=dd;lo=q.own}}}
 if(lo)return lo;
 if(state.ci&&state.scen==='live'){const[wx,wz]=liteW(sx,sy),i=Math.round((wx-HM.x0)/HST),j=Math.round((wz-HM.z0)/HST);if(i>=0&&j>=0&&i<HW&&j<HH){const id=ciGrid().g[j*HW+i];if(id&&CI_REG[id])return{region:{ci:true,id,name:CI_REG[id],x:wx,z:wz,foot:1.6}}}}
 return null}
function liteZoom(k,sx,sy){const[wx,wz]=liteW(sx,sy),V=LITE.V;V.s*=k;liteClamp();const[nx,nz]=liteW(sx,sy);V.x+=wx-nx;V.z+=wz-nz;liteClamp();LITE.dirty=true}
function liteFly(x,z,dist){const H=LITE.cv.clientHeight||innerHeight;LITE.V.x=x;LITE.V.z=z;LITE.V.s=H/(2*dist*Math.tan(camera.fov*Math.PI/360));liteClamp();LITE.dirty=true}
function liteLoop(t){if(!LITE.on)return;requestAnimationFrame(liteLoop);tourTick();const dt=Math.min(.1,(t-(LITE.last||t))/1000);LITE.last=t;
 const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),kz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),kzm=(keys['+']||keys['=']?1:0)-(keys['-']||keys['_']?1:0);
 if(kx||kz){const sp=LITE.cv.clientWidth/LITE.V.s*.6*dt;LITE.V.x+=kx*sp;LITE.V.z+=kz*sp;liteClamp();LITE.dirty=true}
 if(kzm)liteZoom(1+kzm*1.4*dt,LITE.cv.clientWidth/2,LITE.cv.clientHeight/2);
 // redraw on change; while flows animate, about 25 frames a second (gentle on batteries), otherwise twice a second
 const anim=state.flow&&!wxReduce,gap=anim?40:500;if(LITE.dirty||t-LITE.drawn>gap)liteDraw(anim?Math.min(.1,(t-LITE.drawn)/1000):0)}
// upright phones, whole-country view: all of Britain between the top card and the bottom bar
function liteHome(){const w=innerWidth,h=innerHeight;if(TOUR.i>=0){if(TOUR.i>=0&&FX.V)liteTour(CAMS[FX.V.camK]());return}if(w>700||h<=500)return;
 const y0=$('hud').getBoundingClientRect().bottom+8,y1=$('bar').getBoundingClientRect().top-8,p=GBPTS.map(a=>P(...a)),X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);
 LITE.V.s=Math.min((w-20)/(x1-x0),(y1-y0)/(z1-z0));LITE.V.x=(x0+x1)/2;LITE.V.z=(z0+z1)/2-((y0+y1)/2-h/2)/LITE.V.s;liteClamp();LITE.dirty=true}
function liteSet(on,save){on=!!on||NOGL;mapTip(on);if(save)try{localStorage.setItem('gbmap.lite',on?'1':'0')}catch(e){}LITE_PREF=on;const t=$('liteT');if(t)t.checked=on;if(on===LITE.on)return;
 const fh=2*Math.tan(camera.fov*Math.PI/360),H=innerHeight;
 if(on){const d=camera.position.distanceTo(controls.target),far=(tween?tween.tp.distanceTo(tween.tt):d)>150;tween=null;LITE.V.x=controls.target.x;LITE.V.z=controls.target.z;LITE.V.s=H/(d*fh);liteClamp();
  LITE.on=true;LITE.cv.style.display='block';canvas.style.display='none';if(far)liteHome();$('labels').hidden=true;LITE.dirty=true;LITE.last=0;requestAnimationFrame(liteLoop);if(document.activeElement===canvas)LITE.cv.focus({preventScroll:true})}
 else{LITE.on=false;const d=clamp(H/(LITE.V.s*fh),controls.minDistance,controls.maxDistance),off=camera.position.clone().sub(controls.target).setLength(d);controls.target.set(LITE.V.x,0,LITE.V.z);camera.position.copy(controls.target).add(off);controls.update();
  LITE.cv.style.display='none';canvas.style.display='';$('labels').hidden=false;dispatchEvent(new Event('resize'));if(document.activeElement===LITE.cv)canvas.focus({preventScroll:true})}
 tourRedraw();$('liteAsk').hidden=true;if(typeof linkSync==='function')linkSync()}
// offered once when the 3D map stays slow even at its lowest quality
function liteOffer(){if(LITE.asked||LITE.on||NOGL)return;if(!$('welcome').hidden||(typeof tourOpen==='function'&&tourOpen())){setTimeout(liteOffer,4e3);return}LITE.asked=true;try{localStorage.setItem('gbmap.liteAsked','1')}catch(e){}$('liteAsk').hidden=false}
function buildLite(){const cv=LITE.cv=$('lite');LITE.cx=cv.getContext('2d');
 $('liteT').onchange=e=>liteSet(e.target.checked,true);$('liteYes').onclick=()=>liteSet(true,true);$('liteNo').onclick=()=>{$('liteAsk').hidden=true};
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);LITE.ptr.set(e.pointerId,[e.clientX,e.clientY]);LITE.moved=0;if(LITE.ptr.size===1)LITE.drag=[e.clientX,e.clientY];else LITE.drag=null});
 cv.addEventListener('pointermove',e=>{if(!LITE.ptr.has(e.pointerId))return;const pr=LITE.ptr.get(e.pointerId);
  if(LITE.ptr.size===2){const [o]=[...LITE.ptr.entries()].filter(([k])=>k!==e.pointerId),q=o[1],d0=Math.hypot(pr[0]-q[0],pr[1]-q[1]),d1=Math.hypot(e.clientX-q[0],e.clientY-q[1]);if(d0>0)liteZoom(d1/d0,(e.clientX+q[0])/2,(e.clientY+q[1])/2);LITE.moved+=99}
  else{const dx=e.clientX-pr[0],dy=e.clientY-pr[1];LITE.V.x-=dx/LITE.V.s;LITE.V.z-=dy/LITE.V.s;liteClamp();LITE.moved+=Math.abs(dx)+Math.abs(dy);LITE.dirty=true}
  LITE.ptr.set(e.pointerId,[e.clientX,e.clientY])});
 const up=e=>{if(!LITE.ptr.has(e.pointerId))return;LITE.ptr.delete(e.pointerId);if(LITE.ptr.size===0&&LITE.moved<6&&e.type==='pointerup'){const r=cv.getBoundingClientRect(),p=tourTap(e.clientX,e.clientY)||adaptiveTap(e)?undefined:litePick(e.clientX-r.left,e.clientY-r.top);if(p!==undefined)select(p);LITE.dirty=true}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();liteZoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 cv.addEventListener('dblclick',e=>{const r=cv.getBoundingClientRect();liteZoom(1.8,e.clientX-r.left,e.clientY-r.top)});
 addEventListener('resize',()=>{LITE.dirty=true});
 if(NOGL){const t=$('liteT');t.checked=true;t.disabled=true;$('liteWhy').hidden=false;$('noGL').hidden=false;$('noGLtv').onclick=()=>{$('noGL').hidden=true;tvOpen(true,LITE.cv)};$('noGLok').onclick=()=>{$('noGL').hidden=true;LITE.cv.focus()}}
 if(LITE_PREF||NOGL)liteSet(true)}
