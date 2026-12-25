import assert from 'node:assert/strict';
export default async ({ p, shot, wait, click, fs }) => {
  const data = JSON.parse(fs.readFileSync('examples/demo-data.json', 'utf8'));
  const bundled = await p.evaluate(() => window.__sealedMemoir);
  assert.equal(bundled.chapters.length, data.chapters.length);
  for (let i = 0; i < data.chapters.length; i++)
    if (data.chapters[i].narrative)
      assert.equal(bundled.chapters[i].narrative, data.chapters[i].narrative);
  await click('#power');
  await p.waitForSelector('#enterChapter');
  await wait(1500);
  assert.equal(await p.locator('.rail button').count(), 10);
  const body = await p.locator('body').innerText();
  assert(!data.easterEggs.some((x) => body.includes(x)));
  console.log('EXPORTED REOPEN PASS');
};
