import assert from 'node:assert/strict';
export default async ({ p, shot, wait, click, fs }) => {
  await shot('Web');
  await click('#power');
  await p.waitForSelector('#enterChapter');
  await click('[title="游园设置"]');
  const dl = p.waitForEvent('download', { timeout: 20000 });
  await click('#saveWorld');
  const f = await dl;
  await f.saveAs('../menu.html');
  assert(fs.statSync('../menu.html').size > 16000000);
  console.log('SETTINGS EXPORT PASS');
};
