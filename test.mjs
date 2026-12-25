import { chromium } from 'playwright-core';
import fs from 'node:fs';
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: [
    '--disable-background-timer-throttling',
    '--enable-unsafe-swiftshader',
    '--disable-backgrounding-occluded-windows',
  ],
});
const p = await browser.newPage({ viewport: { width: 1360, height: 810 }, acceptDownloads: true });
p.on('pageerror', (e) => console.log('ERROR', e.message.slice(0, 400)));
p.on('console', (m) => {
  if (['warning', 'error'].includes(m.type())) console.log(m.type(), m.text().slice(0, 230));
});
if (process.argv[3]?.startsWith('file:')) {
  await p.context().setOffline(true);
  console.log('OFFLINE');
}
const wait = (ms) => p.waitForTimeout(ms);
const shot = async (name) => {
  await wait(800);
  await p.screenshot({ path: '../' + name + '.jpg', quality: 91, timeout: 28000 });
  console.log('shot', name);
};
const click = async (selector) => p.locator(selector).first().click({ timeout: 15000 });
try {
  await p.goto(process.argv[3] || 'http://127.0.0.1:5266/', {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  });
  await p
    .waitForFunction(
      () =>
        document.querySelector('#power') &&
        !document.querySelector('#power').textContent.includes('正在'),
      {},
      { timeout: 38000 },
    )
    .catch(() => console.log('not ready'));
  console.log(
    'ready',
    await p.evaluate(() => [
      document.body.innerText.slice(0, 80),
      document.querySelector('.theatre canvas')?.getContext('webgl2')?.getParameter(7937),
    ]),
  );
  await wait(1000);
  if (process.argv[2] === 'gate') {
    await shot('gate');
    await p.mouse.click(680, 387);
    await wait(2200);
    console.log(await p.locator('.park').getAttribute('class'));
    await click('#enterChapter');
    await wait(500);
    await click('.nav button');
    console.log(await p.locator('.park').getAttribute('class'));
  } else
    await (await import('./' + process.argv[2] + '.mjs')).default({ browser, p, wait, shot, click, fs });
} finally {
  await browser.close();
}
