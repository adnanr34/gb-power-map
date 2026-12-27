const trialID=s=>!s?null:s.a?.name?lnName(s):s.name||s[0];
window.prepareTrial=async function(i,name){
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 for(let j=0;$('loading')&&j<180;j++)await delay(500);
 if($('loading'))throw Error('Map unavailable');
 if(!$('welcome').hidden)$('wlGo').click();
 $('noGL').hidden=true;
 if(i<11&&NOGL)throw Error('3D unavailable on this browser');
 liteSet(i>=11,false);
 if(i===6){
  rpReady({t0:Date.UTC(2026,11,19,11,55),step:300000,n:3,f:{CCGT:[1000,9000,10000],WIND:[9000,5000,1000],NUCLEAR:[4000,4000,4000],SOLAR:[500,1500,700]},ws:{off:[],on:[],solar:[]}},'fixture');
  $('rpBtn').click();rpSet(1);
 }
 if(i===7){const b=document.querySelector('.chip[data-t=gas]');b.click();b.click()}
 if(i===8)document.querySelector('#scen [data-s=windy]').click();
 if(i===9)$('pinToggle')?.click();
 await delay(500);
 const s=[...SITES,...CITIES,...lines].find(q=>trialID(q)===name);
 if(!s)throw Error('Missing target '+name);
 let x=s.x,z=s.z;
 if(s.a&&s.parts){const a=s.parts.filter(p=>p.vis&&p.xz).sort((u,v)=>v.xz.length-u.xz.length)[0].xz;[x,z]=a[Math.floor(a.length/2)]}
 const d=i<4||i===11?148:i<8||i===12?69:30;
 if(d===148){x=-1;z=14}
 tween=null;controls.target.set(x,0,z);camera.position.set(x,d*Math.cos(.75),z+d*Math.sin(.75));controls.update();
 if(LITE.on)liteFly(x,z,d);
 hint();await delay(1000);
 if(!LITE.on){window.studyRunning=true;await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));window.studyRunning=false}
 if(LIVE.at!==SNAP.at||!state.f.gas||i===6&&Date.parse(VIEW?.at)!==Date.UTC(2026,11,19,12)||i===8&&state.scen!=='windy')throw Error('State mismatch');
 window.readTrial=()=>({zoom:d,mode:LITE.on?'2D':'3D',camera:LITE.on?{...LITE.V}:[camera.position.toArray(),controls.target.toArray()],layers:{...state.f},scenario:state.scen,pins:$('pinToggle')?.checked??null,replay:VIEW?.at??null,snapshot:LIVE.at,tip:!$('hint').hidden,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio});
 window.startTrial=()=>{
  clearTimeout(hintT);window.studyRunning=true;
  let last=null;
  const observe=()=>{
   const id=$('card').hidden||!$('card').getClientRects().length?null:trialID(selected);
   if(id&&last!==id)parent.studyEvent('card',id);
   last=id;
  };
  new MutationObserver(observe).observe($('card'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']});
  addEventListener('pointerup',e=>parent.studyEvent('pointer',[e.pointerType,Math.round(e.clientX),Math.round(e.clientY)]),true);
  addEventListener('keydown',e=>parent.studyEvent('key',e.key.length===1?'printable':e.key),true);
 };
 return readTrial();
};
