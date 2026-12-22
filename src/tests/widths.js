const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/out/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const res=[];
for(const [W,H] of (process.env.WS?JSON.parse(process.env.WS):[[1920,1080],[1280,760],[800,700],[600,800],[390,800],[320,640]])){const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gbmap.liteAsked','1')});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js'),contentType:'text/javascript'}));
 await p.route('**/OrbitControls.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/examples/js/controls/OrbitControls.js'),contentType:'text/javascript'}));
 await p.goto('http://127.0.0.1:8765/audit.html',{timeout:180000});await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:150000});await p.waitForTimeout(3000);
 await p.click('#wlTour',{noWaitAfter:true,timeout:90000});await p.waitForTimeout(1500);
 for(const i of [0,1,2,4,5,6,7]){await p.evaluate(i=>__W().tourGo(i),i);await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const c=document.getElementById('tour').getBoundingClientRect(),bd=document.getElementById('tourBody'),n=document.getElementById('tourNext').getBoundingClientRect(),h=document.getElementById('hud').getBoundingClientRect();
   const over=[...document.querySelectorAll('#tour *')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='auto'&&e.clientWidth>0).map(e=>e.tagName+'.'+e.className+':'+e.scrollWidth+'>'+e.clientWidth);
   return{inView:c.left>=0&&c.right<=innerWidth+1&&c.bottom<=innerHeight+1,next:n.bottom<=innerHeight&&n.height>0,overHud:c.top<h.bottom-1&&c.left<h.right,hscroll:document.documentElement.scrollWidth>innerWidth,over,scrolls:bd.scrollHeight>bd.clientHeight+2}});
  res.push([W,i+1,r]);if(i===4)await p.screenshot({path:S+`jw_${W}.png`})}
 if(errs.length)res.push([W,'errors',errs]);await p.close()}
for(const r of res)console.log(JSON.stringify(r));await b.close()})();
