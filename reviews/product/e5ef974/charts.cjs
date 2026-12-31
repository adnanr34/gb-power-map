const html=require('fs').readFileSync('../gb6/index.html','utf8')
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1))
const run=Function(`const DEG2=Math.PI/180, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),SNAP={},LIVE={},IMEX={},icCodes=()=>['INTFR'],devicePixelRatio=1,TYPES=new Proxy({},{get:()=>({c:'test'})})
${cut('let VIEW=null;const HIST','/* replay bar */')}
${cut('function icSeries()', 'async function icHist()')}
${cut('function drawSpark(', 'const ICO_PLAY=')}
return {icSeries,drawSpark,HIST,frameAt,natPut,natOne}`)()
let T=Date.parse('2026-12-31T02:00Z'),step=300000,n=15,full=v=>Array(n).fill(v)
const H={t0:T,step,n,f:{CCGT:full(4000),NUCLEAR:full(3000),WIND:full(1000),INTFR:full(2000)},ws:{},b:{INTFR:[1,2,3,4,5]}}
for(let i=1;i<=5;i++)H.f.INTFR[i]=null
run.HIST.H=H
function check(){
 let layers=[],ctx={scale(){},clearRect(){},beginPath(){layers.push([])},lineTo(x,y){layers.at(-1).push(y)},closePath(){},fill(){}}
 run.drawSpark({offsetWidth:200,offsetHeight:102,getContext:()=>ctx},H)
 console.log('import chart',run.icSeries().v.slice(0,7),'mix chart import heights',layers[5].slice(0,7).map((y,i)=>Math.round(y-layers[6][i])),'frame at step 5',run.frameAt(H,5).at,run.frameAt(H,5).fuel.INTFR)
}
check();run.natPut('INTFR',T+step*5,1000,T+step*6);check()
