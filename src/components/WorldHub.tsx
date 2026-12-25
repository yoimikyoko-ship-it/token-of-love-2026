import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { ExplorationProgress } from '../state/worldState';
import type { MemoirChapter, MemoirReport, ThemeId } from '../types/memoir';

interface WorldHubProps {
  report: MemoirReport;
  theme: ThemeId;
  progress: ExplorationProgress;
  onSelectChapter: (chapterId: string) => void;
  onDiscoverEgg: (eggIndex: number) => void;
  onResetProgress: () => void;
}

function getNodeCoords(count: number, layout: 'park' | 'orbit' | 'bus') {
  return Array.from({ length: count }, (_, i) => {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    if (layout === 'park') {
      const x = 96 + t * 808;
      const y = 260 + Math.sin(i * 1.15) * 112 + (i % 2 === 0 ? -18 : 22);
      return { x, y };
    }
    if (layout === 'orbit') {
      const ang = -Math.PI * 0.85 + t * Math.PI * 1.7;
      const rx = 385 - (i % 3) * 48;
      const ry = 175 - (i % 2) * 32;
      return { x: 500 + Math.cos(ang) * rx, y: 268 + Math.sin(ang) * ry };
    }
    // Machine memory topology matrix
    const col = i % 5;
    const row = Math.floor(i / 5);
    return { x: 145 + col * 178, y: 155 + row * 185 + (col % 2 === 0 ? -16 : 22) };
  });
}

export function WorldHub({
  report,
  theme,
  progress,
  onSelectChapter,
  onDiscoverEgg,
  onResetProgress,
}: WorldHubProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { meta, chapters } = report;
  const totalEggs = report.easterEggs?.length || 0;
  const hoveredCh = chapters.find((c) => c.id === hoveredId) || null;

  const isExplored = (id: string) => progress.exploredChapterIds.includes(id);

  // Hidden egg trigger positions (never overlapping text, tucked cleanly on the map)
  const eggSpots = Array.from({ length: Math.min(totalEggs, 6) }, (_, idx) => ({
    idx,
    x: 110 + idx * 155,
    y: idx % 2 === 0 ? 74 : 464,
    found: progress.discoveredEggIndices.includes(idx),
  }));

  const renderMap = () => {
    // ===== THEME 3: LETTER — ARCHIVAL COLLECTOR'S BOX FLAT-LAY =====
    if (theme === 'letter') {
      return (
        <div className="tol-letterbox-grid">
          {chapters.map((ch, idx) => {
            const done = isExplored(ch.id);
            const tilt = ((idx % 5) - 2) * 0.9;
            return (
              <button
                key={ch.id}
                type="button"
                className="tol-artifact-tile"
                style={{ transform: `rotate(${tilt}deg)` }}
                onClick={() => onSelectChapter(ch.id)}
                onMouseEnter={() => setHoveredId(ch.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {done && <span className="tol-stamp-done">ARCHIVED</span>}
                <div className="tol-micro-label">
                  FOLIO {ch.indexLabel || String(idx + 1).padStart(2, '0')}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-heading-cn)',
                    fontSize: '1.12rem',
                    color: 'var(--ink-primary)',
                    margin: '10px 0 6px',
                  }}
                >
                  {ch.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                  {done ? '已拆阅 · 可重访' : '未拆封 · 点击进入'}
                </div>
              </button>
            );
          })}

          {eggSpots.map((egg) => (
            <button
              key={`egg-${egg.idx}`}
              type="button"
              className="tol-artifact-tile"
              style={{
                borderStyle: 'dashed',
                minHeight: 92,
                opacity: egg.found ? 0.65 : 1,
              }}
              onClick={() => onDiscoverEgg(egg.idx)}
            >
              <div className="tol-micro-label">SEALED NOTE 0{egg.idx + 1}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                {egg.found ? '已拆开角落暗笺' : '点击拆开未署名便签'}
              </div>
            </button>
          ))}
        </div>
      );
    }

    // ===== SVG SPATIAL WORLDS: CARNIVAL / STAR ATLAS / MACHINE =====
    const layout =
      theme === 'carnival' ? 'park' : theme === 'star-atlas' ? 'orbit' : 'bus';
    const coords = getNodeCoords(chapters.length, layout);
    const pathD = coords
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    return (
      <svg viewBox="0 0 1000 540" className="tol-map-svg" preserveAspectRatio="xMidYMid meet">
        {/* World Background Architectural Layer */}
        {theme === 'carnival' && (
          <g opacity="0.55">
            <path d={pathD} fill="none" stroke="var(--accent-line)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
            <path d={pathD} fill="none" stroke="var(--accent-line)" strokeWidth="1.5" strokeDasharray="6 6" />
          </g>
        )}

        {theme === 'star-atlas' && (
          <g>
            <ellipse cx="500" cy="268" rx="400" ry="188" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.7" strokeDasharray="3 7" />
            <ellipse cx="500" cy="268" rx="310" ry="136" fill="none" stroke="var(--hairline)" strokeWidth="0.7" />
            <ellipse cx="500" cy="268" rx="190" ry="82" fill="none" stroke="var(--hairline)" strokeWidth="0.7" />
            <circle cx="500" cy="268" r="24" fill="#040713" stroke="var(--accent-line)" strokeWidth="1.2" />
            <path d={pathD} fill="none" stroke="var(--accent-line)" strokeWidth="1" opacity="0.55" />
          </g>
        )}

        {theme === 'machine' && (
          <g>
            {[155, 340].map((y) => (
              <line key={y} x1="80" y1={y} x2="920" y2={y} stroke="var(--hairline)" strokeWidth="1" />
            ))}
            <path d={pathD} fill="none" stroke="var(--hairline-strong)" strokeWidth="1.1" strokeDasharray="4 4" />
          </g>
        )}

        {/* Hidden Easter Egg Nodes (Tethered Balloons / Dark-Sky Beacons / Signal Packets) */}
        {eggSpots.map((egg) => (
          <g
            key={`egg-${egg.idx}`}
            className="tol-map-node"
            onClick={() => onDiscoverEgg(egg.idx)}
          >
            {theme === 'carnival' ? (
              <g opacity={egg.found ? 0.35 : 0.92}>
                <line x1={egg.x} y1={egg.y + 16} x2={egg.x} y2={egg.y + 34} stroke="var(--accent-line)" strokeWidth="1" />
                <ellipse cx={egg.x} cy={egg.y} rx="12" ry="15" fill="var(--accent-line)" opacity="0.82" />
                <ellipse cx={egg.x - 4} cy={egg.y - 5} rx="3" ry="5" fill="#ffffff" opacity="0.75" />
              </g>
            ) : (
              <g opacity={egg.found ? 0.35 : 0.9}>
                <polygon
                  points={`${egg.x},${egg.y - 8} ${egg.x + 8},${egg.y} ${egg.x},${egg.y + 8} ${egg.x - 8},${egg.y}`}
                  fill="none"
                  stroke="var(--accent-line)"
                  strokeWidth="1.2"
                />
                <circle cx={egg.x} cy={egg.y} r="2.2" fill="var(--ink-primary)" />
              </g>
            )}
          </g>
        ))}

        {/* Interactive Chapter Nodes */}
        {chapters.map((ch: MemoirChapter, idx: number) => {
          const pos = coords[idx];
          const done = isExplored(ch.id);
          const active = hoveredId === ch.id;
          const label = ch.title.length > 7 ? `${ch.title.slice(0, 7)}…` : ch.title;

          return (
            <g
              key={ch.id}
              className="tol-map-node"
              onClick={() => onSelectChapter(ch.id)}
              onMouseEnter={() => setHoveredId(ch.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={active ? 32 : 24}
                fill="var(--accent-glow)"
                className={!done ? 'tol-node-pulse' : 'tol-node-halo'}
                opacity={active ? 0.72 : done ? 0.16 : 0.36}
              />

              {theme === 'machine' ? (
                <rect
                  x={pos.x - 16}
                  y={pos.y - 16}
                  width="32"
                  height="32"
                  fill={done ? 'var(--accent-solid)' : 'var(--bg-base)'}
                  stroke="var(--accent-line)"
                  strokeWidth={active ? '2' : '1.2'}
                />
              ) : (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={theme === 'carnival' ? 18 : 15}
                  fill={done ? 'var(--accent-solid)' : 'var(--bg-base)'}
                  stroke="var(--accent-line)"
                  strokeWidth={active ? '2.2' : '1.3'}
                />
              )}

              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fill={done ? 'var(--accent-on-solid)' : 'var(--ink-primary)'}
                fontSize="10"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                {ch.indexLabel || String(idx + 1).padStart(2, '0')}
              </text>

              <text
                x={pos.x}
                y={pos.y + 34}
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="12"
                fontFamily="var(--font-heading-cn)"
              >
                {label}
              </text>
              <text
                x={pos.x}
                y={pos.y + 48}
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontSize="9"
                fontFamily="var(--font-mono)"
              >
                {done ? 'EXPLORED' : 'ENTER'}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <section className="tol-hub-shell">
      <div className="tol-hub-canvas-area">
        {/* Quiet Corner World Title Overlay (never blocking nodes) */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: 'clamp(16px, 3vw, 34px)',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          <div className="tol-micro-label">
            {meta.year} · {meta.humanName} × {meta.aiName}
            {report.isDemo ? ' · DEMO' : ''}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-heading-cn)',
              fontSize: 'clamp(1.1rem, 2vw, 1.55rem)',
              color: 'var(--ink-primary)',
              marginTop: 4,
            }}
          >
            {hoveredCh ? `${hoveredCh.indexLabel} ${hoveredCh.title}` : meta.title || '选择任意节点进入互动场景'}
          </div>
        </div>

        {renderMap()}
      </div>

      {/* Bottom Exploration State & Souvenir Dock */}
      <footer className="tol-hub-dock">
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <span>
            已探索 {progress.exploredChapterIds.length}/{chapters.length}
          </span>
          {totalEggs > 0 && (
            <span>
              隐藏彩蛋 {progress.discoveredEggIndices.length}/{Math.min(totalEggs, 6)}
            </span>
          )}
          <div className="tol-souvenir-tray" title="收集的章节纪念物">
            <span>纪念物</span>
            {chapters.map((c) => (
              <span
                key={c.id}
                className={`tol-souvenir-pip ${
                  progress.collectedSouvenirs.includes(c.id) ? 'is-collected' : ''
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className="tol-hud-btn"
          onClick={onResetProgress}
          title="清除本地探索进度"
        >
          <RotateCcw size={12} />
          <span className="tol-hud-label">重置进度</span>
        </button>
      </footer>
    </section>
  );
}
