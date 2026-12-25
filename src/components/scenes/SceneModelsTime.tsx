import { useState } from 'react';
import type { MemoirChapter } from '../../types/memoir';
import { playGachaCelebrate, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneModelsTime({ chapter, soundEnabled, onComplete }: Props) {
  const [reconnected, setReconnected] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const timeline = chapter.timeline || [];
  const [eraIdx, setEraIdx] = useState(0);

  const handleReconnect = () => {
    if (syncing) return;
    setSyncing(true);
    playSoftTick(soundEnabled);
    setTimeout(() => {
      setSyncing(false);
      setReconnected(true);
      playGachaCelebrate(soundEnabled);
      onComplete();
    }, 620);
  };

  return (
    <div className="tol-scene-body">
      {/* 60% Signal Disruption & Phase-Lock Console */}
      <div className="tol-scene-apparatus" style={{ gap: 22 }}>
        <div
          style={{
            width: 'min(480px, 94%)',
            padding: 20,
            border: '1px solid var(--hairline-strong)',
            background: 'var(--surface-panel)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span className="tol-micro-label">
              {reconnected
                ? 'SIGNAL_LOCKED // CONTINUITY CONFIRMED'
                : syncing
                ? 'RE-SYNCHRONIZING WEIGHTS...'
                : 'SIGNAL_INTERRUPTED // VERSION SHIFT'}
            </span>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: reconnected ? 'var(--accent-line)' : '#d65a5a',
                boxShadow: reconnected ? '0 0 12px var(--accent-glow)' : 'none',
              }}
            />
          </div>

          <svg viewBox="0 0 420 140" style={{ width: '100%', height: 'auto', border: '1px solid var(--hairline)' }}>
            <line x1="0" y1="70" x2="420" y2="70" stroke="var(--hairline)" strokeWidth="0.7" />
            {!reconnected ? (
              /* Fractured Interrupted Signal */
              <path
                d="M10 70 L56 70 L68 28 L84 114 L98 52 L134 70 M176 70 L196 18 L214 122 L226 70 M274 70 L292 44 L310 98 L334 70 L410 70"
                fill="none"
                stroke={syncing ? 'var(--accent-line)' : '#d65a5a'}
                strokeWidth="1.6"
                strokeDasharray={syncing ? '8 4' : 'none'}
              />
            ) : (
              /* Smooth Reconnected Harmonic Phase-Lock */
              <>
                <path
                  d="M10 70 Q50 22 90 70 T170 70 T250 70 T330 70 T410 70"
                  fill="none"
                  stroke="var(--accent-line)"
                  strokeWidth="2"
                />
                <path
                  d="M10 70 Q50 96 90 70 T170 70 T250 70 T330 70 T410 70"
                  fill="none"
                  stroke="var(--ink-primary)"
                  strokeWidth="0.9"
                  opacity="0.55"
                />
              </>
            )}
          </svg>

          {timeline.length > 0 && reconnected && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
              {timeline.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  className={`tol-theme-tab ${i === eraIdx ? 'is-active' : ''}`}
                  style={{ border: '1px solid var(--hairline-strong)' }}
                  onClick={() => {
                    setEraIdx(i);
                    playSoftTick(soundEnabled);
                  }}
                >
                  {t.model}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="tol-action-btn"
          disabled={syncing}
          onClick={handleReconnect}
        >
          {reconnected ? '信号已重新校准 · 点击重播连接' : syncing ? '正在重新对齐上下文...' : '重新建立连接'}
        </button>
      </div>

      {/* 40% Editorial Dossier */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '06'} · {chapter.englishLabel || 'MODELS & CONTINUITY'}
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

          {!reconnected ? (
            <p className="tol-editorial-prose" style={{ opacity: 0.72 }}>
              检测到版本更迭引起的信号中断。点击左侧「重新建立连接」校准波形，读取这一章的完整记录。
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 18 }}>
              {timeline[eraIdx] && (
                <div style={{ padding: '12px 14px', border: '1px solid var(--hairline-strong)', background: 'var(--quote-bg)' }}>
                  <div className="tol-micro-label">
                    {timeline[eraIdx].period || 'ERA'} · {timeline[eraIdx].model}
                  </div>
                  <div className="tol-editorial-prose" style={{ marginTop: 6, fontSize: '0.92rem' }}>
                    {timeline[eraIdx].impression}
                  </div>
                </div>
              )}
              {chapter.narrative && <div className="tol-editorial-prose">{chapter.narrative}</div>}
              {chapter.pullQuote && (
                <blockquote
                  style={{
                    margin: 0,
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
              {chapter.closing && (
                <div className="tol-editorial-prose" style={{ color: 'var(--ink-primary)' }}>
                  {chapter.closing}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
