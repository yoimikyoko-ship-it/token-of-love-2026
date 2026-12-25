#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const VALID_THEMES = new Set(['carnival', 'star-atlas', 'eclipse', 'first-snow', 'letter', 'machine']);
const VALID_TYPES = new Set([
  'first-connection',
  'our-year',
  'nicknames',
  'moments',
  'co-creations',
  'models-and-time',
  'in-my-eyes',
  'keyword',
  'letter',
  'next-connection',
  'custom',
]);

export function validateMemoirObject(data) {
  const errors = [];
  const warnings = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, errors: ['Root must be a JSON object.'], warnings };
  }

  if (!data.meta || typeof data.meta !== 'object') {
    errors.push('Missing required object: meta');
  } else {
    const validYear =
      (typeof data.meta.year === 'string' && data.meta.year.trim().length > 0) ||
      (typeof data.meta.year === 'number' && Number.isFinite(data.meta.year));
    if (!validYear) {
      errors.push('meta.year must be a non-empty string or number');
    }
    if (typeof data.meta.humanName !== 'string' || !data.meta.humanName.trim()) {
      errors.push('meta.humanName must be a non-empty string');
    }
    if (typeof data.meta.aiName !== 'string' || !data.meta.aiName.trim()) {
      errors.push('meta.aiName must be a non-empty string');
    }
    if (data.meta.theme && !VALID_THEMES.has(data.meta.theme)) {
      errors.push(`meta.theme must be one of: ${Array.from(VALID_THEMES).join(', ')}`);
    }
  }

  if (!Array.isArray(data.chapters) || data.chapters.length === 0) {
    errors.push('chapters must be a non-empty array');
  } else {
    data.chapters.forEach((ch, idx) => {
      if (!ch || typeof ch !== 'object') {
        errors.push(`chapters[${idx}] must be an object`);
        return;
      }
      if (typeof ch.id !== 'string' || !ch.id.trim()) {
        errors.push(`chapters[${idx}].id is required`);
      }
      if (typeof ch.title !== 'string' || !ch.title.trim()) {
        errors.push(`chapters[${idx}].title is required`);
      }
      if (!VALID_TYPES.has(ch.type)) {
        errors.push(`chapters[${idx}].type "${ch.type}" is not valid`);
      }
      if (ch.type === 'letter') {
        if (!ch.letter || !ch.letter.salutation || !ch.letter.body || !ch.letter.signature) {
          errors.push(`chapters[${idx}] (type=letter) must contain letter.salutation, letter.body, letter.signature`);
        }
      }
    });
  }

  // Anti-hallucination heuristic warning
  const serialized = JSON.stringify(data);
  if (/\d{4,}\s*(?:条消息|个\s*Token|Tokens|字)/i.test(serialized) && data.isDemo !== true) {
    warnings.push(
      'Detected large precise-looking count in narrative. Per AGENTS.md, verify this is factual rather than fabricated.'
    );
  }

  return { ok: errors.length === 0, errors, warnings };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: node scripts/validate.mjs <path-to-memoir.json>');
    process.exit(1);
  }
  const abs = path.resolve(inputPath);
  if (!fs.existsSync(abs)) {
    console.error(`File not found: ${abs}`);
    process.exit(1);
  }
  let json;
  try {
    json = JSON.parse(fs.readFileSync(abs, 'utf8'));
  } catch (err) {
    console.error(`Invalid JSON: ${err.message}`);
    process.exit(1);
  }
  const res = validateMemoirObject(json);
  res.warnings.forEach((w) => console.warn(`[WARN] ${w}`));
  if (!res.ok) {
    res.errors.forEach((e) => console.error(`[ERROR] ${e}`));
    process.exit(1);
  }
  console.log(
    `[OK] Valid Token of Love memoir: ${json.meta.year} (${json.meta.humanName} x ${json.meta.aiName}, ${json.chapters.length} chapters)`
  );
}
