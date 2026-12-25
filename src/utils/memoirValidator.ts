import type {
  ChapterType,
  MemoirChapter,
  MemoirHighlight,
  MemoirKeepsake,
  MemoirKeywordItem,
  MemoirLetter,
  MemoirMeter,
  MemoirMilestone,
  MemoirReport,
  MemoirScene,
  MemoirTerm,
  MemoirTimelineNode,
  ThemeId,
} from '../types/memoir';

const THEME_ALIASES: Record<string, ThemeId> = {
  carnival: 'carnival',
  pink: 'carnival',
  candy: 'carnival',
  'first-snow': 'carnival',
  snow: 'carnival',
  'star-atlas': 'star-atlas',
  star: 'star-atlas',
  cosmos: 'star-atlas',
  blue: 'star-atlas',
  eclipse: 'star-atlas',
  letter: 'letter',
  machine: 'machine',
};

const TYPE_ALIASES: Record<string, ChapterType> = {
  'first-connection': 'first-connection',
  meeting: 'first-connection',
  first: 'first-connection',
  intro: 'first-connection',
  opening: 'first-connection',
  'our-year': 'our-year',
  year: 'our-year',
  review: 'our-year',
  annual: 'our-year',
  nicknames: 'nicknames',
  lexicon: 'nicknames',
  names: 'nicknames',
  moments: 'moments',
  scenes: 'moments',
  memories: 'moments',
  'co-creations': 'co-creations',
  projects: 'co-creations',
  creations: 'co-creations',
  works: 'co-creations',
  milestones: 'co-creations',
  'models-and-time': 'models-and-time',
  models: 'models-and-time',
  model: 'models-and-time',
  timeline: 'models-and-time',
  'in-my-eyes': 'in-my-eyes',
  observations: 'in-my-eyes',
  observation: 'in-my-eyes',
  'about-you': 'in-my-eyes',
  roast: 'in-my-eyes',
  keyword: 'keyword',
  keywords: 'keyword',
  words: 'keyword',
  letter: 'letter',
  'next-connection': 'next-connection',
  future: 'next-connection',
  ending: 'next-connection',
  closing: 'next-connection',
  custom: 'custom',
};

export interface ValidationResult {
  ok: boolean;
  report?: MemoirReport;
  errors: string[];
  warnings: string[];
}

function asStr(v: unknown): string | undefined {
  if (typeof v === 'string' && v.trim()) return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return undefined;
}

function isMostlyAsciiLabel(s?: string): boolean {
  if (!s) return false;
  return /^[A-Za-z0-9\s·\-_/&.,!?'"():]+$/.test(s) && s.length <= 64;
}

export function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = trimmed.startsWith('{') ? trimmed : fenced ? fenced[1].trim() : trimmed;
  const first = candidate.indexOf('{');
  const last = candidate.lastIndexOf('}');
  if (first !== -1 && last > first) {
    // Tolerate trailing commas only outside quoted prose.
    const json = candidate.slice(first, last + 1);
    return json.replace(/"(?:[^"\\]|\\.)*"|,\s*(?=[}\]])/g, (x) => (x[0] === '"' ? x : ''));
  }
  return candidate;
}

function normalizeMeters(raw: unknown): MemoirMeter[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const parsed = (raw as Record<string, unknown>[])
    .map((m) => {
      const label = asStr(m?.label) || asStr(m?.name) || asStr(m?.title);
      if (!label) return null;
      const pctNum =
        typeof m?.percent === 'number' ? m.percent : typeof m?.score === 'number' ? m.score : 88;
      return {
        label,
        valueLabel: asStr(m?.valueLabel) || asStr(m?.value) || `${Math.min(100, Math.max(10, pctNum))}%`,
        percent: Math.min(100, Math.max(0, pctNum)),
        note: asStr(m?.note) || asStr(m?.description),
      } as MemoirMeter;
    })
    .filter((x): x is MemoirMeter => Boolean(x));
  return parsed.length > 0 ? parsed : undefined;
}

function normalizeChapter(raw: Record<string, unknown>, idx: number): MemoirChapter {
  const rawTypeKey = (asStr(raw.type) || 'custom').toLowerCase();
  const type: ChapterType = TYPE_ALIASES[rawTypeKey] || 'custom';

  const title = asStr(raw.title) || `第 ${idx + 1} 章`;
  const rawSubtitle = asStr(raw.subtitle);
  const englishLabel =
    asStr(raw.englishLabel) || (isMostlyAsciiLabel(rawSubtitle) ? rawSubtitle : undefined);
  const subtitle = rawSubtitle && rawSubtitle !== englishLabel ? rawSubtitle : undefined;

  const narrative = asStr(raw.narrative) || asStr(raw.content) || asStr(raw.text) || asStr(raw.body);
  const pullQuote = asStr(raw.pullQuote) || asStr(raw.quote);
  const quoteNote = asStr(raw.quoteNote);
  const closing = asStr(raw.closing);
  const dateLabel = asStr(raw.dateLabel) || asStr(raw.date);
  const vow = asStr(raw.vow);
  const meters = normalizeMeters(raw.meters || raw.scores);

  const itemsArr = Array.isArray(raw.items) ? (raw.items as Record<string, unknown>[]) : [];

  let terms: MemoirTerm[] | undefined;
  const rawTerms = Array.isArray(raw.terms)
    ? (raw.terms as Record<string, unknown>[])
    : type === 'nicknames'
      ? itemsArr
      : [];
  if (rawTerms.length > 0) {
    terms = rawTerms
      .map((t) => ({
        term: asStr(t?.term) || asStr(t?.name) || asStr(t?.title) || '',
        whoUses: asStr(t?.whoUses) || asStr(t?.speaker),
        meaning: asStr(t?.meaning) || asStr(t?.description) || asStr(t?.detail) || '',
      }))
      .filter((t) => t.term || t.meaning);
  }

  let scenes: MemoirScene[] | undefined;
  const rawScenes = Array.isArray(raw.scenes)
    ? (raw.scenes as Record<string, unknown>[])
    : type === 'moments'
      ? itemsArr
      : [];
  if (rawScenes.length > 0) {
    scenes = rawScenes
      .map((s) => ({
        tag: asStr(s?.tag) || asStr(s?.title) || '年度名场面',
        when: asStr(s?.when) || asStr(s?.date),
        context: asStr(s?.context) || asStr(s?.description) || asStr(s?.detail) || '',
        humanLine: asStr(s?.humanLine) || asStr(s?.quote),
        aiLine: asStr(s?.aiLine),
        note: asStr(s?.note),
        sensitive: Boolean(s?.sensitive),
      }))
      .filter((s) => s.context || s.humanLine || s.aiLine);
  }

  let milestones: MemoirMilestone[] | undefined;
  const rawMilestones = Array.isArray(raw.milestones)
    ? (raw.milestones as Record<string, unknown>[])
    : type === 'co-creations'
      ? itemsArr
      : [];
  if (rawMilestones.length > 0) {
    milestones = rawMilestones
      .map((m) => ({
        category: asStr(m?.category) || asStr(m?.tag),
        title: asStr(m?.title) || asStr(m?.name) || '',
        story: asStr(m?.story) || asStr(m?.description) || asStr(m?.detail) || '',
      }))
      .filter((m) => m.title || m.story);
  }

  let timeline: MemoirTimelineNode[] | undefined;
  const rawTimeline = Array.isArray(raw.timeline)
    ? (raw.timeline as Record<string, unknown>[])
    : type === 'models-and-time'
      ? itemsArr
      : [];
  if (rawTimeline.length > 0) {
    timeline = rawTimeline
      .map((n) => ({
        period: asStr(n?.period) || asStr(n?.date),
        model: asStr(n?.model) || asStr(n?.title) || asStr(n?.name) || '',
        platform: asStr(n?.platform),
        impression: asStr(n?.impression) || asStr(n?.description) || asStr(n?.detail) || '',
      }))
      .filter((n) => n.model || n.impression);
  }

  let highlights: MemoirHighlight[] | undefined;
  const rawHighlights = Array.isArray(raw.highlights)
    ? (raw.highlights as Record<string, unknown>[])
    : type === 'our-year' || type === 'in-my-eyes' || type === 'custom'
      ? itemsArr
      : [];
  if (rawHighlights.length > 0) {
    highlights = rawHighlights
      .map((h) => ({
        label: asStr(h?.label) || asStr(h?.title) || asStr(h?.name) || asStr(h?.word) || '',
        detail: asStr(h?.detail) || asStr(h?.description) || asStr(h?.story) || '',
        meta: asStr(h?.meta) || asStr(h?.date) || asStr(h?.category),
      }))
      .filter((h) => h.label || h.detail);
  }

  let keyword = asStr(raw.keyword);
  const keywordPhonetic = asStr(raw.keywordPhonetic);
  let keywordItems: MemoirKeywordItem[] | undefined;
  const words = Array.isArray(raw.keywordItems)
    ? raw.keywordItems
    : Array.isArray(raw.keywords)
      ? raw.keywords
      : Array.isArray(raw.words)
        ? raw.words
        : Array.isArray(raw.keyword)
          ? raw.keyword
          : itemsArr;
  if (type === 'keyword' && words.length > 0) {
    keywordItems = words
      .map((k) => ({
        word: asStr(k) || asStr(k?.word) || asStr(k?.term) || asStr(k?.title) || asStr(k?.name) || '',
        description: asStr(k?.description) || asStr(k?.meaning) || asStr(k?.detail) || '',
      }))
      .filter((k) => k.word);
    if (!keyword && keywordItems.length > 0) {
      const picked = narrative
        ? keywordItems.find((k) => narrative.includes(k.word)) || keywordItems[0]
        : keywordItems[0];
      keyword = picked.word;
    }
  }

  let letter: MemoirLetter | undefined;
  if (raw.letter && typeof raw.letter === 'object') {
    const l = raw.letter as Record<string, unknown>;
    const sal = asStr(l.salutation) || asStr(l.recipient) || '致你：';
    let body = asStr(l.body) || asStr(l.content) || '';
    // Keep the supplied letter including repeated salutations and spacing.
    letter = {
      salutation: sal,
      body,
      signature: asStr(l.signature) || '',
      postscript: asStr(l.postscript),
      postmark: asStr(l.postmark) || asStr(l.date),
    };
  } else if (type === 'letter' && narrative) {
    const rec = asStr(raw.recipient);
    const sal = rec ? (/[：:]$/.test(rec) ? rec : `${rec}：`) : title;
    let body = narrative;
    if (rec && (body.startsWith(sal) || body.startsWith(`${rec}:`) || body.startsWith(`${rec}：`))) {
      body = body.replace(new RegExp(`^${rec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[：:]?\\s*`), '');
    }
    letter = {
      salutation: sal,
      body,
      signature: asStr(raw.signature) || '',
      postscript: asStr(raw.postscript),
      postmark: asStr(raw.postmark) || asStr(raw.date),
    };
  }

  return {
    id: asStr(raw.id) || `ch-${idx + 1}`,
    type,
    indexLabel: asStr(raw.indexLabel) || String(idx + 1).padStart(2, '0'),
    englishLabel,
    title,
    subtitle,
    narrative: type === 'letter' && !raw.letter ? undefined : narrative,
    dateLabel,
    pullQuote,
    quoteNote,
    closing,
    highlights,
    meters,
    terms,
    scenes,
    milestones,
    timeline,
    keyword,
    keywordPhonetic,
    keywordItems,
    letter,
    vow,
  };
}

function deriveEasterEggs(
  obj: Record<string, unknown>,
  chapters: MemoirChapter[],
  keepsake?: MemoirKeepsake,
): string[] {
  const explicit = obj.easterEggs || obj.balloons || obj.whispers;
  if (Array.isArray(explicit)) {
    const list = explicit
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .map((s) => s);
    if (list.length > 0) return list;
  }

  // Auto-harvest short punchy lines from moments / nicknames / keepsake so ANY JSON has poppable surprises!
  const harvested: string[] = [];
  chapters.forEach((ch) => {
    ch.scenes?.forEach((s) => {
      if (s.sensitive) return;
      if (s.humanLine && s.humanLine.length <= 42) harvested.push(`「${s.humanLine}」`);
      else if (s.tag) harvested.push(`${s.tag} ✨`);
    });
    ch.terms?.forEach((t) => {
      if (t.term) harvested.push(`专属称呼 · ${t.term}`);
    });
    if (ch.pullQuote && ch.pullQuote.length <= 48) harvested.push(ch.pullQuote);
  });
  if (keepsake?.award) harvested.push(`🏆 ${keepsake.award}`);
  if (keepsake?.memorableLine) harvested.push(keepsake.memorableLine);

  return harvested.length > 0
    ? harvested.slice(0, 12)
    : ['戳破一颗彩蛋！', '这一年也谢谢你点亮光标 ✨', '专属回忆正在加载中…'];
}

export function validateAndNormalizeMemoir(rawInput: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!rawInput.trim()) {
    return { ok: false, errors: ['请先粘贴你的 AI 生成的 JSON 内容。'], warnings };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJsonString(rawInput));
  } catch (err) {
    return {
      ok: false,
      errors: ['JSON 格式解析失败，请检查引号、逗号或大括号是否完整。'],
      warnings,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, errors: ['根节点必须是 JSON 对象，包含 meta 与 chapters 字段。'], warnings };
  }

  const obj = parsed as Record<string, unknown>;
  const meta = obj.meta as Record<string, unknown> | undefined;
  const summaryFallback = obj.summary as Record<string, unknown> | undefined;

  if (!meta || typeof meta !== 'object') {
    errors.push('缺少必填字段 meta（需包含 year、humanName、aiName）。');
  }

  const yearStr = asStr(meta?.year) || '2026';
  const humanName = asStr(meta?.humanName) || asStr(summaryFallback?.human);
  const aiName = asStr(meta?.aiName) || asStr(summaryFallback?.ai);

  if (!humanName) errors.push('meta.humanName 必须为非空字符串。');
  if (!aiName) errors.push('meta.aiName 必须为非空字符串。');

  const rawChapters = obj.chapters;
  if (!Array.isArray(rawChapters) || rawChapters.length === 0) {
    errors.push('chapters 必须为非空数组（至少包含 1 个章节）。');
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  const normalizedChapters: MemoirChapter[] = [];
  (rawChapters as unknown[]).forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      errors.push(`chapters[${idx}] 必须是对象。`);
      return;
    }
    normalizedChapters.push(normalizeChapter(item as Record<string, unknown>, idx));
  });

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  if (new Set(normalizedChapters.map((c) => c.id)).size !== normalizedChapters.length)
    return { ok: false, errors: ['章节 id 重复，请使用不同的章节标识。'], warnings };
  const rawTheme = asStr(meta?.theme)?.toLowerCase();
  const normalizedTheme: ThemeId = (rawTheme && THEME_ALIASES[rawTheme]) || 'star-atlas';

  const normalizedMeta: MemoirReport['meta'] = {
    title: asStr(meta?.title),
    subtitle: asStr(meta?.subtitle),
    year: yearStr,
    humanName: humanName!,
    aiName: aiName!,
    theme: normalizedTheme,
    voiceStyle: meta?.voiceStyle as MemoirReport['meta']['voiceStyle'],
    platform: asStr(meta?.platform) || asStr(meta?.aiModel),
    firstMetDate: asStr(meta?.firstMetDate),
    epigraph: asStr(meta?.epigraph) || asStr(meta?.dedication) || asStr(meta?.subtitle),
  };

  const rawKeep =
    (obj.keepsake && typeof obj.keepsake === 'object'
      ? (obj.keepsake as Record<string, unknown>)
      : null) ||
    (obj.summary && typeof obj.summary === 'object' ? (obj.summary as Record<string, unknown>) : null);

  const kwChapter = normalizedChapters.find((c) => c.type === 'keyword');
  const keepsake: MemoirKeepsake | undefined = rawKeep
    ? {
        archiveTitle:
          asStr(rawKeep.archiveTitle) || asStr(rawKeep.title) || `${normalizedMeta.year} 年度连接档案`,
        relationshipLabel: asStr(rawKeep.relationshipLabel) || asStr(rawKeep.relationship),
        relationshipDescription: asStr(rawKeep.relationshipDescription),
        favoriteTerm: asStr(rawKeep.favoriteTerm) || asStr(rawKeep.signaturePhrase),
        annualKeyword: asStr(rawKeep.annualKeyword) || kwChapter?.keyword,
        signatureMark: asStr(rawKeep.signatureMark) || asStr(rawKeep.annualEmoji),
        memorableLine:
          asStr(rawKeep.memorableLine) || asStr(rawKeep.finalMessage) || asStr(rawKeep.signaturePhrase),
        sharedProject: asStr(rawKeep.sharedProject),
        award: asStr(rawKeep.award),
        modelNote: asStr(rawKeep.modelNote) || asStr(rawKeep.signature) || normalizedMeta.platform,
        signature: asStr(rawKeep.signature),
        footerNote: asStr(rawKeep.footerNote) || 'Token of Love · 纯本地开源回忆录',
        qrUrl: asStr(rawKeep.qrUrl),
      }
    : undefined;

  if (!normalizedChapters.some((c) => c.type === 'next-connection')) {
    let endId = 'ch-' + (normalizedChapters.length + 1);
    while (normalizedChapters.some((c) => c.id === endId)) endId += '-end';
    normalizedChapters.push({
      id: endId,
      type: 'next-connection',
      indexLabel: String(normalizedChapters.length + 1).padStart(2, '0'),
      englishLabel: 'NEXT CONNECTION',
      title: '下一次连接',
      vow: keepsake?.memorableLine || normalizedMeta.epigraph,
    });
  }

  const topMeters = normalizeMeters(obj.meters || obj.scores);
  const easterEggs = deriveEasterEggs(obj, normalizedChapters, keepsake);

  return {
    ok: true,
    report: {
      schemaVersion: '2.0',
      isDemo: Boolean(obj.isDemo),
      meta: normalizedMeta,
      easterEggs,
      meters: topMeters,
      chapters: normalizedChapters,
      keepsake,
    },
    errors,
    warnings,
  };
}
