// v0.18.4: the colour-blind colours reach every place a source is coloured, and the words from the visitors' feedback.
// node colours.js width height tag live.json [lite]   (skips 3D drawing; quick)
const page=require('./page');const[W,H,T,F,L]=[+process.argv[2],+process.argv[3],...process.argv.slice(4)],lite=L==='lite';
// how far apart two colours look (CIE76) with each kind of colour blindness (Machado and others, 2009, full strength)
const M={red:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],green:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],blue:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]};
const lab=(h,m)=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4),d=(A,v)=>A.map(r=>r.reduce((a,b,i)=>a+b*v[i],0)),s=d(m,v).map(x=>Math.min(1,Math.max(0,x))),f=d([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]],s).map((x,i)=>x/[.9505,1,1.089][i]).map(x=>x>.008856?Math.cbrt(x):7.787*x+16/116);return[116*f[1]-16,500*(f[0]-f[1]),200*(f[1]-f[2])]};
const closest=C=>{let b=[999];for(const n in M)for(let i=0;i<C.length;i++)for(let j=0;j<i;j++){const p=lab(C[i],M[n]),q=lab(C[j],M[n]),d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(d<b[0])b=[+d.toFixed(1),n,C[i],C[j]]}return b};
(async()=>{const p=await page(W,H,{live:F,lite}),ok=p.ok,E=(f,a)=>p.evaluate(f,a),txt=()=>E(()=>document.getElementById('tourBody').textContent);
let zz;const set=on=>E(on=>{const c=document.getElementById('cbT');c.checked=on;c.dispatchEvent(new Event('change'))},on);
 const look=()=>E(()=>{const w=__W(),hex=s=>{const m=s.match(/\d+/g).map(Number);return'#'+m.slice(0,3).map(n=>n.toString(16).padStart(2,'0')).join('')};return{lights:[...new Set(w.TOUR.streams?w.TOUR.streams.P.map(q=>q.c):[])],key:[...document.querySelectorAll('.tflow i')].map(e=>hex(getComputedStyle(e).backgroundColor)),bar:[...document.querySelectorAll('#mix>span')].map(e=>hex(getComputedStyle(e).backgroundColor)),chips:[...document.querySelectorAll('#types .chip')].map(e=>e.style.getPropertyValue('--c').trim()),label:w.labels.filter(l=>l.site&&l.site.t==='nuc')[0].el.style.getPropertyValue('--c').trim()}});
 await p.go(1);const a=await look();await set(true);await p.waitForTimeout(500);await p.ready();const b=await look();
 ok('the setting changes the lights, the key, the bar, the source list and the names',(lite||a.lights.join()!==b.lights.join())&&a.key.join()!==b.key.join()&&a.bar.join()!==b.bar.join()&&a.chips.join()!==b.chips.join()&&a.label!==b.label,['lights','key','bar','chips','label'].filter(k=>a[k].toString()===b[k].toString()).join());
 ok('every colour in the key is a colour of the lights',b.key.every(c=>b.lights.includes(c)),b.key+' | '+b.lights);
 const d0=closest(a.lights),d1=closest(b.lights);ok('the lights are easier to tell apart',d1[0]>19&&d1[0]>d0[0],d0.join(' ')+' → '+d1.join(' '));
 const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return.2126*v[0]+.7152*v[1]+.0722*v[2]},con=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((a,b)=>a-b);return(y+.05)/(x+.05)},faint=b.chips.slice(0,7).filter(c=>con(c,'#1d3530')<1.8||con(c,'#fffdf6')<1.45);ok('no colour is lost on dark land or on a cream panel',!faint.length,faint.join());
 ok('the setting doesn’t move the visitor on',await p.at()==='1.0');
 await p.go(2);await p.go(5);await p.go(1);ok('and it lasts through the scenes',(await look()).lights.join()===b.lights.join());
 await set(false);await p.waitForTimeout(400);ok('turning it off puts every colour back',(z=>JSON.stringify(z)===JSON.stringify(a))(zz=await look()),JSON.stringify([a,zz]));
 await p.click$('#tourMore');ok('the answer about the mix says where the setting is',/Colour-blind-friendly/.test(await txt()));
 // the kettle test in words
 for(const[k,re]of[[1,/falls from 50 to 49\.83 hertz/],[2,/climbs from 49\.83 to 50 hertz/]]){await p.go(6,k);const l=await E(()=>document.querySelector('.tfq svg').getAttribute('aria-label'));ok('the dial says its number, '+k,re.test(l),l)}
 // no scene asks the same question twice
 const N=await E(()=>__W().STEPS.map(s=>s.B.length)),rep=[];for(let i=0;i<N.length;i++){const Q=[];for(let k=0;k<N[i];k++){await p.go(i,k);const q=await E(()=>{const b=document.getElementById('tourMore');return b&&b.textContent});if(q&&Q.includes(q))rep.push(i+'.'+k+' '+q);Q.push(q);if(q){await p.click$('#tourMore');const t=await txt();if(/undefined|NaN/.test(t))rep.push(i+'.'+k+' bad answer')}}}ok('no question comes round twice in a scene',!rep.length,rep.join());
 // estimates are labelled, and reported figures aren't
 await p.go(4,0);ok('the busiest line is called an estimate',/our estimate/.test(await txt()));await p.go(2);
 const e=await E(()=>{const w=__W(),S=w.SITES.filter(s=>(s.t==='off'||s.t==='on')&&s.out>30&&s.status!=='build'&&s.status!=='closed');return[S.findIndex(s=>s.units),S.findIndex(s=>!s.units)].map(i=>{if(i<0)return null;w.srcPick('wind',S[i]);return document.getElementById('tourBody').textContent})});
 ok('a station’s own figure isn’t called an estimate, and a shared-out one is',e[0]&&!/our estimate/.test(e[0])&&e[1]&&/our estimate/.test(e[1]),e.map(x=>x&&x.slice(-160)).join(' | '));
 // area-wide sites
 await p.go(3,0,'sol');const s=await E(()=>[__W().MACH.site.cl,__W().MACH.site.out]),t=await txt();ok('an area’s solar farms aren’t called one site',!s[0]||/group/.test(t),t);
 // changing colours leaves a half-typed town alone
 await p.go(0,0);await E(()=>{document.getElementById('townQ').value='Shef'});await set(true);await p.waitForTimeout(200);ok('a half-typed town stays',await E(()=>document.getElementById('townQ').value)==='Shef');await set(false);
 // cables stand out from their dark edge with each kind of colour blindness. Orange and yellow can look alike, so stripes, not colour, tell buried cables from undersea ones
 {const Y=await E(()=>['ug','ss'].map(k=>{const s=__W().STYLE[k];return{c:'#'+s.c.toString(16).padStart(6,'0'),dash:s.dash,edge:s.edge}})),bad=[];if(!Y.every(s=>s.edge))bad.push('no dark edge');if(!Y[0].dash||Y[1].dash)bad.push('same pattern');
  for(const n in M){const L=c=>lab(c,M[n]),far=(a,b)=>{const p=L(a),q=L(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};for(const s of Y)if(L(s.c)[0]-L('#0d1f2e')[0]<45)bad.push(n+' '+s.c+' on its edge');if(far(Y[0].c,'#fff7db')<20)bad.push(n+' stripes')}ok('cables stand out for colour-blind visitors',!bad.length,bad.join())}
 // cables are wide on the main map and slim while the journey lights up lines, then wide again
 {const U=()=>E(()=>__W().U_SLIM.value);await p.go(4);const a=await U();await E(()=>__W().tourEnd());await p.waitForTimeout(1500);const b=await U();ok('cables go slim for the journey and come back',lite||a===1&&b===0,a+' '+b)}
 ok('errors',!p.errs.length,p.errs.join('|'));console.log(T,'failures',p.fails());await p.end();process.exit(p.fails()?1:0)})();
