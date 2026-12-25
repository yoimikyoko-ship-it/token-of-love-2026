import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import type { MemoirChapter, MemoirReport } from '../../types/memoir';
import { playGachaCelebrate, playSoftTick } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  report: MemoirReport;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SceneMoments({ chapter, report, soundEnabled, onComplete }: Props) {
  const scenes = chapter.scenes || [];
  const capsuleCount = Math.max(scenes.length, 1);

  // Claw horizontal position (0..100%)
  const [clawX, setClawX] = useState(50);
  const [clawPhase, setClawPhase] = useState<'idle' | 'dropping' | 'lifting'>('idle');
  const [caughtIndices, setCaughtIndices] = useState<number[]>([]);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number | null>(null);
  const [blurSensitive, setBlurSensitive] = useState(true);

  const capsulePositions = scenes.map((_, i) =>
    capsuleCount === 1 ? 50 : 14 + (i / (capsuleCount - 1)) * 72
  );

  const moveClaw = (delta: number) => {
    if (clawPhase !== 'idle') return;
    setClawX((x) => Math.min(88, Math.max(12, x + delta)));
    playSoftTick(soundEnabled);
  };

  const dropClaw = () => {
    if (clawPhase !== 'idle' || scenes.length === 0) return;
    setClawPhase('dropping');
    playSoftTick(soundEnabled);

    // Find closest capsule to clawX
    let bestIdx = 0;
    let bestDist = Infinity;
    capsulePositions.forEach((pos, idx) => {
      const d = Math.abs(pos - clawX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });

    setTimeout(() => {
      setClawPhase('lifting');
      setActiveSceneIdx(bestIdx);
      setCaughtIndices((prev) => (prev.includes(bestIdx) ? prev : [...prev, bestIdx]));
      playGachaCelebrate(soundEnabled);
      onComplete();
      setTimeout(() => setClawPhase('idle'), 560);
    }, 520);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveClaw(-10);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveClaw(10);
      else if (e.key === ' ' || e.key === 'Enter') {
        const el = e.target as HTMLElement | null;
        if (el && el.tagName === 'BUTTON') return;
        e.preventDefault();
        dropClaw();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeScene = activeSceneIdx !== null ? scenes[activeSceneIdx] : null;
  const clawSvgX = (clawX / 100) * 420;
  const cableLen = clawPhase === 'dropping' ? 144 : clawPhase === 'lifting' ? 56 : 36;

  return (
    <div className="tol-scene-body">
      {/* 60% Playable Claw Machine Cabinet */}
      <div className="tol-scene-apparatus">
        <div className="tol-claw-cabinet">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="tol-micro-label">MEMORY CLAW UNIT · 操纵抓娃娃机</span>
            <span className="tol-micro-label" style={{ opacity: 0.7 }}>
              已抓取 {caughtIndices.length} / {scenes.length}
            </span>
          </div>

          <svg viewBox="0 0 420 245" style={{ width: '100%', height: 'auto', border: '1px solid var(--hairline)' }}>
            {/* Top Mechanical Rail */}
            <line x1="16" y1="22" x2="404" y2="22" stroke="var(--hairline-strong)" strokeWidth="3" />
            {/* Moving Gantry + Cable + Claw */}
            <g
              style={{
                transform: `translateX(${clawSvgX}px)`,
                transition: 'transform 180ms ease-out',
              }}
            >
              <rect x="-14" y="14" width="28" height="14" fill="var(--accent-solid)" />
              <line
                x1="0"
                y1="28"
                x2="0"
                y2={28 + cableLen}
                stroke="var(--ink-primary)"
                strokeWidth="1.5"
                style={{ transition: 'all 460ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              {/* Claw Prongs */}
              <g
                style={{
                  transform: `translateY(${28 + cableLen}px)`,
                  transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <path
                  d={clawPhase === 'lifting' ? 'M0 0 L-12 16 L-5 24 M0 0 L12 16 L5 24' : 'M0 0 L-18 16 L-12 24 M0 0 L18 16 L12 24'}
                  fill="none"
                  stroke="var(--accent-line)"
                  strokeWidth="2"
                />
                {clawPhase === 'lifting' && (
                  <circle cx="0" cy="18" r="10" fill="var(--accent-solid)" stroke="var(--accent-line)" />
                )}
              </g>
            </g>

            {/* Glass Floor & Resting Memory Capsules */}
            <line x1="0" y1="220" x2="420" y2="220" stroke="var(--hairline-strong)" strokeWidth="1" />
            {scenes.map((s, idx) => {
              const cx = (capsulePositions[idx] / 100) * 420;
              const isCaught = caughtIndices.includes(idx);
              const isSelected = activeSceneIdx === idx;
              return (
                <g
                  key={idx}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setClawX(capsulePositions[idx]);
                    setActiveSceneIdx(idx);
                    if (!isCaught) setCaughtIndices((p) => [...p, idx]);
                    onComplete();
                  }}
                >
                  <circle
                    cx={cx}
                    cy={202 - (idx % 2) * 8}
                    r="16"
                    fill={isSelected ? 'var(--accent-solid)' : 'var(--quote-bg)'}
                    stroke="var(--accent-line)"
                    strokeWidth={isSelected ? '2' : '1.1'}
                    opacity={isCaught ? 0.55 : 1}
                  />
                  <text
                    x={cx}
                    y={206 - (idx % 2) * 8}
                    textAnchor="middle"
                    fill={isSelected ? 'var(--accent-on-solid)' : 'var(--ink-primary)'}
                    fontSize="9"
                    fontFamily="var(--font-mono)"
                  >
                    0{idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="tol-claw-controls">
            <button type="button" className="tol-hud-btn" onClick={() => moveClaw(-12)}>
              <ChevronLeft size={14} /> 左移
            </button>
            <button
              type="button"
              className="tol-action-btn"
              style={{ flex: 1, padding: '10px 16px' }}
              disabled={clawPhase !== 'idle'}
              onClick={dropClaw}
            >
              {clawPhase === 'idle' ? '下爪抓取记忆胶囊' : '抓取中...'}
            </button>
            <button type="button" className="tol-hud-btn" onClick={() => moveClaw(12)}>
              右移 <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* 40% Opened Memory Capsule Case Dossier */}
      <div className="tol-scene-dossier">
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="tol-micro-label">
              {chapter.indexLabel || '04'} · {chapter.englishLabel || 'MEMORABLE SCENES'}
            </span>
            {activeScene?.sensitive && (
              <button
                type="button"
                className="tol-hud-btn"
                onClick={() => setBlurSensitive((v) => !v)}
              >
                {blurSensitive ? <Eye size={12} /> : <EyeOff size={12} />}
                <span>{blurSensitive ? '查看原文' : '模糊保护'}</span>
              </button>
            )}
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

          {!activeScene ? (
            <p className="tol-editorial-prose">
              左右移动机械爪并按下「下爪抓取记忆胶囊」（或直接点击玻璃柜里的胶囊），打开该场景的案件档案与对话片段。
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              <div className="tol-micro-label">
                CASE 0{(activeSceneIdx ?? 0) + 1} · {activeScene.tag}
                {activeScene.when ? ` · ${activeScene.when}` : ''}
              </div>
              <div className="tol-editorial-prose">{activeScene.context}</div>
              {(activeScene.humanLine || activeScene.aiLine) && (
                <div
                  style={{
                    padding: '14px 16px',
                    borderLeft: '2px solid var(--accent-line)',
                    background: 'var(--quote-bg)',
                    display: 'grid',
                    gap: 10,
                    filter: activeScene.sensitive && blurSensitive ? 'blur(6px)' : 'none',
                  }}
                >
                  {activeScene.humanLine && (
                    <div>
                      <div className="tol-micro-label">{report.meta.humanName}</div>
                      <div className="tol-editorial-prose" style={{ color: 'var(--ink-primary)' }}>
                        “{activeScene.humanLine}”
                      </div>
                    </div>
                  )}
                  {activeScene.aiLine && (
                    <div>
                      <div className="tol-micro-label">{report.meta.aiName}</div>
                      <div className="tol-editorial-prose" style={{ color: 'var(--ink-primary)' }}>
                        “{activeScene.aiLine}”
                      </div>
                    </div>
                  )}
                </div>
              )}
              {activeScene.note && (
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                  {activeScene.note}
                </div>
              )}
            </div>
          )}

          {chapter.narrative && (
            <div
              className="tol-editorial-prose"
              style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--hairline)', fontSize: '0.9rem' }}
            >
              {chapter.narrative}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
