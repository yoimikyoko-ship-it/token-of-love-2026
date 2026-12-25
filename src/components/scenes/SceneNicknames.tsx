import { useState } from 'react';
import type { MemoirChapter } from '../../types/memoir';
import { playPopSound, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneNicknames({ chapter, soundEnabled, onComplete }: Props) {
  const terms = chapter.terms || [];
  const [wheelStep, setWheelStep] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [collected, setCollected] = useState<number[]>([0]);

  const activeIdx = terms.length > 0 ? wheelStep % terms.length : 0;
  const activeTerm = terms[activeIdx];

  const spinCarousel = (delta = 1) => {
    if (terms.length === 0) return;
    setFlipped(false);
    const next = (wheelStep + delta + terms.length) % terms.length;
    setWheelStep(next);
    playSoftTick(soundEnabled);
    if (!collected.includes(next)) {
      const updated = [...collected, next];
      setCollected(updated);
      if (updated.length >= Math.min(terms.length, 2)) onComplete();
    }
  };

  const handleFlip = () => {
    setFlipped((v) => !v);
    playPopSound(soundEnabled);
    onComplete();
  };

  return (
    <div className="tol-scene-body">
      {/* 60% Interactive Carousel Wheel + 3D Flippable Collector Card */}
      <div className="tol-scene-apparatus" style={{ gap: 22 }}>
        {/* Architectural Overhead Carousel Ring */}
        <svg viewBox="0 0 360 110" style={{ width: 'min(360px, 86vw)', height: 'auto' }}>
          <path d="M24 84 L180 18 L336 84 Z" fill="var(--surface-panel)" stroke="var(--accent-line)" strokeWidth="1.2" />
          <path d="M24 84 Q55 100 86 84 Q118 100 149 84 Q180 100 211 84 Q242 100 274 84 Q305 100 336 84" fill="none" stroke="var(--accent-line)" strokeWidth="1.2" />
          <text x="180" y="66" textAnchor="middle" fill="var(--accent-text)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="3">
            CAROUSEL INDEX · 0{activeIdx + 1} / 0{Math.max(terms.length, 1)}
          </text>
        </svg>

        {/* 3D Flippable Collectible Card */}
        {activeTerm && (
          <div className="tol-flip-scene" onClick={handleFlip} role="button" tabIndex={0}>
            <div className={`tol-flip-card ${flipped ? 'is-flipped' : ''}`}>
              <div className="tol-flip-face">
                <div className="tol-micro-label">{activeTerm.whoUses || 'COLLECTIBLE TERM'}</div>
                <div
                  style={{
                    fontFamily: 'var(--font-heading-cn)',
                    fontSize: 'clamp(2.2rem, 4.4vw, 3.2rem)',
                    color: 'var(--ink-primary)',
                    textAlign: 'center',
                  }}
                >
                  {activeTerm.term}
                </div>
                <div className="tol-micro-label" style={{ textAlign: 'right', opacity: 0.7 }}>
                  CLICK TO FLIP CARD ↻
                </div>
              </div>

              <div className="tol-flip-face tol-flip-back">
                <div className="tol-micro-label">ARCHIVE ANNOTATION · 「{activeTerm.term}」</div>
                <div className="tol-editorial-prose" style={{ fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
                  {activeTerm.meaning}
                </div>
                <div className="tol-micro-label" style={{ textAlign: 'right', opacity: 0.7 }}>
                  CLICK TO TURN BACK
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className="tol-hud-btn" onClick={() => spinCarousel(-1)}>
            向左旋转
          </button>
          <button
            type="button"
            className="tol-action-btn"
            style={{ padding: '9px 20px', fontSize: '0.84rem' }}
            onClick={() => spinCarousel(1)}
          >
            转动旋转木马 · 抽取下一称呼
          </button>
          <button type="button" className="tol-hud-btn" onClick={handleFlip}>
            {flipped ? '翻回正面' : '翻转看释义'}
          </button>
        </div>
      </div>

      {/* 40% Editorial Dossier */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '03'} · {chapter.englishLabel || 'OUR LEXICON'}
          </div>
          <h2
            style={{
              margin: '0 0 18px',
              fontFamily: 'var(--font-heading-cn)',
              fontSize: 'clamp(1.5rem, 2.8vw, 2.3rem)',
              fontWeight: 400,
            }}
          >
            {chapter.title}
          </h2>

          {chapter.narrative && <div className="tol-editorial-prose" style={{ marginBottom: 22 }}>{chapter.narrative}</div>}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {terms.map((t, i) => (
              <button
                key={i}
                type="button"
                className={`tol-theme-tab ${i === activeIdx ? 'is-active' : ''}`}
                style={{ border: '1px solid var(--hairline-strong)' }}
                onClick={() => {
                  setWheelStep(i);
                  setFlipped(false);
                  playSoftTick(soundEnabled);
                }}
              >
                {t.term}
              </button>
            ))}
          </div>
        </div>

        <div className="tol-micro-label" style={{ opacity: 0.6, marginTop: 18 }}>
          COLLECTED: {collected.length} / {terms.length}
        </div>
      </div>
    </div>
  );
}
