import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MemoirChapter, MemoirReport } from '../../types/memoir';
import { playGachaCelebrate, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  report: MemoirReport;
  soundEnabled: boolean;
  onComplete: () => void;
}

// Split long verbatim AI letters into comfortable book-spread pages at paragraph boundaries
function paginateLetter(body: string, maxCharsPerPage = 320): string[] {
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length === 0) return [body];
  const pages: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (current && current.length + para.length + 2 > maxCharsPerPage) {
      pages.push(current);
      current = para;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current) pages.push(current);
  return pages;
}

export function SceneLetter({ chapter, report, soundEnabled, onComplete }: Props) {
  const letter = chapter.letter;
  // 0 = wax sealed, 1 = seal broken / pull sheet out, 2 = paginated reading sanctuary
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [pageIdx, setPageIdx] = useState(0);

  const pages = useMemo(() => paginateLetter(letter?.body || chapter.narrative || ''), [letter, chapter.narrative]);

  const breakSeal = () => {
    setStage(1);
    playSoftTick(soundEnabled);
  };

  const pullSheet = () => {
    setStage(2);
    playGachaCelebrate(soundEnabled);
    onComplete();
  };

  const goPage = (next: number) => {
    const clamped = Math.max(0, Math.min(pages.length - 1, next));
    setPageIdx(clamped);
    playSoftTick(soundEnabled);
  };

  const isLastPage = pageIdx === pages.length - 1;

  return (
    <div className="tol-letter-sanctuary">
      {stage < 2 ? (
        <div
          style={{
            width: 'min(520px, 92vw)',
            padding: 'clamp(28px, 5vw, 48px)',
            border: '1px solid var(--hairline-strong)',
            background: 'var(--manuscript-bg)',
            textAlign: 'center',
            position: 'relative',
          }}
        >
          <svg viewBox="0 0 500 120" style={{ width: '100%', height: 76, marginBottom: 14 }} aria-hidden="true">
            <path
              d={stage === 0 ? 'M10 10 L250 104 L490 10' : 'M10 92 L250 12 L490 92'}
              fill="none"
              stroke="var(--accent-line)"
              strokeWidth="1.4"
            />
          </svg>

          <div className="tol-micro-label" style={{ marginBottom: 10 }}>
            {letter?.postmark || `${report.meta.year} · PRIVATE LETTER`}
          </div>
          <h2
            style={{
              margin: '0 0 18px',
              fontFamily: 'var(--font-heading-cn)',
              fontSize: 'clamp(1.45rem, 3vw, 2.1rem)',
              fontWeight: 400,
            }}
          >
            {chapter.title}
          </h2>

          {stage === 0 ? (
            <button type="button" className="tol-action-btn" onClick={breakSeal}>
              第一步 · 拆开火漆印章
            </button>
          ) : (
            <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
              <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                封口已打开，信纸正露出一角。
              </div>
              <button type="button" className="tol-action-btn" onClick={pullSheet}>
                第二步 · 抽出信纸开始逐页阅读
              </button>
            </div>
          )}
        </div>
      ) : (
        <article className="tol-letter-page">
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBottom: 14,
                marginBottom: 22,
                borderBottom: '1px solid var(--hairline)',
              }}
            >
              <span style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '1.2rem', color: 'var(--ink-primary)' }}>
                {pageIdx === 0 ? letter?.salutation || `${report.meta.humanName}：` : chapter.title}
              </span>
              <span className="tol-micro-label">
                PAGE 0{pageIdx + 1} / 0{pages.length}
              </span>
            </div>

            <div className="tol-editorial-prose" style={{ color: 'var(--ink-primary)', maxWidth: '36em' }}>
              {pages[pageIdx]}
            </div>

            {isLastPage && letter && (
              <div style={{ marginTop: 28 }}>
                <div
                  style={{
                    textAlign: 'right',
                    fontFamily: 'var(--font-hand)',
                    fontSize: '1.55rem',
                    color: 'var(--accent-text)',
                  }}
                >
                  {letter.signature}
                </div>
                {letter.postscript && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 12,
                      borderTop: '1px dashed var(--hairline)',
                      fontSize: '0.84rem',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {letter.postscript}
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 24,
              paddingTop: 14,
              borderTop: '1px solid var(--hairline)',
            }}
          >
            <button
              type="button"
              className="tol-hud-btn"
              disabled={pageIdx === 0}
              onClick={() => goPage(pageIdx - 1)}
            >
              <ChevronLeft size={13} /> 上一页
            </button>
            <span className="tol-micro-label" style={{ opacity: 0.65 }}>
              {letter?.postmark || report.meta.year}
            </span>
            <button
              type="button"
              className="tol-hud-btn"
              disabled={isLastPage}
              onClick={() => goPage(pageIdx + 1)}
            >
              下一页 <ChevronRight size={13} />
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
