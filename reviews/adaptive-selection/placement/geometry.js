// Pure geometry check using measured rectangles. No additional map trials.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('../../placement/index.html','utf8')
const read=path=>JSON.parse(fs.readFileSync(path))
const map=read('A/east02.json'),card=read('B/card02.json')
const placed=[]
const move=Function('placed','hide',html.slice(html.indexOf('function coastHit('),html.indexOf('function updateLabels()'))+';return moveOffshore')(placed,l=>l.vis=false)
const blocks=card.blocks.filter(([id,x,y,w,h,v])=>w*h&&v==='visible').map(([id,x,y,w,h])=>[x-5,y-5,x+w+5,y+h+5])
for(const name of ['Netherlands','Belgium']){
 const [x,y,width,h]=map.labels.find(l=>l.name===name).rect,w=Math.round(width)
 const L={sx:x+Math.round(w/2),sy:y+h+8,w,h,el:{style:{}}}
 move(L,blocks,...map.viewport)
 console.log(name,L.vis?L.el.style.transform:'hidden')
 assert.equal(L.vis,name==='Netherlands')
 if(L.vis){
  const [a,b,c,d]=placed.at(-1)
  assert.ok(Math.hypot(a+3-x,b+2-y)<=64)
  assert.ok(blocks.every(([l,t,r,u])=>c<=l||d<=t||a>=r||b>=u))
 }
}
