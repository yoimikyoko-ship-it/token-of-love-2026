import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const dist = resolve('dist');
const read = (name) => readFileSync(resolve(dist, name), 'utf8');
const files = readdirSync(resolve(dist, 'assets'));
const body = (ext) =>
  files
    .filter((f) => f.endsWith(ext))
    .map((f) => read('assets/' + f))
    .join('\n');
const js = body('.js').replace(/<\/script/gi, '<\\/script');
if (files.filter((f) => f.endsWith('.js')).length !== 1) throw Error('Expected single JS bundle');
const assets = Object.fromEntries(
  [
    'park_hub.glb',
    'rides.glb',
    'sky.jpg',
    ...readdirSync(resolve(dist, 'postcards'))
      .filter((n) => n.endsWith('.webp'))
      .map((n) => 'postcards/' + n),
  ].map((n) => [
    n,
    'data:' +
      (n.endsWith('.webp') ? 'image/webp' : n.endsWith('.jpg') ? 'image/jpeg' : 'model/gltf-binary') +
      ';base64,' +
      readFileSync(resolve(dist, n)).toString('base64'),
  ]),
);
const html =
  '<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="memoir" content=""><link rel="icon" href="data:,"><title>Token of Love · 2026</title><style id="park-css">' +
  body('.css') +
  '</style></head><body><div id="root"></div><script id="park-assets">window.__parkAssets=' +
  JSON.stringify(assets) +
  ';const envelope=document.querySelector(\'meta[name="memoir"]\').content;if(envelope)window.__sealedMemoir=JSON.parse(decodeURIComponent(envelope));</script><script type="module" id="park-script">' +
  js +
  '</script></body></html>';
writeFileSync(resolve(dist, 'Token-of-Love.html'), html);
console.log('3D offline file', html.length);
