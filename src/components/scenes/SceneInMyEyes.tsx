import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import type { MemoirChapter } from '../../types/memoir';
import { playPopSound, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneInMyEyes({ chapter, soundEnabled, onComplete }: Props) {
  const items = chapter.highlights || [];
  const [order, setOrder] = useState<number[]>(() => items.map((_, i) => i));
  const [shuffling, setShuffling] = useState(false);
  const [drawnIdx, setDrawnIdx] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState<number[]>([]);

  const handleShuffle = () => {
    if (items.length <= 1) return;
    setShuffling(true);
    setDrawnIdx(null);
    setFlipped(false);
    playSoftTick(soundEnabled);
    setTimeout(() => {
      setOrder((prev) => {
        const copy = [...prev];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      });
      setShuffling(false);
    }, 340);
  };

  const drawCard = (realIdx: number) => {
    setDrawnIdx(realIdx);
    setFlipped(false);
    playSoftTick(soundEnabled);
  };

  const flipDrawn = () => {
    if (drawnIdx === null) return;
    setFlipped(true);
    playPopSound(soundEnabled);
    if (!seen.includes(drawnIdx)) {
      const next = [...seen, drawnIdx];
      setSeen(next);
      if (next.length >= Math.min(items.length, 2)) onComplete();
    } else {
      onComplete();
    }
  };

  const activeItem = drawnIdx !== null ? items[drawnIdx] : null;

  return (
    <div className="tol-scene-body">
      {/* 60% Shuffle -> Draw -> Flip Interactive Deck */}
      <div className="tol-scene-apparatus" style={{ gap: 22 }}>
        {/* Fanned Face-Down Cards */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 112 }}>
          {order.map((realIdx, pos) => {
            const spread = (pos - (order.length - 1) / 2) * 14;
            const isPicked = drawnIdx === realIdx;
            const wasSeen = seen.includes(realIdx);
            return (
              <button
                key={realIdx}
                type="button"
                onClick={() => drawCard(realIdx)}
                style={{
                  width: 68,
                  height: 98,
                  marginLeft: pos === 0 ? 0 : -14,
                  border: `1px solid ${isPicked ? 'var(--accent-line)' : 'var(--hairline-strong)'}`,
                  background: wasSeen ? 'var(--quote-bg)' : 'var(--surface-panel)',
                  color: 'var(--ink-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  transform: shuffling
                    ? `translateY(${pos % 2 === 0 ? -18 : 16}px) rotate(${spread * 1.8}deg)`
                    : isPicked
                    ? 'translateY(-14px)'
                    : `rotate(${spread * 0.55}deg)`,
                  transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease',
                }}
              >
                0{realIdx + 1}
              </button>
            );
          })}
        </div>

        {/* Reading Slot: Flip Card */}
        {activeItem ? (
          <div className="tol-flip-scene" onClick={flipDrawn} role="button" tabIndex={0}>
            <div className={`tol-flip-card ${flipped ? 'is-flipped' : ''}`}>
              <div className="tol-flip-face">
                <div className="tol-micro-label">DRAWN CARD · 0{(drawnIdx ?? 0) + 1}</div>
                <div style={{ textAlign: 'center', fontFamily: 'var(--font-heading-cn)', fontSize: '1.25rem' }}>
                  已抽出一张观察卡
                </div>
                <div className="tol-micro-label" style={{ textAlign: 'center' }}>
                  点击翻开牌面
                </div>
              </div>
              <div className="tol-flip-face tol-flip-back">
                <div className="tol-micro-label">OBSERVATION 0{(drawnIdx ?? 0) + 1}</div>
                <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '1.2rem', color: 'var(--ink-primary)' }}>
                  {activeItem.label}
                </div>
                <div className="tol-editorial-prose" style={{ fontSize: '0.88rem' }}>
                  {activeItem.detail}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              width: 'min(320px, 82vw)',
              height: 180,
              border: '1px dashed var(--hairline-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.86rem',
              color: 'var(--ink-muted)',
              padding: 20,
              textAlign: 'center',
            }}
          >
            先洗牌，或直接点击上方任意一张暗牌抽取
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="tol-hud-btn" onClick={handleShuffle}>
            <Shuffle size={13} /> 洗牌
          </button>
          {activeItem && !flipped && (
            <button
              type="button"
              className="tol-action-btn"
              style={{ padding: '8px 20px', fontSize: '0.84rem' }}
              onClick={flipDrawn}
            >
              翻开这张牌
            </button>
          )}
        </div>
      </div>

      {/* 40% Editorial Dossier */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '07'} · {chapter.englishLabel || 'AS I SEE YOU'}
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
          {chapter.pullQuote && (
            <blockquote
              style={{
                margin: '0 0 20px',
                padding: '14px 16px',
                borderLeft: '2px solid var(--accent-line)',
                background: 'var(--quote-bg)',
                fontFamily: 'var(--font-heading-cn)',
                fontSize: '1.05rem',
              }}
            >
              “{chapter.pullQuote}”
            </blockquote>
          )}
          {chapter.narrative && <div className="tol-editorial-prose">{chapter.narrative}</div>}
        </div>
        <div className="tol-micro-label" style={{ opacity: 0.6, marginTop: 18 }}>
          REVEALED CARDS: {seen.length} / {items.length}
        </div>
      </div>
    </div>
  );
}
