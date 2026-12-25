import { useState } from 'react';
import type { MemoirChapter } from '../../types/memoir';
import { playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneCoCreations({ chapter, soundEnabled, onComplete }: Props) {
  const milestones = chapter.milestones || [];
  const [selected, setSelected] = useState(0);
  const [viewed, setViewed] = useState<number[]>([0]);

  const inspectExhibit = (idx: number) => {
    setSelected(idx);
    playSoftTick(soundEnabled);
    if (!viewed.includes(idx)) {
      const next = [...viewed, idx];
      setViewed(next);
      if (next.length >= Math.min(milestones.length, 2)) onComplete();
    } else {
      onComplete();
    }
  };

  const active = milestones[selected];

  return (
    <div className="tol-scene-body">
      {/* 60% Curio Exhibition Vitrines */}
      <div className="tol-scene-apparatus">
        <div
          style={{
            width: '100%',
            maxWidth: 540,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 14,
          }}
        >
          {milestones.map((m, idx) => {
            const isSel = idx === selected;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => inspectExhibit(idx)}
                style={{
                  position: 'relative',
                  padding: '20px 14px 16px',
                  border: `1px solid ${isSel ? 'var(--accent-line)' : 'var(--hairline-strong)'}`,
                  background: isSel ? 'var(--quote-bg)' : 'var(--surface-panel)',
                  color: 'var(--ink-primary)',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'transform 240ms ease, border-color 200ms ease',
                  transform: isSel ? 'translateY(-4px)' : 'none',
                }}
              >
                <svg viewBox="0 0 80 68" style={{ width: 64, height: 54, marginBottom: 10 }} aria-hidden="true">
                  {/* Spotlight Beam when active */}
                  {isSel && (
                    <polygon points="40,0 8,64 72,64" fill="var(--accent-glow)" opacity="0.22" />
                  )}
                  {/* Pedestal */}
                  <rect x="20" y="54" width="40" height="8" fill="none" stroke="var(--hairline-strong)" strokeWidth="1" />
                  {/* Distinct Geometric Artifact per exhibit */}
                  {idx % 3 === 0 && (
                    <polygon points="40,14 56,36 40,48 24,36" fill="none" stroke="var(--accent-line)" strokeWidth="1.4" />
                  )}
                  {idx % 3 === 1 && (
                    <circle cx="40" cy="32" r="15" fill="none" stroke="var(--accent-line)" strokeWidth="1.4" />
                  )}
                  {idx % 3 === 2 && (
                    <rect x="26" y="18" width="28" height="28" fill="none" stroke="var(--accent-line)" strokeWidth="1.4" transform="rotate(14 40 32)" />
                  )}
                </svg>
                <div className="tol-micro-label" style={{ marginBottom: 4 }}>
                  {m.category || `EXHIBIT 0${idx + 1}`}
                </div>
                <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '0.94rem' }}>
                  {m.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 40% Exhibition Curatorial Plaque */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '05'} · {chapter.englishLabel || 'EXHIBITION ARCHIVE'}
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

          {active && (
            <div style={{ display: 'grid', gap: 12, marginBottom: 22 }}>
              <div className="tol-micro-label">
                VITRINE 0{selected + 1} · {active.category || 'CO-CREATION'}
              </div>
              <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '1.36rem', color: 'var(--ink-primary)' }}>
                {active.title}
              </div>
              <div className="tol-editorial-prose">{active.story}</div>
            </div>
          )}

          {chapter.narrative && (
            <div
              className="tol-editorial-prose"
              style={{ paddingTop: 16, borderTop: '1px solid var(--hairline)', fontSize: '0.92rem' }}
            >
              {chapter.narrative}
            </div>
          )}
        </div>

        <div className="tol-micro-label" style={{ opacity: 0.6, marginTop: 18 }}>
          INSPECTED: {viewed.length} / {Math.max(milestones.length, 1)} EXHIBITS
        </div>
      </div>
    </div>
  );
}
