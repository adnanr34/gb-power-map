// Run against the audit build on localhost, like the other page.js tests.
// node pembroke.js [Staythorpe|Marchwood|Shoreham|Yarmouth|Coryton|Langage|Seabank|Didcot|Saltend|Barford]   the stations drawn by script; Pembroke if none is named
const assert = require('node:assert/strict');
const page = require('./page');
const NAME = (process.argv[2] || 'Pembroke').replace(/^Yarmouth$/, 'Great Yarmouth').replace(/^Didcot$/, 'Didcot B').replace(/^Barford$/, 'Little Barford').replace(/^Connah$/, "Connah's Quay").replace(/^Severn$/, 'Severn Power').replace(/^Keadby$/, 'Keadby 1 & 2').replace(/^Humber$/, 'South Humber, Immingham & Killingholme').replace(/^Burton$/, 'West Burton & Cottam').replace(/^Spalding$/, 'Spalding & Sutton Bridge').replace(/^Damhead$/, 'Damhead Creek & Medway').replace(/^Rye$/, 'Rye House & Enfield').replace(/^Rocksavage$/, 'Rocksavage & Carrington');
// stacks as x, height and z (1000 high is 70 m), the width of the ground picture on low quality
const WANT = {
 Pembroke: {stacks: [-660,-330,0,330,660].map(x => [x,1000,-610]), ground: 512},
 Staythorpe: {stacks: [-504,-416,6,94].map(z => [530,1000,z]), ground: 832},
 Marchwood: {stacks: [130,450].map(x => [x,1000,-399]), ground: 704},
 Shoreham: {stacks: [[-600,1430,-190]], ground: 640, water: [[-600,-1030],[600,-1030]], sea: [[-600,1300],[0,1300],[600,1300]]},
 'Great Yarmouth': {stacks: [[422,1000,427]], ground: 640, water: [[-1220,-600],[-1220,600]], sea: [[1560,-500],[1560,0],[1560,500]]},
 Coryton: {stacks: [[590,786,74],[483,786,224]], ground: 640},
 Langage: {stacks: [[800,930,371],[800,930,439]], ground: 640},
 Seabank: {apart: true, stacks: [[-13,929,112],[-13,929,-82],[-25,929,-560]], ground: 640},
 'Didcot B': {apart: true, stacks: [[-239,1214,-330],[-239,1214,-234],[499,1214,-146],[499,1214,-50]], ground: 640},
 Saltend: {apart: true, walled: true, stacks: [-248,32,312].map(x => [x,929,-292]), ground: 640, water: [[-810,-600],[-810,600]], sea: [[1350,-700],[1350,0],[1350,700]]},
 'Little Barford': {apart: true, stacks: [[442,917,-630],[442,917,-350]], ground: 640, water: [[-1180,-600],[-1180,600]]},
 Peterhead: {apart: true, stacks: [[400,1286,287],[400,1286,403]], ground: 640, sea: [[1500,-700],[1540,0],[1500,700]]},
 Grain: {apart: true, stacks: [-250,50,350].map(x => [x,1329,-480]), ground: 640, water: [[-600,1000],[600,1000]]},
 "Connah's Quay": {apart: true, stacks: [-285,-95,95,285].map(u => [Math.round(-30+u*Math.cos(.6)+270*Math.sin(.6)),1143,Math.round(-70-u*Math.sin(.6)+270*Math.cos(.6))]), ground: 640, water: [[-600,-1070],[600,-1070]]},
 'Severn Power': {apart: true, stacks: [-195,195].map(v => [Math.round(-12-565*Math.cos(.4)+v*Math.sin(.4)),857,Math.round(-118+565*Math.sin(.4)+v*Math.cos(.4))]), ground: 640, water: [[-600,1000],[600,1000]]},
 'Keadby 1 & 2': {apart: true, stacks: [[-250,1071,100],[330,857,35],[470,857,35],[170,671,-190]], ground: 640, water: [[-600,1000],[600,1000]]},
 'South Humber, Immingham & Killingholme': {apart: true, stacks: [[-310,1000,-500],[-310,1000,-250],[-310,1000,230],[430,1286,-486],[430,1286,-374],[790,1286,-430]], ground: 640},
 'West Burton & Cottam': {apart: true, stacks: [[-740,1000,-20],[-450,1000,-20],[-160,1000,-20],[520,1071,130],[330,571,30]], ground: 640, water: [[-600,1000],[600,1000]]},
 'Spalding & Sutton Bridge': {apart: true, stacks: [[-660,1114,-40],[-430,1114,-40],[190,1071,-330],[190,1071,-20]], ground: 640, water: [[-600,1000],[600,1000]]},
 'Damhead Creek & Medway': {apart: true, stacks: [[-640,1071,50],[-400,1071,50],[330,929,40],[620,929,40]], ground: 640},
 'Rye House & Enfield': {apart: true, stacks: [[-730,829,250],[-500,829,250],[-270,829,250],[330,929,40]], ground: 640, water: [[-600,1000],[600,1000]]},
 'Rocksavage & Carrington': {apart: true, stacks: [[-700,1000,-60],[-300,1000,-60],[290,1071,120],[600,1071,120]], ground: 640, water: [[-600,1000],[600,1000]]}
}[NAME];

(async () => {
 const p = await page(1000, 700);
 try {
  await p.evaluate(() => {const q=document.getElementById('qMode'); q.value='low'; q.dispatchEvent(new Event('change'));});
  await p.waitForFunction(() => !__W().tw() && document.getElementById('wlGo').offsetParent === null);
  const plumes = () => p.evaluate(NAME => {
   const w = __W(), opacity = w.STEAM.geometry.attributes.aSA;
   return w.emitters.flatMap((e,i) => e.site.name !== NAME ? [] : [{
    source: e.local.toArray().map((v,j) => Math.round(1000*(v-(j === 1 ? .031 : 0))/e.site.sc)),
    active: [0,1,2,3].some(k => opacity.getY(4*i+k)>0)
   }]);
  }, NAME);
  assert.equal((await plumes()).length, WANT.stacks.length);
  // a station that isn't running makes no steam (the saved figures decide which those are); then run it, to check the rest
  if (await p.evaluate(NAME => !__W().SITES.find(s => s.name === NAME).out, NAME)) assert.ok((await plumes()).every(e => !e.active), 'no steam when it makes no power');
  await p.evaluate(NAME => {const s = __W().SITES.find(s => s.name === NAME); Object.defineProperty(s, 'out', {get: () => s.mw * .8, set() {}})}, NAME);
  await p.evaluate(() => __W().heroLoad());
  await p.waitForFunction(() => __W().HEROS.state === 'detailed');
  const zoom = async (distance, expected) => {
   await p.evaluate(([distance, NAME]) => {
    const w = __W(), site = w.SITES.find(s => s.name === NAME);
    w.controls.target.copy(site.group.position);
    w.camera.position.copy(site.group.position);
    distance *= w.SIZE.site; // smaller models show their detail from closer
    w.camera.position.y += distance * .6;
    w.camera.position.z += distance * .8;
    w.controls.update();
   }, [distance, NAME]);
   await p.waitForFunction(([n, NAME]) => __W().TG.gas.children.filter(o =>
    o.name.startsWith(NAME+':') && o.visible).length === n, [expected, NAME]);
  };
  await zoom(18, 1);
  await zoom(7, 2);
  await zoom(30, 0);
  await zoom(7, 2);
  assert.equal(await p.evaluate(NAME => __W().TG.gas.children.filter(o =>
   o.name.startsWith(NAME+':')).length, NAME), 2);
  await p.waitForFunction(NAME => {const w = __W(), i = w.emitters.findIndex(e => e.site.name === NAME); return [0,1,2,3].some(k => w.STEAM.geometry.attributes.aSA.getY(4*i+k) > 0)}, NAME);
  const stacks = await plumes();
  assert.deepEqual(stacks.map(e => e.source), WANT.stacks);
  assert.ok(stacks.every(e => e.active));
  assert.equal(await p.evaluate(NAME => {
   const site = __W().TG.gas.children.find(g => g.name === NAME+' site');
   return site.children[0].material.map.image.width;
  }, NAME), WANT.ground);
  if (NAME === 'Staythorpe') {
   const land = await p.evaluate(() => {
    const w = __W(), s = w.SITES.find(s => s.name === 'Staythorpe'), river = w.TG.gas.children.find(g => g.name === 'Staythorpe site').children.find(m => m.name === 'Trent');
    const v = s.group.position.clone(), m = s.group.matrix.clone(), a = river.geometry.attributes.position;
    river.updateWorldMatrix(true, false);
    const y = [], under = [];
    for (let i = 4; i < a.count; i += 9) {v.fromBufferAttribute(a, i).applyMatrix4(river.matrixWorld); y.push(v.y); under.push(v.y - w.siteLand(v.x, v.z));}
    const homes = [];
    for (let i = 0; i < w.HOUSES[0].count; i++) {w.HOUSES[0].getMatrixAt(i, m); if (!m.elements[0] && !m.elements[2]) continue;
     v.setFromMatrixPosition(m); const q = s.group.worldToLocal(v.clone()).multiplyScalar(1000 / s.sc); if (Math.abs(q.x - 80) < 890 && Math.abs(q.z + 200) < 530 || Math.abs(q.x + 700) < 300 && Math.abs(q.z - 425) < 175) homes.push([q.x|0, q.z|0]);}
    return {rise: Math.max(...y.slice(1).map((h, i) => h - y[i])), fall: y[0] - y[y.length-1], under: Math.min(...under), over: Math.max(...under), homes};
   });
   assert.ok(land.rise < .01 && land.fall > 0, 'the river runs downhill all the way ' + JSON.stringify(land));
   assert.ok(land.under > 0 && land.over < .03, 'the water lies on the land ' + JSON.stringify(land));
   assert.deepEqual(land.homes, [], 'no houses inside the station');
  }
  if (NAME === 'Marchwood') {
   const site = await p.evaluate(() => {
    const w = __W(), s = w.SITES.find(s => s.name === 'Marchwood'), g = w.TG.gas.children.find(g => g.name === 'Marchwood site'), [near, far] = g.children.filter(c => c.isGroup), v = s.group.position.clone(), m = s.group.matrix.clone();
    const h = (x, z) => {v.set(x*s.sc/1000, 0, z*s.sc/1000).applyMatrix4(s.group.matrixWorld); return w.siteLand(v.x, v.z)};
    const yard = [], sea = [], wet = [], homes = [];
    for (let x = -900; x <= 900; x += 150) {for (let z = -650; z <= 600; z += 125) yard.push(h(x, z)); if (Math.abs(x) < 700) sea.push(h(x, -1360))}
    for (const im of [w.HOUSES[0], w.TOWERS[0]]) for (let i = 0; i < im.count; i++) {im.getMatrixAt(i, m); if (!m.elements[0] && !m.elements[2]) continue; v.setFromMatrixPosition(m); const q = s.group.worldToLocal(v.clone()).multiplyScalar(1000/s.sc); if (Math.abs(q.x) < 960 && q.z > -1300 && q.z < 640) homes.push([q.x|0, q.z|0])}
    const n = o => {let k = 0; o.traverse(c => {if (c.geometry) k += (c.geometry.index || c.geometry.attributes.position).count/3}); return k};
    return {bump: Math.max(...yard) - Math.min(...yard), sea: Math.max(...sea), homes, near: near.visible, far: far.visible, tri: [n(near), n(far)]};
   });
   assert.ok(site.bump < .02, 'the yard is level ' + JSON.stringify(site));
   assert.ok(site.sea < 0, 'there is water beside the quay ' + JSON.stringify(site));
   assert.deepEqual(site.homes, [], 'no houses inside the station');
   assert.ok(site.near && !site.far && site.tri[1] < site.tri[0] / 8, 'the plain copy is much lighter ' + JSON.stringify(site));
   await zoom(45, 0);
   assert.deepEqual(await p.evaluate(() => __W().TG.gas.children.find(g => g.name === 'Marchwood site').children.filter(c => c.isGroup).map(c => c.visible)), [false, true], 'the plain copy takes over at a distance');
   await zoom(7, 2);
   assert.deepEqual(await p.evaluate(() => __W().TG.gas.children.find(g => g.name === 'Marchwood site').children.filter(c => c.isGroup).map(c => c.visible)), [true, false]);
   console.log('Marchwood ' + JSON.stringify(site));
  }
  if (NAME !== 'Pembroke' && NAME !== 'Staythorpe' && NAME !== 'Marchwood') {
   const site = await p.evaluate(([NAME, WANT]) => {
    const w = __W(), s = w.SITES.find(s => s.name === NAME), D = w.GK[NAME], f = s.sc/1000, g = w.TG.gas.children.find(g => g.name === NAME+' site'), [near, far] = g.children.filter(c => c.isGroup), v = s.group.position.clone(), m = s.group.matrix.clone();
    const h = ([x, z]) => {v.set(x*f, 0, z*f).applyMatrix4(s.group.matrixWorld); return w.siteLand(v.x, v.z)};
    const inside = (x, z, P = D.edge) => {let c = false; P.forEach(([ax, az], i) => {const [bx, bz] = P.at(i-1); if ((az > z) !== (bz > z) && x < (bx-ax)*(z-az)/(bz-az)+ax) c = !c}); return c};
    // roads go round the buildings and chimneys, and no building's corner is buried in a bank
    const edge = (x, z) => Math.min(...D.edge.map(([ax, az], i) => {const [bx, bz] = D.edge.at(i-1), u = bx-ax, w = bz-az, t = Math.max(0, Math.min(1, ((x-ax)*u+(z-az)*w)/(u*u+w*w))); return Math.hypot(ax+u*t-x, az+w*t-z)}));
    const crossed = [], buried = [];
    for (const [w, ...P] of D.roads) for (let i = 1; i < P.length; i++) for (let t = 0; t <= 1; t += .02) {
     const x = P[i-1][0]+(P[i][0]-P[i-1][0])*t, z = P[i-1][1]+(P[i][1]-P[i-1][1])*t;
     for (const [a, b, c, d,,, r = 0] of D.solids.concat(D.stacks.map(q => [q[0], q[1], q[3]*2, q[3]*2]))) {const u = x-a, k = z-b, C = Math.cos(r), S = Math.sin(r); if (Math.abs(u*C-k*S) < c/2+w*.4 && Math.abs(u*S+k*C) < d/2+w*.4) crossed.push([x|0, z|0])}
    }
    for (const [a, b, c, d,,, r = 0] of D.solids) for (const q of [-1, 1]) for (const e of [-1, 1]) {const u = q*c/2, k = e*d/2, x = a+u*Math.cos(r)+k*Math.sin(r), z = b-u*Math.sin(r)+k*Math.cos(r); if (!inside(x, z) || D.rise && D.rise(x, z, true, edge(x, z)) > 12) buried.push([x|0, z|0])}
    // no building's corner is inside another, no road leaves a walled yard, and the land under that road is level
    const clash = [], strayed = [];
    if (WANT.apart) D.solids.forEach(([a, b, c, d,,, r = 0], j) => {for (const q of [-1, 1]) for (const e of [-1, 1]) {const u = q*c/2, k = e*d/2, x = a+u*Math.cos(r)+k*Math.sin(r), z = b-u*Math.sin(r)+k*Math.cos(r);
     D.solids.forEach(([A, B, W, H,,, R = 0], i) => {if (i === j) return; const s = x-A, t = z-B, C = Math.cos(R), S = Math.sin(R); if (Math.abs(s*C-t*S) < W/2-3 && Math.abs(s*S+t*C) < H/2-3) clash.push(j+' into '+i)})}});
    if (WANT.walled) for (const [, ...P] of D.roads) for (let i = 1; i < P.length; i++) for (let t = 0; t <= 1; t += .05) {const q = [0, 1].map(k => P[i-1][k]+(P[i][k]-P[i-1][k])*t); if (!inside(...q) || Math.abs(h(q)-D.Y) > .03) strayed.push(q.map(Math.round))}
    const yard = [], homes = [];
    for (let x = -900; x <= 900; x += 150) for (let z = -700; z <= 700; z += 140) if (inside(x, z, D.yard)) yard.push(h([x, z]));
    for (const im of [w.HOUSES[0], w.TOWERS[0]]) for (let i = 0; i < im.count; i++) {im.getMatrixAt(i, m); if (!m.elements[0] && !m.elements[2]) continue; v.setFromMatrixPosition(m); const q = s.group.worldToLocal(v.clone()).multiplyScalar(1/f); if (inside(q.x, q.z)) homes.push([q.x|0, q.z|0])}
    const n = o => {let k = 0; o.traverse(c => {if (c.geometry) k += (c.geometry.index || c.geometry.attributes.position).count/3}); return k};
    // nothing in the nearest model or the far copy covers the orange band, which shows that a chimney is burning gas: look in at it from 16 sides
    let seenAt = 0; const hidden = [], ray = new THREE.Raycaster(), V = (x, y, z) => new v.constructor(x*f, y*f, z*f).applyMatrix4(s.group.matrixWorld);
    g.updateMatrixWorld(true);
    for (const [x, z, H, r] of D.stacks) for (let i = 0; i < 16; i++) for (const [k, G] of [['near', near], ['far', far]]) if ([H-135, H-119, H-103].every(y => {
     const a = i*.3927+.1, o = V(x+(r+16)*Math.cos(a), y, z+(r+16)*Math.sin(a)), d = V(x, y, z).sub(o), L = d.length()/(r+16); ray.set(o, d.normalize());
     const hit = ray.intersectObject(G, true)[0]; const from = hit ? r+16-hit.distance/L : 0; seenAt = Math.max(seenAt, from); return from > r+.8;
    })) hidden.push(k+' '+[x, z, i].map(Math.round)); // a walkway or a tower's shoulder may cover part of its height
    // the dock or river lies on its bed; `solids` are the shapes that shade the ground and make the far copy
    return {bump: [Math.min(...yard)-D.Y, Math.max(...yard)-D.Y], bed: (WANT.water||[]).map(q => h(q)-D.Y), sea: (WANT.sea||[]).map(h), homes, crossed, buried, clash, strayed, hidden, seenAt, near: near.visible, far: far.visible, tri: [n(near), n(far)], all: w.TG.gas.children.filter(o => o.name.startsWith(NAME+':')).map(n)};
   }, [NAME, WANT]);
   console.log(NAME + ' ' + JSON.stringify(site));
   assert.ok(site.bump[0] > -.03 && site.bump[1] < .01, 'the paved yard is level');
   assert.ok(site.bed.every(y => y < 0), 'the dock or river lies above its bed');
   assert.ok(site.sea.every(y => y < 0), 'the beach runs down into the sea');
   assert.deepEqual(site.homes, [], 'no houses inside the station');
   assert.deepEqual(site.crossed, [], 'no road runs through a building');
   assert.deepEqual(site.buried, [], 'every building stands inside the fence, clear of any bank');
   assert.deepEqual(site.clash, [], 'no building stands inside another');
   assert.ok(site.seenAt > 10, 'the look at the orange band found the chimneys');
   assert.deepEqual(site.hidden, [], 'the orange band shows on every chimney, near and far');
   assert.deepEqual(site.strayed, [], 'the roads stay level and inside the sea wall');
   assert.ok(site.near && !site.far && site.tri[1] < site.tri[0] / 6, 'the plain copy is much lighter');
   const shown = () => p.evaluate(NAME => __W().TG.gas.children.find(g => g.name === NAME+' site').children.filter(c => c.isGroup).map(c => c.visible), NAME);
   await zoom(45, 0);
   assert.deepEqual(await shown(), [false, true], 'the plain copy takes over at a distance');
   await zoom(7, 2);
   assert.deepEqual(await shown(), [true, false]);
  }
  await p.evaluate(() => __W().setTod('night'));
  await p.waitForFunction(() => __W().nightGrp.gas_hero.visible);
  assert.equal(await p.evaluate(() => __W().nightGrp.gas_hero.geometry.attributes.position.count), 72); // the red lights of every one: Pembroke has five chimneys, Staythorpe four, Seabank and Saltend three, Marchwood, Coryton and Little Barford two, Didcot B two with two flues each, Langage one with two flues, Shoreham and Great Yarmouth one, Keadby four, the Humber three white ones, a wide one with two lights and one more, West Burton and Cottam five, Spalding and Sutton Bridge four, and four at each of the last three plots
  await p.click$('[data-t="gas"]');
  await p.waitForFunction(() => !__W().nightGrp.gas_hero.visible);
  assert.ok((await plumes()).every(e => !e.active));
  assert.equal(await p.evaluate(() => __W().TG.gas.visible), false);
  await p.click$('[data-t="gas"]');
  await p.waitForFunction(() => __W().nightGrp.gas_hero.visible);
  assert.ok((await plumes()).every(e => e.active));
  assert.deepEqual(p.errs, []);
  console.log(NAME+' detail levels, steam, warning lights and gas filter passed');
 } finally {
  await p.end();
 }
})().catch(error => { console.error(error); process.exitCode = 1; });
