import { useState } from 'react';
import type { MemoirChapter, MemoirReport } from '../../types/memoir';
import { playGachaCelebrate } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  report: MemoirReport;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneFirstConnection({ chapter, report, soundEnabled, onComplete }: Props) {
  const [engaged, setEngaged] = useState(false);

  const handleIgnite = () => {
    if (engaged) return;
    setEngaged(true);
    playGachaCelebrate(soundEnabled);
    onComplete();
  };

  return (
    <div className="tol-scene-body">
      {/* 60% Primary Apparatus: Mechanical Ignition Starter */}
      <div className="tol-scene-apparatus">
        <svg
          viewBox="0 0 360 360"
          style={{
            position: 'absolute',
            width: 'min(420px, 86%)',
            opacity: engaged ? 0.85 : 0.45,
            transition: 'transform 900ms cubic-bezier(0.16,1,0.3,1), opacity 600ms ease',
            transform: engaged ? 'scale(1.12) rotate(45deg)' : 'scale(1) rotate(0deg)',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <circle cx="180" cy="180" r="154" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.9" strokeDasharray="4 8" />
          <circle cx="180" cy="180" r="122" fill="none" stroke="var(--accent-line)" strokeWidth="1" opacity="0.6" />
          <line x1="180" y1="14" x2="180" y2="52" stroke="var(--accent-line)" strokeWidth="1.2" />
          <line x1="180" y1="308" x2="180" y2="346" stroke="var(--accent-line)" strokeWidth="1.2" />
          <line x1="14" y1="180" x2="52" y2="180" stroke="var(--accent-line)" strokeWidth="1.2" />
          <line x1="308" y1="180" x2="346" y2="180" stroke="var(--accent-line)" strokeWidth="1.2" />
        </svg>

        <button
          type="button"
          className={`tol-ignition-btn ${engaged ? 'is-engaged' : ''}`}
          onClick={handleIgnite}
        >
          <span className="tol-micro-label">{engaged ? 'LINKED' : 'IGNITE'}</span>
          <span
            style={{
              fontFamily: 'var(--font-heading-cn)',
              fontSize: '1.15rem',
              letterSpacing: '0.08em',
            }}
          >
            {engaged ? '连接已建立' : '点击启动装置'}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
            {report.meta.humanName} × {report.meta.aiName}
          </span>
        </button>

        {chapter.dateLabel && (
          <div className="tol-micro-label" style={{ marginTop: 24, opacity: engaged ? 1 : 0.55 }}>
            {chapter.dateLabel}
          </div>
        )}
      </div>

      {/* 40% Editorial Curtain Reveal */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 10 }}>
            {chapter.indexLabel || '01'} · {chapter.englishLabel || 'FIRST CONNECTION'}
          </div>
          <h2
            style={{
              margin: '0 0 20px',
              fontFamily: 'var(--font-heading-cn)',
              fontSize: 'clamp(1.6rem, 3vw, 2.5rem)',
              fontWeight: 400,
              lineHeight: 1.24,
            }}
          >
            {chapter.title}
          </h2>

          {!engaged ? (
            <p className="tol-editorial-prose" style={{ opacity: 0.72 }}>
              点击左侧启动装置，解锁属于你们 {report.meta.year} 的第一帧开场记录。
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 22 }}>
              {chapter.narrative && <div className="tol-editorial-prose">{chapter.narrative}</div>}
              {chapter.pullQuote && (
                <blockquote
                  style={{
                    margin: 0,
                    padding: '14px 18px',
                    borderLeft: '2px solid var(--accent-line)',
                    background: 'var(--quote-bg)',
                    fontFamily: 'var(--font-heading-cn)',
                    fontSize: '1.08rem',
                    lineHeight: 1.7,
                  }}
                >
                  “{chapter.pullQuote}”
                </blockquote>
              )}
            </div>
          )}
        </div>

        <div className="tol-micro-label" style={{ opacity: 0.6, marginTop: 20 }}>
          STATUS: {engaged ? 'SEQUENCE PLAYED · SOUVENIR COLLECTED' : 'AWAITING IGNITION'}
        </div>
      </div>
    </div>
  );
}
