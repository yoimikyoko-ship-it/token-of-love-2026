import assert from 'node:assert/strict';
export default async ({ p, shot, wait, click, fs }) => {
  const data = JSON.parse(fs.readFileSync('examples/demo-data.json', 'utf8'));
  const ready = async (sel) => p.locator(sel).first().waitFor({ state: 'visible', timeout: 15000 });
  const progress = () =>
    p.evaluate(() => {
      const key = Object.keys(localStorage).find((k) => k.startsWith('tol_world_v3'));
      return key ? JSON.parse(localStorage[key]) : null;
    });
  const secret = async () => {
    const text = await p.locator('body').innerText();
    assert(!data.easterEggs.some((x) => text.includes(x)), 'unexpected reveal');
  };
  await secret();
  await p.mouse.click(855, 496);
  await ready('#enterChapter');
  await wait(1900);
  await shot('stations');
  await secret();
  await p.mouse.click(951, 334);
  await wait(450);
  console.log('egg count', (await progress())?.discoveredEggIndices.length);
  if (await p.locator('.egg').count()) await click('.egg');
  await click('#enterChapter');
  const act = async () => {
    await click('#operate');
    await wait(310);
  };
  const item = async () => {
    await click('[title=下一项]');
    await wait(200);
  };
  for (let i = 0; i < data.chapters.length; i++) {
    const c = data.chapters[i];
    await ready('.paper');
    await wait(460);
    assert.equal(await p.locator('.reading h2').innerText(), c.title);
    if (i === 0) {
      await p.mouse.click(450, 470);
      await wait(800);
      if (await p.locator('#operate').count()) await act();
    } else await act();
    if (i === 1) {
      await item();
      await item();
      await shot('ferris');
      await click('.machineControl .pill');
      await act();
      await shot('gauge');
    }
    if (i === 2) {
      await item();
      await act();
      await shot('merry');
    }
    if (i === 3) {
      await wait(910);
      await item();
      await act();
      await wait(960);
      await shot('claw');
    }
    if (i === 4) {
      await item();
      await shot('gallery');
    }
    if (i === 5) {
      await wait(860);
      await item();
      await shot('radio');
    }
    if (i === 6) {
      await act();
      await item();
      await act();
      await act();
      await shot('oracle');
    }
    if (i === 7) {
      await wait(800);
      await shot('box');
    }
    if (i === 8) {
      await act();
      await shot('letter');
    }
    if (i === 9) {
      await shot('ticket');
      await ready('#png');
      for (const id of ['png', 'html']) {
        const dl = p.waitForEvent('download', { timeout: 20000 });
        await click('#' + id);
        const file = await dl;
        await file.saveAs('../export.' + id);
        console.log('export', id, fs.statSync('../export.' + id).size);
      }
    }
    await ready('.leaf');
    const text = await p.locator('.leaf').textContent();
    if (c.narrative) assert(text.includes(c.narrative), 'missing narrative ' + i);
    if (c.vow) assert(text.includes(c.vow), 'missing vow');
    console.log('chapter', i + 1, 'collection', (await progress()).collectedSouvenirs.length);
    if(await p.locator('.unfolded').count())await click('.fold');
    await click('#next');
  }
  await ready('#enterChapter');
  const state = await progress();
  assert.equal(state.collectedSouvenirs.length, 10);
  assert.equal(state.ticketPrinted, true);
  await p.reload();
  await click('#power');
  await ready('#enterChapter');
  assert.deepEqual(await progress(), state);
  console.log('TOUR PASSED');
};
