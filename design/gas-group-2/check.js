// Layout faults, sizes and neighbours of the trial stations, against the live design. node check.js [triangles]  (needs a server on port 8765, audit.html and trial.html)
const T=__dirname+'/../../src/tests/',{chromium}=require('playwright'),fs=require('fs');
const TRI=process.argv[2]==='triangles',N=['Seabank','Didcot B','Saltend','Little Barford'];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const open=async f=>{const p=await(await b.newContext({viewport:{width:1280,height:760},reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>console.log(f,'ERR',e.message));
  await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});
  for(const[g,q]of[['three.min.js','build/three.min.js'],['OrbitControls.js','examples/js/controls/OrbitControls.js']])await p.route('**/'+g,r=>r.fulfill({body:fs.readFileSync(T+'node_modules/three/'+q),contentType:'text/javascript'}));
  if(!TRI)await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(T+'node_modules/three/build/three.min.js')+require(T+'page').NODRAW,contentType:'text/javascript'}));
  for(const h of['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','raw.githubusercontent.com'])await p.route('**/'+h+'/**',r=>r.abort());
  await p.goto('http://127.0.0.1:8765/'+f);await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:90000});
  await p.evaluate(()=>document.getElementById('wlGo').click());await p.waitForFunction(()=>!__W().tw(),null,{timeout:30000});
  // the usual map view, before and after the detailed stations load
  const tris=()=>p.evaluate(()=>{const w=__W(),r=w.renderer;let t=0;const o=r.render;r.render=(a,b)=>{o.call(r,a,b);t+=r.info.render.triangles};return new Promise(z=>{let n=0;const f=()=>{if(++n<=3)requestAnimationFrame(f);else{r.render=o;z(Math.round(t/3))}};t=0;requestAnimationFrame(f)})});
  const usual=[TRI?await tris():0];await p.evaluate(()=>__W().heroLoad());await p.waitForFunction(()=>__W().HEROS.state==='detailed');if(TRI)usual.push(await tris());
  const all=await p.evaluate(()=>{const w=__W(),r={};for(const s of w.SITES)if(s.group)r[s.name]=[s.group.position.x,s.group.position.z,s.group.position.y,s.sc];for(const n of w.nodeList)r['sub '+n.name+n.x.toFixed(1)]=[n.x,n.z,w.siteLand(n.x,n.z),0];w.PLAZAS.forEach((q,i)=>r['town '+i+' '+(w.CITIES[i]||[])[0]]=[q.x,q.z,w.siteLand(q.x,q.z),0]);return r});
  return{p,usual,all}};
 const[A,B]=await Promise.all([open('audit.html'),open('trial.html')]);if(TRI){console.log('usual view, triangles: live',A.usual,'trial',B.usual);return b.close()}
 for(const k in A.all){const a=A.all[k],c=B.all[k];if(!c||a.some((v,i)=>Math.abs(v-c[i])>.004))console.log('moved',k,a.map(v=>+v.toFixed(3)),c&&c.map(v=>+v.toFixed(3)))}
 for(const name of N)console.log(name,JSON.stringify(await B.p.evaluate(name=>{const w=__W(),s=w.SITES.find(s=>s.name===name),D=w.GK[name],f=s.sc/1000;
  const inside=(x,z,P=D.edge)=>{let c=false;P.forEach(([ax,az],i)=>{const[bx,bz]=P.at(i-1);if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c});return c};
  const box=([a,b,c,d,h,,r=0])=>({a,b,c,d,h,r}),S=D.solids.map(box),hit=(q,x,z,g)=>{const u=x-q.a,k=z-q.b,C=Math.cos(q.r),N=Math.sin(q.r);return Math.abs(u*C-k*N)<q.c/2+g&&Math.abs(u*N+k*C)<q.d/2+g},crossed=new Set(),out=[],clash=[];
  for(const[wd,...P]of D.roads)for(let i=1;i<P.length;i++)for(let t=0;t<=1;t+=.02){const x=P[i-1][0]+(P[i][0]-P[i-1][0])*t,z=P[i-1][1]+(P[i][1]-P[i-1][1])*t;S.concat(D.stacks.map(q=>({a:q[0],b:q[1],c:q[3]*2,d:q[3]*2,r:0}))).forEach((q,j)=>hit(q,x,z,wd*.4)&&crossed.add(j+' at '+(x|0)+','+(z|0)))}
  S.forEach((q,j)=>{for(const m of[-1,1])for(const e of[-1,1]){const u=m*q.c/2,k=e*q.d/2,x=q.a+u*Math.cos(q.r)+k*Math.sin(q.r),z=q.b-u*Math.sin(q.r)+k*Math.cos(q.r);if(!inside(x,z))out.push([j,x|0,z|0]);S.forEach((o,i)=>i!==j&&hit(o,x,z,-3)&&clash.push(j+' into '+i))}});
  const v=s.group.position.clone(),h=(x,z)=>{v.set(x*f,0,z*f);s.group.localToWorld(v);return w.siteLand(v.x,v.z)-D.Y},yard=[];for(let x=-900;x<=900;x+=100)for(let z=-800;z<=800;z+=100)if(inside(x,z,D.yard))yard.push(h(x,z));
  const n=o=>{let k=0;o.traverse(c=>{if(c.geometry)k+=(c.geometry.index||c.geometry.attributes.position).count/3});return k},g=w.TG.gas.children.find(g=>g.name===name+' site'),[a,b]=g.children.filter(c=>c.isGroup);
  // everything near it, measured from its fence: distance in map units
  const gap=(px,pz)=>{v.set(px,s.group.position.y,pz);s.group.worldToLocal(v);const x=v.x/f,z=v.z/f;if(inside(x,z))return 0;return Math.min(...D.edge.map(([ax,az],i)=>{const[bx,bz]=D.edge.at(i-1),u=bx-ax,q=bz-az,t=Math.max(0,Math.min(1,((x-ax)*u+(z-az)*q)/(u*u+q*q)));return Math.hypot(ax+u*t-x,az+q*t-z)}))*f};
  const near=[...w.PLAZAS.map((q,i)=>[(w.CITIES[i]||['town'])[0],+(gap(q.x,q.z)-q.R).toFixed(2)]),...w.nodeList.map(q=>['substation '+(q.name||q.n),+(gap(q.x,q.z)-.45*w.SIZE.sub).toFixed(2)]),...w.SITES.filter(q=>q!==s&&q.group&&w.siteLayout(q,q.sc)).map(q=>{const L=w.siteLayout(q,q.sc);return[q.name,+(gap(q.group.position.x,q.group.position.z)-(L.round||Math.hypot(L.w,L.d)/2)).toFixed(2)]})].sort((a,b)=>a[1]-b[1]).slice(0,4);
  return{crossed:[...crossed].slice(0,12),out,clash,yard:[Math.min(...yard).toFixed(3),Math.max(...yard).toFixed(3)],near_far_triangles:[n(a),n(b)],near,turn:+s.group.rotation.y.toFixed(2)}},name)));
 await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
