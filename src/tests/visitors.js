// The six visitors of check B (ROADMAP.md) go through the journey the way they would: node visitors.js live.json [adult|student|savvy|keyboard|oldphone|colour]
// Not a pass-or-fail test: it prints everything each visitor reads, in order, counts what they touch, and takes a few pictures (out/vis_<name>_*.png), for judging the goal: could they say what boils the kettle, how one source works, why the mix changes, and how it gets home?
const open=require('./page');const[F,WHO]=process.argv.slice(2),OUT=__dirname+'/out/vis_';
const V={adult:{W:390,H:844,town:'bradford',guess:'wind',see:'wind'},student:{W:1366,H:768,guess:'nuc',see:'nuc',asks:1},savvy:{W:1920,H:1080,guess:'gas',see:'gas',asks:1},keyboard:{W:1280,H:800,guess:'sol',see:'hyd',keys:1},oldphone:{W:360,H:640,town:'stornoway',guess:'none',see:'bio',lite:1},colour:{W:1366,H:768,guess:'hyd',see:'sol',cb:1}};
(async()=>{for(const n of WHO?[WHO]:Object.keys(V)){const v=V[n],p=await open(v.W,v.H,{live:F,lite:v.lite,draw:false}),t0=Date.now();let touch=0,words=0,touchNote='';console.log('\n===== '+n,v.W+'x'+v.H);
 if(v.cb)await p.evaluate(()=>{const c=document.getElementById('cbT');if(c){c.checked=true;c.dispatchEvent(new Event('change'))}});
 const press=async s=>{touch++;if(v.keys){for(let i=0;i<40;i++){if(await p.evaluate(s=>document.activeElement&&document.activeElement.matches(s),s)){await p.keyboard.press('Enter');return}await p.keyboard.press('Tab')}console.log('  !! cannot reach '+s+' by keyboard');await p.click$(s)}else await p.click$(s)},
  read=async x=>{const t=await p.evaluate(vh=>{const b=document.getElementById('tourBody').cloneNode(true);b.querySelectorAll(`button:not(.gw)${vh?'':',.vh'}`).forEach(e=>e.remove());return b.innerHTML.replace(/<\/(p|h3|li|div)>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').replace(/&amp;/g,'&').trim()},!!v.keys);words+=t.split(' ').length;console.log((x||await p.at())+' | '+t)},
  shot=async x=>{if(v.lite)await p.waitForTimeout(400);await p.screenshot({path:OUT+n+'_'+x+'.png'})};
 await p.evaluate(()=>__W().tourStart(0));await p.ready();
 if(v.town){await read();await p.evaluate(q=>{const i=document.getElementById('townQ');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}))},v.town);await press('#townL [data-town]');await p.ready()}
 for(let g=0;g<40;g++){if(!await p.ready())console.log('  !! no pop-out at '+await p.at());await read();const at=await p.at();
  if(v.asks&&await p.evaluate(()=>!!document.getElementById('tourMore'))){await press('#tourMore');await read('  asks');await press('#tourMore')}
  if(v.lite||at==='4.1'||at==='3.1')await shot(at);
  if(at==='0.0'){await press('#townEx');continue}
  if(at==='0.1'&&!v.app){v.app=1;for(const k of v.asks?['fridge','wash','tv','phone']:['wash']){await press('#a-'+k);await read('  looks at '+k)}}
  if(at==='0.2'){await press(`[data-guess=${v.guess}]`);continue}
  if(at==='2.0'){await press(`[data-src=${v.see}]`);await p.waitForTimeout(200);await p.ready();await read('  taps '+v.see)}
  if(at==='3.1'){await press('#l-0');await read('  turns it down');await press('#l-1');await read('  half')}
  if(at==='4.1'){await press('#lnNext');await p.ready();await read('  another line')}
  if(at==='4.2'){await press('[data-cty=Norway]');await p.waitForTimeout(200);await p.ready();await read('  Norway')}
  if(at==='5.0')for(const s of['Breakfast','Teatime']){const id=await p.evaluate(s=>'#'+[...document.querySelectorAll('[data-stop]')].find(b=>b.textContent===s).id,s);await press(id);await p.waitForTimeout(400);touchNote=await p.evaluate(()=>document.getElementById('dayT').textContent+' '+document.getElementById('dayM').textContent);words+=touchNote.split(' ').length;console.log('  jumps to '+s+' | '+touchNote)}
  if(at==='6.1'){await press('#fqHold');await p.waitForFunction(()=>__W().TOUR.k===2);continue}
  await p.waitForFunction(()=>!document.getElementById('thot').hidden||document.getElementById('tourGo'),null,{timeout:20000});
  const end=await p.evaluate(()=>{const b=document.getElementById('tourGo');return b&&b.textContent==='Explore the map'});await press(await p.evaluate(()=>document.getElementById('thot').hidden)?'#tourGo':'#thot');if(end)break}
 console.log(`${n}: ${touch} touches, ${words} words, errors ${JSON.stringify(p.errs)}, ended ${(await p.at()).startsWith('-1')}`);await p.end()}})();
