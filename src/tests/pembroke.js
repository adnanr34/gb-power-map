// Run against the audit build on localhost, like the other page.js tests.
// node pembroke.js [Staythorpe|Marchwood]   the stations drawn by script; Pembroke if none is named
const assert = require('node:assert/strict');
const page = require('./page');
const NAME = process.argv[2] || 'Pembroke';
// stacks as x and z, the width of the ground picture on low quality
const WANT = {
 Pembroke: {stacks: [-660,-330,0,330,660].map(x => [x,1000,-610]), ground: 512},
 Staythorpe: {stacks: [-504,-416,6,94].map(z => [530,1000,z]), ground: 832},
 Marchwood: {stacks: [130,450].map(x => [x,1000,-399]), ground: 704}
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
    const n = o => {let k = 0; o.traverse(c => {if (c.geometry) k += c.geometry.index.count/3}); return k};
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
  await p.evaluate(() => __W().setTod('night'));
  await p.waitForFunction(() => __W().nightGrp.gas_hero.visible);
  assert.equal(await p.evaluate(() => __W().nightGrp.gas_hero.geometry.attributes.position.count), 11); // the red lights of all three: Pembroke has five chimneys, Staythorpe four, Marchwood two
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
