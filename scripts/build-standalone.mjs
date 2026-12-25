#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { validateMemoirObject } from './validate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--input' || a === '-i') args.input = argv[++i];
    else if (a === '--output' || a === '-o') args.output = argv[++i];
    else if (a === '--theme' || a === '-t') args.theme = argv[++i];
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.input) {
  console.error(
    'Usage: node scripts/build-standalone.mjs --input <memoir.json> [--theme eclipse|first-snow|letter|machine] [--output <out.html>]',
  );
  process.exit(1);
}

const inputAbs = path.resolve(args.input);
if (!fs.existsSync(inputAbs)) {
  console.error(`Input file not found: ${inputAbs}`);
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(inputAbs, 'utf8'));
const check = validateMemoirObject(report);
check.warnings.forEach((w) => console.warn(`[WARN] ${w}`));
if (!check.ok) {
  check.errors.forEach((e) => console.error(`[ERROR] ${e}`));
  process.exit(1);
}

const bundle = path.join(ROOT, 'dist', 'Token-of-Love.html');
if (!fs.existsSync(bundle)) {
  for (const args of [
    ['node_modules/typescript/bin/tsc', '-b'],
    ['node_modules/vite/bin/vite.js', 'build'],
    ['scripts/bundle.mjs'],
  ]) {
    execFileSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
  }
}
const aliases = new Map([
  ['eclipse', 'star-atlas'],
  ['first-snow', 'carnival'],
]);
const skin = args.theme || report.meta.theme || 'eclipse';
const theme = aliases.get(skin) || skin;
if (!['star-atlas', 'carnival', 'letter', 'machine'].includes(theme)) throw Error('Unknown theme');
const template = fs.readFileSync(bundle, 'utf8');
const marker = '<meta name="memoir" content="">';
if (!template.includes(marker)) throw Error('Rebuild the 3D template with npm run build.');
const chapters = report.chapters.map((c) =>
  c.type === 'keyword' && Array.isArray(c.items) && !c.keywordItems
    ? { ...c, keywordItems: c.items }
    : c,
);
const data = encodeURIComponent(
  JSON.stringify({ ...report, chapters, meta: { ...report.meta, theme } }),
);
const html = template.replace(marker, () => '<meta name="memoir" content="' + data + '">');
const safeYear = String(report.meta.year || '2026').replace(/[^0-9A-Za-z_-]/g, '_');
const outputAbs = path.resolve(
  args.output || path.join(ROOT, 'output', 'token-of-love-' + safeYear + '-' + skin + '.html'),
);
if ([bundle, inputAbs].some((x) => x.toLowerCase() === outputAbs.toLowerCase()))
  throw Error('Choose a separate output path.');
fs.mkdirSync(path.dirname(outputAbs), { recursive: true });
fs.writeFileSync(outputAbs, html, 'utf8');
console.log('[DONE] Built offline 3D memoir -> ' + outputAbs);
