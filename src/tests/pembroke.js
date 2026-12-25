// Run against the audit build on localhost, like the other page.js tests.
const assert = require('node:assert/strict');
const page = require('./page');

(async () => {
 const p = await page(1000, 700);
 try {
  await p.evaluate(() => {const q=document.getElementById('qMode'); q.value='low'; q.dispatchEvent(new Event('change'));});
  await p.waitForFunction(() => !__W().tw() && document.getElementById('wlGo').offsetParent === null);
  const plumes = () => p.evaluate(() => {
   const w = __W(), opacity = w.STEAM.geometry.attributes.aSA;
   return w.emitters.flatMap((e,i) => e.site.name !== 'Pembroke' ? [] : [{
    source: e.local.toArray().map((v,j) => Math.round(1000*(v-(j === 1 ? .031 : 0))/e.site.sc)),
    active: [0,1,2,3].some(k => opacity.getY(4*i+k)>0)
   }]);
  });
  assert.equal((await plumes()).length, 5);
  await p.evaluate(() => __W().heroLoad());
  await p.waitForFunction(() => __W().HEROS.state === 'detailed');
  const zoom = async (distance, expected) => {
   await p.evaluate(distance => {
    const w = __W(), site = w.SITES.find(s => s.name === 'Pembroke');
    w.controls.target.copy(site.group.position);
    w.camera.position.copy(site.group.position);
    w.camera.position.y += distance * .6;
    w.camera.position.z += distance * .8;
    w.controls.update();
   }, distance);
   await p.waitForFunction(n => __W().TG.gas.children.filter(o =>
    o.name.startsWith('Pembroke:') && o.visible).length === n, expected);
  };
  await zoom(18, 1);
  await zoom(7, 2);
  await zoom(30, 0);
  await zoom(7, 2);
  assert.equal(await p.evaluate(() => __W().TG.gas.children.filter(o =>
   o.name.startsWith('Pembroke:')).length), 2);
  const stacks = await plumes();
  assert.deepEqual(stacks.map(e => e.source), [-660,-330,0,330,660].map(x => [x,1000,-610]));
  assert.ok(stacks.every(e => e.active));
  assert.equal(await p.evaluate(() => {
   const site = __W().TG.gas.children.find(g => g.name === 'Pembroke site');
   return site.children[0].material.map.image.width;
  }), 512);
  await p.evaluate(() => __W().setTod('night'));
  await p.waitForFunction(() => __W().nightGrp.gas_hero.visible);
  assert.equal(await p.evaluate(() => __W().nightGrp.gas_hero.geometry.attributes.position.count), 5);
  await p.click$('[data-t="gas"]');
  await p.waitForFunction(() => !__W().nightGrp.gas_hero.visible);
  assert.ok((await plumes()).every(e => !e.active));
  assert.equal(await p.evaluate(() => __W().TG.gas.visible), false);
  await p.click$('[data-t="gas"]');
  await p.waitForFunction(() => __W().nightGrp.gas_hero.visible);
  assert.ok((await plumes()).every(e => e.active));
  assert.deepEqual(p.errs, []);
  console.log('Pembroke detail levels, steam, warning lights and gas filter passed');
 } finally {
  await p.end();
 }
})().catch(error => { console.error(error); process.exitCode = 1; });
