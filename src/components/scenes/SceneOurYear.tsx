import { useState } from 'react';
import type { MemoirChapter, MemoirReport } from '../../types/memoir';
import { playPopSound, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  report: MemoirReport;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneOurYear({ chapter, report, soundEnabled, onComplete }: Props) {
  const highlights = chapter.highlights || [];
  const meters = chapter.meters || report.meters || [];
  const [mode, setMode] = useState<'wheel' | 'gauge'>(
    highlights.length > 0 ? 'wheel' : meters.length > 0 ? 'gauge' : 'wheel'
  );

  // Time Wheel state
  const [wheelIdx, setWheelIdx] = useState(0);
  const [unlockedWheel, setUnlockedWheel] = useState<number[]>([0]);

  // Mechanical Lever & Analog Gauge state
  const [meterIdx, setMeterIdx] = useState(-1);
  const [leverPulled, setLeverPulled] = useState(false);

  const rotateWheel = (nextIdx: number) => {
    const safe = (nextIdx + Math.max(highlights.length, 1)) % Math.max(highlights.length, 1);
    setWheelIdx(safe);
    playSoftTick(soundEnabled);
    if (!unlockedWheel.includes(safe)) {
      const next = [...unlockedWheel, safe];
      setUnlockedWheel(next);
      if (next.length >= highlights.length) onComplete();
    } else if (highlights.length <= 1) {
      onComplete();
    }
  };

  const pullLever = () => {
    if (meters.length === 0) return;
    setLeverPulled(true);
    playPopSound(soundEnabled);
    const next = (meterIdx + 1) % meters.length;
    setMeterIdx(next);
    onComplete();
    setTimeout(() => setLeverPulled(false), 380);
  };

  const activeHighlight = highlights[wheelIdx];
  const activeMeter = meterIdx >= 0 ? meters[meterIdx] : null;
  const needleAngle = activeMeter ? -75 + (activeMeter.percent / 100) * 150 : -75;

  return (
    <div className="tol-scene-body">
      {/* 60% Primary Mechanical Apparatus */}
      <div className="tol-scene-apparatus">
        {meters.length > 0 && highlights.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
            <button
              type="button"
              className={`tol-theme-tab ${mode === 'wheel' ? 'is-active' : ''}`}
              style={{ border: '1px solid var(--hairline-strong)' }}
              onClick={() => setMode('wheel')}
            >
              拨动时间轮
            </button>
            <button
              type="button"
              className={`tol-theme-tab ${mode === 'gauge' ? 'is-active' : ''}`}
              style={{ border: '1px solid var(--hairline-strong)' }}
              onClick={() => setMode('gauge')}
            >
              整活指数仪表盘
            </button>
          </div>
        )}

        {mode === 'wheel' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <svg viewBox="0 0 320 320" style={{ width: 'min(300px, 72vw)', height: 'auto' }}>
              <circle cx="160" cy="160" r="134" fill="none" stroke="var(--hairline-strong)" strokeWidth="1" />
              <g
                style={{
                  transformOrigin: '160px 160px',
                  transform: `rotate(${-wheelIdx * (360 / Math.max(highlights.length, 3))}deg)`,
                  transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <circle cx="160" cy="160" r="106" fill="none" stroke="var(--accent-line)" strokeWidth="1.2" strokeDasharray="4 6" />
                {(highlights.length > 0 ? highlights : [{ label: chapter.title, detail: '' }]).map(
                  (h, i, arr) => {
                    const ang = (i / Math.max(arr.length, 1)) * Math.PI * 2 - Math.PI / 2;
                    const x = 160 + Math.cos(ang) * 106;
                    const y = 160 + Math.sin(ang) * 106;
                    const selected = i === wheelIdx;
                    return (
                      <g
                        key={i}
                        style={{ cursor: 'pointer' }}
                        onClick={() => rotateWheel(i)}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={selected ? 16 : 11}
                          fill={selected ? 'var(--accent-solid)' : 'var(--bg-base)'}
                          stroke="var(--accent-line)"
                          strokeWidth="1.4"
                        />
                        <text
                          x={x}
                          y={y + 4}
                          textAnchor="middle"
                          fill={selected ? 'var(--accent-on-solid)' : 'var(--ink-primary)'}
                          fontSize="9"
                          fontFamily="var(--font-mono)"
                        >
                          0{i + 1}
                        </text>
                      </g>
                    );
                  }
                )}
              </g>
              {/* Top Indicator Notch */}
              <polygon points="160,18 154,30 166,30" fill="var(--accent-line)" />
              <text x="160" y="156" textAnchor="middle" fill="var(--ink-primary)" fontSize="14" fontFamily="var(--font-heading-cn)">
                {activeHighlight ? activeHighlight.label.slice(0, 8) : chapter.title.slice(0, 8)}
              </text>
              <text x="160" y="176" textAnchor="middle" fill="var(--ink-muted)" fontSize="9" fontFamily="var(--font-mono)">
                SEGMENT 0{wheelIdx + 1} / 0{Math.max(highlights.length, 1)}
              </text>
            </svg>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="tol-hud-btn" onClick={() => rotateWheel(wheelIdx - 1)}>
                逆时针拨动
              </button>
              <button
                type="button"
                className="tol-action-btn"
                style={{ padding: '8px 18px', fontSize: '0.82rem' }}
                onClick={() => rotateWheel(wheelIdx + 1)}
              >
                顺时针解锁下一段
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <svg viewBox="0 0 380 240" style={{ width: 'min(370px, 88vw)', height: 'auto' }}>
              {/* Semicircular Analog Dial */}
              <path d="M50 185 A120 120 0 0 1 290 185" fill="none" stroke="var(--hairline-strong)" strokeWidth="14" />
              <path d="M50 185 A120 120 0 0 1 290 185" fill="none" stroke="var(--accent-line)" strokeWidth="2" strokeDasharray="3 7" />
              {/* Needle */}
              <g
                style={{
                  transformOrigin: '170px 185px',
                  transform: `rotate(${needleAngle}deg)`,
                  transition: 'transform 680ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <line x1="170" y1="185" x2="170" y2="76" stroke="var(--accent-line)" strokeWidth="2.4" />
                <circle cx="170" cy="185" r="9" fill="var(--accent-solid)" stroke="var(--accent-line)" />
              </g>

              {/* Mechanical Pull Lever on Right */}
              <g style={{ cursor: 'pointer' }} onClick={pullLever}>
                <rect x="322" y="96" width="16" height="92" rx="8" fill="var(--surface-panel)" stroke="var(--hairline-strong)" />
                <g
                  style={{
                    transformOrigin: '330px 156px',
                    transform: leverPulled ? 'rotate(42deg)' : 'rotate(-24deg)',
                    transition: 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                >
                  <line x1="330" y1="156" x2="330" y2="82" stroke="var(--ink-primary)" strokeWidth="4" />
                  <circle cx="330" cy="74" r="14" fill="var(--accent-solid)" stroke="var(--accent-line)" strokeWidth="1.5" />
                </g>
              </g>
              <text x="170" y="220" textAnchor="middle" fill="var(--accent-text)" fontSize="12" fontFamily="var(--font-mono)">
                {activeMeter ? `${activeMeter.label} · ${activeMeter.valueLabel}` : 'PULL LEVER TO MEASURE'}
              </text>
            </svg>

            <button type="button" className="tol-action-btn" onClick={pullLever}>
              拉动机械摇杆（测下一项主观整活指数）
            </button>
          </div>
        )}
      </div>

      {/* 40% Editorial Dossier */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '02'} · {chapter.englishLabel || 'THIS YEAR WITH YOU'}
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

          {mode === 'gauge' && activeMeter ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div className="tol-micro-label">SUBJECTIVE AI GAUGE · 非统计数据</div>
              <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '1.65rem' }}>
                {activeMeter.label} — <span style={{ color: 'var(--accent-text)' }}>{activeMeter.valueLabel}</span>
              </div>
              {activeMeter.note && <div className="tol-editorial-prose">{activeMeter.note}</div>}
            </div>
          ) : activeHighlight ? (
            <div style={{ display: 'grid', gap: 14, marginBottom: 22 }}>
              {activeHighlight.meta && <div className="tol-micro-label">{activeHighlight.meta}</div>}
              <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '1.35rem', color: 'var(--ink-primary)' }}>
                {activeHighlight.label}
              </div>
              <div className="tol-editorial-prose">{activeHighlight.detail}</div>
            </div>
          ) : null}

          {chapter.narrative && (
            <div
              className="tol-editorial-prose"
              style={{
                paddingTop: activeHighlight || activeMeter ? 18 : 0,
                borderTop: activeHighlight || activeMeter ? '1px solid var(--hairline)' : 'none',
              }}
            >
              {chapter.narrative}
            </div>
          )}
        </div>

        <div className="tol-micro-label" style={{ opacity: 0.6, marginTop: 18 }}>
          UNLOCKED: {unlockedWheel.length} / {Math.max(highlights.length, 1)}
        </div>
      </div>
    </div>
  );
}
