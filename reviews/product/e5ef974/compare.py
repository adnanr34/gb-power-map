exec(open("verify.py").read())
for s in ['year','actual']:
 js=(d/'EVIDENCE.md').read_text().split('## '+s+'.cjs')[1].split('```js')[1].split('```')[0].replace("get('e147b6e')","get('../gb6')").replace("get('5fef071')","get('../gb5')").replace('solarEst,sunK,','sunOf,solarEst,sunK,').replace('return {t,dt:', 'return {full:L.sun?.length===51&&L.sun.at(-1)[0]-L.sun[0][0]===50*M*30,absent:post.sunOf(L)==null,t,dt:')
 js=js.replace("return {sunOf,solarEst,sunK,", "return {reset:()=>{WS.solar=[]},sunOf,solarEst,sunK,").replace("function score(L,truth){","function score(L,truth){post.reset();pre.reset();")
 js=js.split("for(let k of [0,.01")[0]+"console.log('snap stats',stats(snaps.filter(x=>x.k>0)));console.log('snap differences',snaps.filter(v=>v.b!==v.c).length);let year=[];"+js.split('let year=[];')[1].split("console.log('annual'")[0]+"""
 console.log('daylight',stats(day),'changed',day.filter(v=>v.b!==v.c).length,'absent',day.filter(v=>v.absent).length,'exclude absent',stats(day.filter(v=>!v.absent)))
 console.log('51 regular observations',stats(day.filter(v=>v.full)),day.filter(v=>v.full&&v.b!==v.c).length);console.log(day.filter(v=>v.b!==v.c).slice(0,3))
 """
 print(s,flush=True)
 subprocess.run(['node','-e',js],check=True)
