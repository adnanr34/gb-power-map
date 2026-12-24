// Run against the audit build on localhost, like the other page.js tests.
const assert = require('node:assert/strict');
const page = require('./page');

(async () => {
 const p = await page(1000, 700);
 try {
  await p.evaluate(() => {const q=document.getElementById('qMode'); q.value='low'; q.dispatchEvent(new Event('change'));});
  await p.waitForFunction(() => !__W().tw() && document.getElementById('wlGo').offsetParent === null);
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
  await p.click$('[data-t="gas"]');
  assert.equal(await p.evaluate(() => __W().TG.gas.visible), false);
  assert.deepEqual(p.errs, []);
  console.log('Pembroke detail levels and gas filter passed');
 } finally {
  await p.end();
 }
})().catch(error => { console.error(error); process.exitCode = 1; });
