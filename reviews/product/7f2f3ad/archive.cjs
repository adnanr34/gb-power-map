const source=require('fs').readFileSync('probe.cjs','utf8').split('(async()=>{for(const root')[0]
eval(source+`for(const root of ['oldgb','gbcheck2']){
 const a=app(root),L=json(fs.readdirSync('.').find(n=>n.startsWith('snap')&&json(n).at.startsWith('2026-12-22T11:10')))
 console.log(root,L.at,a.solarEst(L),a.solarEst({...L,solar:null,solarAt:null}))
}`)
