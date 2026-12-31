const h=require('fs').readFileSync('../gb5/index.html','utf8'),lines=h.split('\n'),line=s=>lines.find(l=>l.startsWith(s));
let defs=lines.filter(l=>l.includes("ask:['")||/^  q:'.*',m:/.test(l)).map(l=>l.includes("ask:['")?l.slice(l.indexOf("ask:[")+5,l.lastIndexOf('`')+1+(l[l.lastIndexOf('`')+1]==='}'?1:0)):l.trim().slice(2).replace(',m:',',').split('`}}')[0]+'`}')
const mk=Function('past','has','out',`
 const NOW_FOR=1200000,Date=globalThis.Date,vLadder=()=>"",isPast=()=>past,state={scen:'live'},dataAt=()=>past?'11:40':'12:00',R={demand:18000,b6:500},TOUR={freq:{v:49.91,at:new Date(Date.now()-(past?1200000:1000)).toISOString()}},SITES=[{name:'Coryton',out,t:'gas'}],CB=false,LITE={on:true},srcP=k=>k==='wind'?55:0,noSol=()=>!has,esc=x=>x,tGW=x=>x/1000+' GW',kettles=x=>x,tEst=()=>'',tScotWind=()=>1234,tBat=()=>'charging with 50 MW',tHz=f=>f.v,ukTime=x=>'test time',capNow=()=>[0,25,'test period'];
 ${['const fqOld=','const tWhen=','const tWhenC=','const tIs=','const tBig='].map(line).join('\n')}
 return [${defs.map(d=>'['+d+']').join(',')}].map(([q,a])=>[q,a().replace(/<[^>]*>/g,' ')])
`)
let old=mk(true,false,400),now=mk(false,false,400),zero=mk(true,true,0)
console.log(old.length,'answers')
old.forEach(([q,s],i)=>console.log(q,s===now[i][1]&&!s.includes('latest reading')?'unchanged':s))
console.log('idle',zero.find(([q])=>q.startsWith('How much power is')))
const dial=Function('age',`const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),NOW_FOR=1200000,ukTime=()=>'<time>',TOUR={freq:{v:49.91,at:new Date(Date.now()-age).toISOString()}};
${line('const fqOld=')}
${lines.slice(lines.findIndex(l=>l.startsWith('function vFreq(')),lines.findIndex(l=>l.includes("fqOld()?'From Elexon"))+1).join('\n')}
return vFreq().split('class="mute">')[1]`)
for(let age of [1199000,1200000,1800000])console.log(age,dial(age))
