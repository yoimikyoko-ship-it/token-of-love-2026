import assert from 'node:assert/strict';
export default async ({ p, shot, wait, click, fs }) => {
  const input = '#tol-json-input';
  const ready = async (sel) => p.locator(sel).first().waitFor({ state: 'visible', timeout: 20000 });
  const report = JSON.parse(fs.readFileSync('examples/demo-machine.json'));
  await p.setViewportSize({ width: 390, height: 844 });
  await shot('phone');
  await click('[title="导入我的 JSON"]');
  await shot('form');
  await p.fill(input, 'bad');
  await p.locator('.tol-modal button').filter({ hasText: '拆开 TA' }).click();
  await p.getByText('JSON 格式解析失败', { exact: false }).waitFor({ timeout: 5000 });
  console.log('bad JSON rejected');
  await p.locator('input[type=file]').setInputFiles('examples/demo-machine.json');
  await p.locator('.tol-modal button').filter({ hasText: '拆开 TA' }).click();
  await ready('#enterChapter');
  await wait(1900);
  assert.equal(await p.locator('.rail button').count(), 5);
  await shot('phoneMap');
  await click('#enterChapter');
  await wait(700);
  await click('#operate');
  await shot('phoneRead');
  assert((await p.locator('.leaf').textContent()).includes(report.chapters[0].narrative));
  await click('.nav button');
  await click('.brand');
  await click('[title="导入我的 JSON"]');
  const sample = {
    schemaVersion: '2.0',
    isDemo: false,
    meta: { year: '2026', humanName: 'QA', aiName: 'Verifier', theme: 'letter' },
    chapters: [
      {
        id: 'x',
        type: 'moments',
        title: 'TEST',
        scenes: [
          { sensitive: true, tag: 'PRIVATE_FLAG', context: 'not visible', humanLine: 'privacy-test' },
        ],
      },
      {
        id: 'y',
        type: 'letter',
        title: 'L',
        letter: {
          salutation: 'QA',
          body: 'hello\n\n' + '过往'.repeat(230) + '\n\nend\n',
          signature: 'QA',
        },
      },
      { id: 'z', type: 'custom', title: 'custom', narrative: 'before\n\n测试　\n\n after' },
    ],
  };
  await p.fill(input, JSON.stringify(sample));
  await p.locator('.tol-modal button').filter({ hasText: '拆开 TA' }).click();
  await ready('#enterChapter');
  await wait(800);
  await click('#enterChapter');
  await click('#operate');
  await wait(1350);
  assert(!(await p.locator('body').innerText()).includes('PRIVATE_FLAG'));
  await click('.leaf .pill');
  assert((await p.locator('body').innerText()).includes('PRIVATE_FLAG'));
  console.log('private masking passed');
  await click('#next');
  await click('#operate');
  await click('#operate');
  let text = '';
  for (let i = 0; i < 3; i++) {
    text += await p.locator('.leaf p').first().textContent();
    if (i < 2) await click('.folio button:last-child');
  }
  assert.equal(text, sample.chapters[1].letter.body);await click('.fold');
  await click('#next');
  await click('#operate');
  assert((await p.locator('.leaf').textContent()).includes(sample.chapters[2].narrative));
  console.log('VERBATIM + MOBILE PASSED');
};
