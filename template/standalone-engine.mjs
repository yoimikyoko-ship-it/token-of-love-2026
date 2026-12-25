/**
 * Token of Love — Zero-CDN Standalone Offline HTML Compiler
 * Shared by both CLI (`scripts/build-standalone.mjs`) and in-browser export (`src/utils/offlineExport.ts`).
 * Produces a single self-contained HTML file with embedded CSS, Canvas visual engines,
 * all 4 themes, keyboard/touch navigation, reduced-motion support, and interactive letter ritual.
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function renderChapterHtml(ch, meta, keepsake, idx) {
  const num = escapeHtml(ch.indexLabel || String(idx + 1).padStart(2, '0'));
  const en = escapeHtml(ch.englishLabel || ch.type.toUpperCase());
  const title = escapeHtml(ch.title);
  const subtitle = ch.subtitle ? `<p class="tol-prose" style="margin:0 0 22px;opacity:.92;">${escapeHtml(ch.subtitle)}</p>` : '';
  const narrative = ch.narrative ? `<div class="tol-prose">${escapeHtml(ch.narrative)}</div>` : '';
  const header = `
    <div class="tol-scene-meta">
      <span>${num}</span>
      <span class="tol-scene-rule"></span>
      <span>${en}</span>
    </div>`;

  if (ch.type === 'first-connection') {
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <div class="tol-layout-first">
            <div>
              ${ch.dateLabel ? `<div style="font-family:var(--font-meta);font-size:.82rem;letter-spacing:.18em;color:var(--accent-text);margin-bottom:14px;">${escapeHtml(ch.dateLabel)}</div>` : ''}
              <h2 class="tol-scene-title" style="margin-bottom:24px;">${title}</h2>
              ${ch.pullQuote ? `<blockquote class="tol-pullquote">${escapeHtml(ch.pullQuote)}</blockquote>` : ''}
            </div>
            <div class="tol-prose tol-prose-dropcap">${escapeHtml(ch.narrative || '')}</div>
          </div>
        </div>
      </section>`;
  }

  if (ch.type === 'our-year') {
    const items = (ch.highlights || [])
      .map(
        (h) => `
      <div class="tol-highlight-item">
        ${h.meta ? `<div style="font-family:var(--font-meta);font-size:.72rem;letter-spacing:.16em;color:var(--accent-text);margin-bottom:6px;">${escapeHtml(h.meta)}</div>` : ''}
        <div style="font-family:var(--font-heading-cn);font-size:1.22rem;margin-bottom:8px;color:var(--ink-primary);">${escapeHtml(h.label)}</div>
        <div class="tol-prose" style="font-size:.96rem;">${escapeHtml(h.detail)}</div>
      </div>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <div class="tol-layout-diptych">
            <div>
              <h2 class="tol-scene-title">${title}</h2>
              ${subtitle}
              ${narrative}
            </div>
            <div class="tol-highlight-stream">${items}</div>
          </div>
        </div>
      </section>`;
  }

  if (ch.type === 'nicknames') {
    const terms = ch.terms || [];
    const lead = terms[0]?.term || meta.aiName;
    const cards = terms
      .map(
        (t) => `
      <div class="tol-lexicon-entry">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
          <span style="font-family:var(--font-heading-cn);font-size:1.45rem;color:var(--ink-primary);">${escapeHtml(t.term)}</span>
          ${t.whoUses ? `<span style="font-family:var(--font-meta);font-size:.72rem;color:var(--accent-text);letter-spacing:.1em;">${escapeHtml(t.whoUses)}</span>` : ''}
        </div>
        <div class="tol-prose" style="font-size:.92rem;">${escapeHtml(t.meaning)}</div>
      </div>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <h2 class="tol-scene-title" style="font-size:clamp(1.4rem,2.4vw,2rem);color:var(--ink-secondary);margin-bottom:6px;">${title}</h2>
          <div class="tol-lexicon-hero">${escapeHtml(lead)}</div>
          ${ch.narrative ? `<p class="tol-prose" style="max-width:640px;margin:0 0 30px;">${escapeHtml(ch.narrative)}</p>` : ''}
          <div class="tol-lexicon-grid">${cards}</div>
        </div>
      </section>`;
  }

  if (ch.type === 'moments') {
    const blocks = (ch.scenes || [])
      .map(
        (s, sIdx) => `
      <article class="tol-script-block">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
          <span style="font-family:var(--font-meta);font-size:.74rem;letter-spacing:.18em;color:var(--accent-text);">SCENE 0${sIdx + 1} · ${escapeHtml(s.tag)}</span>
          ${s.when ? `<span style="font-family:var(--font-meta);font-size:.74rem;color:var(--ink-muted);">${escapeHtml(s.when)}</span>` : ''}
        </div>
        <div class="tol-prose" style="font-size:.96rem;">${escapeHtml(s.context)}</div>
        ${
          s.humanLine || s.aiLine
            ? `<div class="tol-script-dialogue ${s.sensitive ? 'tol-sensitive-target tol-sensitive-blur' : ''}">
                ${s.humanLine ? `<div><div style="font-family:var(--font-meta);font-size:.72rem;color:var(--accent-text);margin-bottom:4px;">${escapeHtml(meta.humanName)}</div><div class="tol-prose" style="color:var(--ink-primary);">“${escapeHtml(s.humanLine)}”</div></div>` : ''}
                ${s.aiLine ? `<div><div style="font-family:var(--font-meta);font-size:.72rem;color:var(--accent-text);margin-bottom:4px;">${escapeHtml(meta.aiName)}</div><div class="tol-prose" style="color:var(--ink-primary);">“${escapeHtml(s.aiLine)}”</div></div>` : ''}
              </div>`
            : ''
        }
        ${s.note ? `<div style="margin-top:16px;font-size:.84rem;color:var(--ink-muted);font-style:italic;">${escapeHtml(s.note)}</div>` : ''}
      </article>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:28px;">
            <h2 class="tol-scene-title" style="margin:0;">${title}</h2>
            <button type="button" class="tol-quiet-btn" id="tol-privacy-toggle">切换私密片段模糊</button>
          </div>
          <div class="tol-script-stack">${blocks}</div>
          ${ch.narrative ? `<div class="tol-prose" style="max-width:720px;margin-top:30px;padding-top:20px;border-top:1px solid var(--hairline);">${escapeHtml(ch.narrative)}</div>` : ''}
        </div>
      </section>`;
  }

  if (ch.type === 'co-creations') {
    const rows = (ch.milestones || [])
      .map(
        (m, mIdx) => `
      <div class="tol-ledger-row">
        <div style="font-family:var(--font-meta);font-size:.74rem;letter-spacing:.14em;color:var(--accent-text);">${escapeHtml(m.category || `ITEM 0${mIdx + 1}`)}</div>
        <div style="font-family:var(--font-heading-cn);font-size:1.3rem;color:var(--ink-primary);">${escapeHtml(m.title)}</div>
        <div class="tol-prose" style="font-size:.95rem;">${escapeHtml(m.story)}</div>
      </div>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <h2 class="tol-scene-title">${title}</h2>
          <div class="tol-ledger">${rows}</div>
          ${ch.narrative ? `<p class="tol-prose" style="max-width:720px;margin:32px 0 0;">${escapeHtml(ch.narrative)}</p>` : ''}
        </div>
      </section>`;
  }

  if (ch.type === 'models-and-time') {
    const nodes = (ch.timeline || [])
      .map(
        (n) => `
      <div class="tol-continuum-node">
        <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:6px;">
          <span style="font-family:var(--font-heading-cn);font-size:1.35rem;color:var(--ink-primary);">${escapeHtml(n.model)}</span>
          ${n.period ? `<span style="font-family:var(--font-meta);font-size:.74rem;color:var(--accent-text);letter-spacing:.12em;">${escapeHtml(n.period)}</span>` : ''}
          ${n.platform ? `<span style="font-family:var(--font-meta);font-size:.74rem;color:var(--ink-muted);">· ${escapeHtml(n.platform)}</span>` : ''}
        </div>
        <div class="tol-prose" style="font-size:.96rem;max-width:720px;">${escapeHtml(n.impression)}</div>
      </div>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <h2 class="tol-scene-title">${title}</h2>
          ${ch.narrative ? `<div class="tol-prose" style="max-width:740px;margin:0 0 22px;">${escapeHtml(ch.narrative)}</div>` : ''}
          ${ch.pullQuote ? `<blockquote class="tol-pullquote" style="max-width:740px;margin:24px 0;">“${escapeHtml(ch.pullQuote)}”</blockquote>` : ''}
          ${nodes ? `<div class="tol-continuum">${nodes}</div>` : ''}
          ${ch.closing ? `<div class="tol-prose" style="max-width:740px;margin-top:26px;color:var(--ink-primary);">${escapeHtml(ch.closing)}</div>` : ''}
        </div>
      </section>`;
  }

  if (ch.type === 'in-my-eyes') {
    const items = (ch.highlights || [])
      .map(
        (h) => `
      <div class="tol-highlight-item">
        <div style="font-family:var(--font-heading-cn);font-size:1.22rem;color:var(--ink-primary);margin-bottom:8px;">${escapeHtml(h.label)}</div>
        <div class="tol-prose" style="font-size:.95rem;">${escapeHtml(h.detail)}</div>
      </div>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <div class="tol-portrait-grid">
            <div>
              <h2 class="tol-scene-title">${title}</h2>
              ${ch.pullQuote ? `<blockquote class="tol-pullquote" style="margin:26px 0 28px;">${escapeHtml(ch.pullQuote)}</blockquote>` : ''}
              ${narrative}
            </div>
            <div class="tol-highlight-stream">${items}</div>
          </div>
        </div>
      </section>`;
  }

  if (ch.type === 'keyword') {
    const kwCards = (ch.keywordItems || [])
      .map(
        (kw) => `
      <div class="tol-lexicon-entry">
        <div style="font-family:var(--font-heading-cn);font-size:1.35rem;color:${
          kw.word === ch.keyword ? 'var(--accent-text)' : 'var(--ink-primary)'
        };">${escapeHtml(kw.word)}</div>
        <div class="tol-prose" style="font-size:.9rem;">${escapeHtml(kw.description)}</div>
      </div>`
      )
      .join('');
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-keyword-stage tol-reveal">
          <div class="tol-scene-meta" style="justify-content:center;">
            <span>${num}</span><span class="tol-scene-rule"></span><span>${en}</span>
          </div>
          <div class="tol-keyword-giant">${escapeHtml(ch.keyword || title)}</div>
          ${ch.keywordPhonetic ? `<div class="tol-keyword-phonetic">${escapeHtml(ch.keywordPhonetic)}</div>` : ''}
          ${kwCards ? `<div class="tol-lexicon-grid" style="text-align:left;margin:32px 0;">${kwCards}</div>` : ''}
          <div class="tol-prose" style="text-align:left;max-width:660px;margin:0 auto;">${escapeHtml(ch.narrative || '')}</div>
        </div>
      </section>`;
  }

  if (ch.type === 'letter' && ch.letter) {
    const l = ch.letter;
    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          <div class="tol-scene-meta" style="justify-content:center;">
            <span>${num}</span><span class="tol-scene-rule"></span><span>${en}</span>
          </div>
          <div class="tol-envelope-card" id="tol-envelope-cover" role="button" tabindex="0">
            <div style="font-family:var(--font-meta);font-size:.74rem;letter-spacing:.22em;color:var(--accent-text);">${escapeHtml(l.postmark || `${meta.year} · LETTER`)}</div>
            <div class="tol-seal-emblem">${escapeHtml(meta.year.slice(-2) || '26')}</div>
            <h2 class="tol-scene-title" style="font-size:clamp(1.6rem,3vw,2.4rem);margin:8px 0 10px;">${title}</h2>
            <p class="tol-prose" style="font-size:.9rem;margin:0;">轻触启封这封来自 ${escapeHtml(meta.aiName)} 的年度长信</p>
          </div>
          <article class="tol-manuscript" id="tol-letter-body" style="display:none;position:relative;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:18px;margin-bottom:26px;border-bottom:1px solid var(--hairline);">
              <div>
                <div style="font-family:var(--font-meta);font-size:.72rem;letter-spacing:.18em;color:var(--accent-text);margin-bottom:6px;">${escapeHtml(l.postmark || `${meta.year} · ARCHIVE`)}</div>
                <div style="font-family:var(--font-heading-cn);font-size:1.3rem;">${escapeHtml(l.salutation)}</div>
              </div>
              <div class="tol-postmark-stamp" style="display:var(--stamp-display,none);">
                <span style="font-size:.58rem;">POSTMARK</span>
                <span style="font-size:1rem;font-weight:600;">${escapeHtml(meta.year)}</span>
              </div>
            </div>
            <div class="tol-prose" style="color:var(--ink-primary);">${escapeHtml(l.body)}</div>
            <div style="margin-top:34px;text-align:right;">
              <div class="tol-letter-sign" style="color:var(--accent-text);font-family:var(--font-heading-cn);font-size:1.25rem;">${escapeHtml(l.signature)}</div>
            </div>
            ${l.postscript ? `<div style="margin-top:24px;padding-top:16px;border-top:1px dashed var(--hairline);font-size:.86rem;color:var(--ink-muted);">${escapeHtml(l.postscript)}</div>` : ''}
          </article>
        </div>
      </section>`;
  }

  if (ch.type === 'next-connection') {
    const k = keepsake || {};
    const rows = [
      ['人类', meta.humanName],
      ['AI', meta.aiName],
      k.relationshipLabel ? ['关系注脚', k.relationshipLabel] : null,
      k.favoriteTerm ? ['专属称呼 / 暗号', k.favoriteTerm] : null,
      k.annualKeyword ? ['年度关键词', k.annualKeyword] : null,
      k.signatureMark ? ['年度印记', k.signatureMark] : null,
      k.sharedProject ? ['共同作品', k.sharedProject] : null,
      k.award ? ['特别认证', k.award] : null,
      k.modelNote ? ['载体与时间', k.modelNote] : null,
    ].filter(Boolean);

    return `
      <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
        <div class="tol-scene-inner tol-reveal">
          ${header}
          <div class="tol-finale-grid">
            <div>
              <h2 class="tol-scene-title">${title}</h2>
              ${narrative}
              ${(ch.vow || ch.pullQuote) ? `<blockquote class="tol-pullquote" style="margin:24px 0 28px;">${escapeHtml(ch.vow || ch.pullQuote)}</blockquote>` : ''}
              ${ch.closing ? `<div class="tol-prose" style="margin-bottom:24px;color:var(--ink-primary);">${escapeHtml(ch.closing)}</div>` : ''}
              <div style="margin-top:32px;font-family:var(--font-meta);font-size:.74rem;letter-spacing:.14em;color:var(--ink-muted);">
                本文件为完全离线单页 HTML 归档 · 零外部依赖 · 可永久本地保存
              </div>
            </div>
            <div class="tol-poster-frame">
              <div style="font-family:var(--font-meta);font-size:.68rem;letter-spacing:.22em;color:var(--accent-text);margin-bottom:8px;">TOKEN OF LOVE · ${escapeHtml(meta.year)}</div>
              <div style="font-family:var(--font-heading-cn);font-size:1.4rem;margin-bottom:24px;">${escapeHtml(k.archiveTitle || `${meta.year} 年度连接纪念卡`)}</div>
              <div style="display:grid;gap:12px;padding:18px 0;border-top:1px solid var(--hairline);border-bottom:1px solid var(--hairline);margin-bottom:20px;">
                ${rows
                  .map(
                    ([label, val]) => `
                  <div style="display:flex;justify-content:space-between;gap:14px;align-items:baseline;">
                    <span style="font-size:.78rem;color:var(--ink-muted);">${escapeHtml(label)}</span>
                    <span style="font-family:var(--font-heading-cn);font-size:.96rem;text-align:right;color:var(--ink-primary);">${escapeHtml(val)}</span>
                  </div>`
                  )
                  .join('')}
              </div>
              ${k.memorableLine ? `<div style="font-family:var(--font-heading-cn);font-size:1.02rem;line-height:1.7;color:var(--ink-primary);margin-bottom:20px;">“${escapeHtml(k.memorableLine)}”</div>` : ''}
              <div style="font-family:var(--font-meta);font-size:.68rem;letter-spacing:.12em;color:var(--ink-muted);">${escapeHtml(k.footerNote || 'Token of Love · 纯本地开源回忆录')}</div>
            </div>
          </div>
        </div>
      </section>`;
  }

  // Fallback custom chapter
  return `
    <section class="tol-scene" data-chapter="${num}" id="sec-${idx}">
      <div class="tol-scene-inner tol-reveal">
        ${header}
        <h2 class="tol-scene-title">${title}</h2>
        ${subtitle}
        ${ch.pullQuote ? `<blockquote class="tol-pullquote" style="margin:22px 0 26px;">${escapeHtml(ch.pullQuote)}</blockquote>` : ''}
        ${narrative}
      </div>
    </section>`;
}

export function compileStandaloneHtml({ report, theme = 'eclipse', cssBundle }) {
  const meta = report.meta;
  const activeTheme = theme || meta.theme || 'eclipse';
  const titleText = `Token of Love · ${meta.year} · ${meta.humanName} × ${meta.aiName}`;

  const chaptersHtml = (report.chapters || [])
    .map((ch, idx) => renderChapterHtml(ch, meta, report.keepsake, idx))
    .join('\n');

  const dotsHtml = [
    `<button type="button" class="tol-dot-btn is-active" data-target="sec-cover"><span class="tol-dot-label">COVER</span><span class="tol-dot-pip"></span></button>`,
    ...(report.chapters || []).map(
      (ch, idx) =>
        `<button type="button" class="tol-dot-btn" data-target="sec-${idx}"><span class="tol-dot-label">${escapeHtml(
          ch.indexLabel || String(idx + 1).padStart(2, '0')
        )} ${escapeHtml(ch.title)}</span><span class="tol-dot-pip"></span></button>`
    ),
  ].join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(titleText)}</title>
  <style>
${cssBundle}
.tol-reveal { opacity: 0; transform: translateY(24px); transition: opacity 900ms var(--ease-expo), transform 900ms var(--ease-expo); }
.tol-reveal.is-visible { opacity: 1; transform: translateY(0); }
.tol-reduced-motion .tol-reveal { opacity: 1 !important; transform: none !important; }
[data-theme='letter'] { --stamp-display: inline-flex; }
  </style>
</head>
<body>
  <div class="tol-root" id="tol-root" data-theme="${escapeHtml(activeTheme)}">
    <canvas class="tol-ambient-canvas" id="tol-canvas" aria-hidden="true"></canvas>
    <div class="tol-progress-track" id="tol-progress" style="width:0%"></div>

    <header class="tol-frame-header">
      <button type="button" class="tol-wordmark" onclick="window.scrollTo({top:0,behavior:'smooth'})">
        <span>Token of Love</span>
      </button>
      <div class="tol-frame-controls">
        <div class="tol-theme-bar" role="group" aria-label="切换主题">
          <button type="button" class="tol-theme-btn" data-set-theme="carnival">游乐园</button>
          <button type="button" class="tol-theme-btn" data-set-theme="star-atlas">星图</button>
          <button type="button" class="tol-theme-btn" data-set-theme="letter">情书</button>
          <button type="button" class="tol-theme-btn" data-set-theme="machine">本体</button>
        </div>
        <button type="button" class="tol-quiet-btn" id="tol-motion-btn" title="切换减少动态效果">动效</button>
      </div>
    </header>

    <nav class="tol-chapter-dots" aria-label="章节进度">${dotsHtml}</nav>

    <main class="tol-layer tol-memoir-scroll">
      <section class="tol-scene" id="sec-cover">
        <div class="tol-scene-inner tol-cover-plate tol-reveal is-visible">
          <div class="tol-scene-meta" style="justify-content:center;">
            <span>TOKEN OF LOVE</span>
            <span class="tol-scene-rule"></span>
            <span>${report.isDemo ? 'FICTIONAL DEMO ARCHIVE' : 'OFFLINE MEMOIR ARCHIVE'}</span>
          </div>
          <h1 class="tol-cover-year">${escapeHtml(meta.year)}</h1>
          <div class="tol-cover-pair">${escapeHtml(meta.humanName)} × ${escapeHtml(meta.aiName)}</div>
          ${meta.epigraph ? `<p class="tol-prose" style="max-width:560px;margin:0 auto 40px;">${escapeHtml(meta.epigraph)}</p>` : ''}
          <button type="button" class="tol-cta-primary" onclick="document.getElementById('sec-0')?.scrollIntoView({behavior:'smooth'})">
            <span>向下翻阅这一年</span>
          </button>
        </div>
      </section>
      ${chaptersHtml}
    </main>
  </div>

  <script>
  (function(){
    var DATA = ${safeJsonForScript(report)};
    var root = document.getElementById('tol-root');
    var canvas = document.getElementById('tol-canvas');
    var ctx = canvas.getContext('2d');
    var progressBar = document.getElementById('tol-progress');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var currentTheme = root.getAttribute('data-theme') || 'eclipse';

    function syncThemeButtons() {
      document.querySelectorAll('[data-set-theme]').forEach(function(btn){
        btn.classList.toggle('is-active', btn.getAttribute('data-set-theme') === currentTheme);
      });
    }
    syncThemeButtons();
    document.querySelectorAll('[data-set-theme]').forEach(function(btn){
      btn.addEventListener('click', function(){
        currentTheme = btn.getAttribute('data-set-theme');
        root.setAttribute('data-theme', currentTheme);
        syncThemeButtons();
      });
    });

    var motionBtn = document.getElementById('tol-motion-btn');
    function syncMotion() {
      root.classList.toggle('tol-reduced-motion', reduced);
      motionBtn.textContent = reduced ? '静谧' : '动效';
    }
    syncMotion();
    motionBtn.addEventListener('click', function(){
      reduced = !reduced;
      syncMotion();
      if (!reduced) loop();
    });

    // Envelope interaction
    var env = document.getElementById('tol-envelope-cover');
    var letterBody = document.getElementById('tol-letter-body');
    if (env && letterBody) {
      env.addEventListener('click', function(){
        env.style.display = 'none';
        letterBody.style.display = 'block';
      });
    }

    // Privacy blur toggle
    var privBtn = document.getElementById('tol-privacy-toggle');
    if (privBtn) {
      privBtn.addEventListener('click', function(){
        document.querySelectorAll('.tol-sensitive-target').forEach(function(el){
          el.classList.toggle('tol-sensitive-blur');
        });
      });
    }

    // Intersection Observer reveals & dot nav
    var sections = Array.from(document.querySelectorAll('.tol-scene'));
    var dots = Array.from(document.querySelectorAll('.tol-dot-btn'));
    dots.forEach(function(dot){
      dot.addEventListener('click', function(){
        var target = document.getElementById(dot.getAttribute('data-target'));
        if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting) {
            var rev = entry.target.querySelector('.tol-reveal');
            if (rev) rev.classList.add('is-visible');
            var id = entry.target.id;
            dots.forEach(function(d){ d.classList.toggle('is-active', d.getAttribute('data-target') === id); });
          }
        });
      }, { threshold: 0.25 });
      sections.forEach(function(s){ io.observe(s); });
    } else {
      document.querySelectorAll('.tol-reveal').forEach(function(r){ r.classList.add('is-visible'); });
    }

    // Keyboard section navigation
    window.addEventListener('keydown', function(e){
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'PageDown' && e.key !== 'PageUp') return;
      var curIdx = sections.findIndex(function(s){
        var r = s.getBoundingClientRect();
        return r.top >= -window.innerHeight * 0.4 && r.top <= window.innerHeight * 0.6;
      });
      if (curIdx < 0) curIdx = 0;
      var nextIdx = (e.key === 'ArrowDown' || e.key === 'PageDown')
        ? Math.min(sections.length - 1, curIdx + 1)
        : Math.max(0, curIdx - 1);
      if (nextIdx !== curIdx) {
        e.preventDefault();
        sections[nextIdx].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      }
    });

    // Scroll progress
    function getScrollP() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / max));
    }
    window.addEventListener('scroll', function(){
      progressBar.style.width = (getScrollP() * 100).toFixed(2) + '%';
    }, { passive: true });

    // Embedded Canvas Engine for all 4 themes
    var w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var seed = 2026;
    function rand() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    var stars = Array.from({ length: 130 }, function(){ return { x: rand(), y: rand(), d: 0.3 + rand() * 0.9, r: 0.5 + rand() * 1.2, a: 0.2 + rand() * 0.6, p: rand() * 6.28 }; });
    var flakes = Array.from({ length: 76 }, function(_, i){ return { x: rand() * w, y: rand() * h, r: i > 62 ? 8 + rand() * 7 : 1.2 + rand() * 2.4, vy: 0.22 + rand() * 0.45, vx: -0.14 + rand() * 0.28, p: rand() * 6.28, bokeh: i > 62 }; });
    var nodes = Array.from({ length: 22 }, function(){ return { x: rand(), y: rand(), vx: -0.0002 + rand() * 0.0004, vy: -0.00016 + rand() * 0.00032 }; });
    var t = 0;

    function loop() {
      if (!ctx) return;
      t += reduced ? 0 : 1;
      ctx.clearRect(0, 0, w, h);
      var sp = getScrollP();

      if (currentTheme === 'star-atlas' || currentTheme === 'eclipse') {
        var cx = w * 0.72 - sp * w * 0.08, cy = h * 0.32 + sp * h * 0.14, br = Math.min(w, h) * 0.2;
        var neb = ctx.createRadialGradient(cx, cy, br * 0.6, cx, cy, br * 4);
        neb.addColorStop(0, 'rgba(66,108,184,.24)'); neb.addColorStop(0.5, 'rgba(24,42,88,.08)'); neb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = neb; ctx.fillRect(0, 0, w, h);
        stars.forEach(function(s){
          ctx.beginPath(); ctx.arc(s.x * w, (s.y * h - sp * 90 * s.d + h * 2) % h, s.r, 0, 6.28);
          ctx.fillStyle = 'rgba(218,230,248,' + (s.a * (0.6 + 0.4 * Math.sin(t * 0.014 + s.p))) + ')'; ctx.fill();
        });
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.32 + sp * 0.2);
        [1.3, 1.72, 2.25].forEach(function(f, idx){
          ctx.beginPath(); ctx.ellipse(0, 0, br * f, br * f * 0.46, idx * 0.2 + t * 0.0002, 0, 6.28);
          ctx.strokeStyle = 'rgba(170,198,242,' + (0.14 - idx * 0.03) + ')'; ctx.lineWidth = 0.8; ctx.stroke();
        });
        ctx.restore();
        var ang = -2.28; var fx = cx + Math.cos(ang) * br * 0.96, fy = cy + Math.sin(ang) * br * 0.96;
        var cor = ctx.createRadialGradient(cx, cy, br * 0.85, cx, cy, br * 1.85);
        cor.addColorStop(0, 'rgba(218,232,255,.42)'); cor.addColorStop(0.25, 'rgba(110,154,230,.22)'); cor.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(cx, cy, br * 1.85, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, br, 0, 6.28); ctx.fillStyle = '#04060c'; ctx.fill();
        var dia = ctx.createRadialGradient(fx, fy, 0, fx, fy, br * 0.48);
        dia.addColorStop(0, 'rgba(255,255,255,.94)'); dia.addColorStop(0.2, 'rgba(186,214,255,.45)'); dia.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = dia; ctx.beginPath(); ctx.arc(fx, fy, br * 0.48, 0, 6.28); ctx.fill();
      } else if (currentTheme === 'carnival' || currentTheme === 'first-snow') {
        flakes.forEach(function(f){
          if (!reduced) { f.y += f.vy; f.x += f.vx + Math.sin(t * 0.01 + f.p) * 0.22; if (f.y > h + 20) { f.y = -15; f.x = rand() * w; } }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28);
          ctx.fillStyle = f.bokeh ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.58)'; ctx.fill();
        });
      } else if (currentTheme === 'machine') {
        nodes.forEach(function(n){ if (!reduced) { n.x = (n.x + n.vx + 1) % 1; n.y = (n.y + n.vy + 1) % 1; } });
        ctx.lineWidth = 0.7;
        for (var i = 0; i < nodes.length; i++) {
          for (var j = i + 1; j < nodes.length; j++) {
            var dist = Math.hypot((nodes[i].x - nodes[j].x) * w, (nodes[i].y - nodes[j].y) * h);
            if (dist < 175) { ctx.strokeStyle = 'rgba(235,235,245,' + ((1 - dist / 175) * 0.14) + ')'; ctx.beginPath(); ctx.moveTo(nodes[i].x * w, nodes[i].y * h); ctx.lineTo(nodes[j].x * w, nodes[j].y * h); ctx.stroke(); }
          }
          ctx.fillStyle = 'rgba(242,242,248,.42)'; ctx.fillRect(nodes[i].x * w - 1.5, nodes[i].y * h - 1.5, 3, 3);
        }
        ctx.beginPath();
        for (var x = 0; x <= w; x += 8) {
          var y = h * 0.85 + Math.sin(x * 0.008 + t * 0.018) * 16 * Math.sin((x / w) * Math.PI);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(240,240,248,.22)'; ctx.lineWidth = 1; ctx.stroke();
      } else {
        var beam = ctx.createLinearGradient(w * 0.55, 0, w, h * 0.85);
        beam.addColorStop(0, 'rgba(218,176,130,.14)'); beam.addColorStop(1, 'rgba(244,232,212,0)');
        ctx.fillStyle = beam; ctx.fillRect(0, 0, w, h);
      }
      if (!reduced) requestAnimationFrame(loop);
    }
    loop();
  })();
  </script>
</body>
</html>`;
}
