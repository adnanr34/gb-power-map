// The two journey cards that nearly fill a phone, with the longest station name: node roomy.js live.json
// Scene 2 upright and scene 6 held sideways, with gas leading. Each must fit, with a line of text to spare. (skips 3D drawing; quick)
const open=require('./page');const fs=require('fs');(async()=>{let bad=0;
 const gas=JSON.parse(fs.readFileSync(process.argv[2]));const G={CCGT:19800,WIND:1100};Object.assign(gas.fuel,G);for(const k in G)gas.hist.f[k][gas.hist.n-1]=G[k];const f=__dirname+'/out/gas.json';fs.writeFileSync(f,JSON.stringify(gas));
 await Promise.all([[390,844,1,0],[412,915,1,0],[844,390,5,16]].map(async([W,H,i,spare])=>{const p=await open(W,H,{live:f});await p.go(0,0);
  const r=await p.evaluate(()=>{const w=__W(),s=w.SITES.filter(s=>s.t==='gas'&&!s.status).sort((a,b)=>b.name.length-a.name.length)[0],c=[...w.PLACES].sort((a,b)=>b[0].length-a[0].length)[0];w.TOUR.guess='nuc';w.TOUR.town=[c[0],c[1],c[2],0,''];w.TOUR.pin={k:'gas',s};return s.name+' / '+c[0]});
  await p.go(i,0);await p.evaluate(n=>{const w=__W();w.TOUR.pin={k:'gas',s:w.SITES.find(s=>s.name===n)};w.tourText(true)},r.split(' / ')[0]);await p.waitForTimeout(400);
  const g=await p.evaluate(()=>{const e=document.getElementById('tsay');return{over:e.scrollHeight-e.clientHeight,spare:parseFloat(e.style.maxHeight)-e.offsetHeight,t:document.getElementById('tourBody').innerText,small:[...e.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.matches('.gw')&&b.id!=='jGrip'&&b.offsetHeight<44).map(b=>b.textContent)}});
  const ok=g.over<=1&&g.spare>=spare&&!g.small.length&&(i!==1||g.t.includes(r.split(' / ')[0]))&&!p.errs.length;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',`${W}x${H} scene ${i+1}`,`scrolls ${g.over}px, ${Math.round(g.spare)}px to spare`,r,g.small.join(', '),p.errs.join(' '));await p.end()}));
 console.log('problems',bad);process.exit(bad?1:0)})();
