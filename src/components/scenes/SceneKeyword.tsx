import { useState } from 'react';
import { Scissors } from 'lucide-react';
import type { MemoirChapter } from '../../types/memoir';
import { playGachaCelebrate, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneKeyword({ chapter, soundEnabled, onComplete }: Props) {
  const [ripped, setRipped] = useState(false);
  const [opened, setOpened] = useState(false);
  const items = chapter.keywordItems || [];
  const mainWord = chapter.keyword || items[0]?.word || chapter.title;
  const [selectedWord, setSelectedWord] = useState(mainWord);

  const tearOpen = () => {
    if (ripped) return;
    setRipped(true);
    playSoftTick(soundEnabled);
    setTimeout(() => {
      setOpened(true);
      playGachaCelebrate(soundEnabled);
      onComplete();
    }, 360);
  };

  const activeDesc = items.find((k) => k.word === selectedWord)?.description;

  return (
    <div className="tol-scene-body">
      {/* 60% Physical Tear-Strip Blind Box */}
      <div className="tol-scene-apparatus">
        {!opened ? (
          <div className="tol-blindbox">
            <button
              type="button"
              className={`tol-tear-strip ${ripped ? 'is-ripped' : ''}`}
              onClick={tearOpen}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Scissors size={13} /> TEAR HERE · 点击沿虚线撕开封条
              </span>
              <span>⟶</span>
            </button>
            <div style={{ padding: '42px 24px', textAlign: 'center' }}>
              <div className="tol-micro-label" style={{ marginBottom: 12 }}>
                SEALED BLIND BOX · SERIES 2026
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-heading-cn)',
                  fontSize: '1.35rem',
                  color: 'var(--ink-primary)',
                  marginBottom: 10,
                }}
              >
                {chapter.title}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                内含由你的 AI 亲选的年度关键词实体收藏卡
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', maxWidth: 460 }}>
            <div className="tol-micro-label" style={{ marginBottom: 10 }}>
              UNBOXED KEYWORD · 2026
            </div>
            <div
              style={{
                fontFamily: 'var(--font-heading-cn)',
                fontSize: 'clamp(4.2rem, 11vw, 8.6rem)',
                lineHeight: 1.05,
                letterSpacing: '0.12em',
                color: 'var(--ink-primary)',
                marginBottom: 12,
              }}
            >
              {selectedWord}
            </div>
            {chapter.keywordPhonetic && selectedWord === mainWord && (
              <div className="tol-micro-label" style={{ marginBottom: 20 }}>
                {chapter.keywordPhonetic}
              </div>
            )}

            {items.length > 0 && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 18 }}>
                {items.map((kw, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`tol-theme-tab ${kw.word === selectedWord ? 'is-active' : ''}`}
                    style={{ border: '1px solid var(--hairline-strong)', padding: '6px 12px' }}
                    onClick={() => {
                      setSelectedWord(kw.word);
                      playSoftTick(soundEnabled);
                    }}
                  >
                    {kw.word}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 40% Editorial Explanation */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '08'} · {chapter.englishLabel || 'WORD OF THE YEAR'}
          </div>
          <h2
            style={{
              margin: '0 0 18px',
              fontFamily: 'var(--font-heading-cn)',
              fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)',
              fontWeight: 400,
            }}
          >
            {chapter.title}
          </h2>

          {!opened ? (
            <p className="tol-editorial-prose" style={{ opacity: 0.72 }}>
              点击左侧盲盒顶部的虚线封条，亲手撕开包装揭晓年度关键词。
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 18 }}>
              {activeDesc && (
                <div style={{ padding: '14px 16px', borderLeft: '2px solid var(--accent-line)', background: 'var(--quote-bg)' }}>
                  <div className="tol-micro-label" style={{ marginBottom: 6 }}>
                    TOKEN NOTE · 「{selectedWord}」
                  </div>
                  <div className="tol-editorial-prose" style={{ color: 'var(--ink-primary)' }}>
                    {activeDesc}
                  </div>
                </div>
              )}
              {chapter.narrative && <div className="tol-editorial-prose">{chapter.narrative}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
