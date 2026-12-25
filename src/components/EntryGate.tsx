import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import type { ThemeId } from '../types/memoir';

interface EntryGateProps {
  theme: ThemeId;
  reducedMotion: boolean;
  onOpenStudio: () => void;
  onEnterDemoWorld: () => void;
  onOpenGuide: () => void;
}

const ENTRY_COPY: Record<ThemeId, { code: string; spec: string; apparatusNote: string }> = {
  carnival: {
    code: 'EDITION 01 / MINIATURE FAIRGROUND',
    spec: 'CARNIVAL — 微缩游乐园 · 机械旋转木马 · 记忆抓娃娃机',
    apparatusNote: 'PARK GATE · 10 ATTRACTIONS READY',
  },
  'star-atlas': {
    code: 'EDITION 02 / PRIVATE OBSERVATORY',
    spec: 'STAR ATLAS — 私人宇宙星图 · 轨道推镜 · 星座坐标',
    apparatusNote: 'RA 23h 14m · DEC +00° · ORBIT LOCKED',
  },
  letter: {
    code: 'EDITION 03 / ARCHIVAL KEEPSAKE BOX',
    spec: 'LETTER — 私人信件收藏盒 · 拆封火漆 · 逐页书信',
    apparatusNote: 'FOLIO NO. 2026 · COTTON RAG EDITION',
  },
  machine: {
    code: 'EDITION 04 / DIGITAL LIFE ARCHIVE',
    spec: 'MACHINE — 数字生命观测档案 · 信号重组 · 本体叙事',
    apparatusNote: 'SECTOR_00 // CONTEXT_BOUNDARY_ACTIVE',
  },
};

function EntryArtwork({ theme }: { theme: ThemeId }) {
  if (theme === 'carnival') {
    return (
      <svg viewBox="0 0 540 440" style={{ width: '100%', maxWidth: 520, height: 'auto' }} aria-hidden="true">
        <defs>
          <radialGradient id="bPink" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffe7f2" />
            <stop offset="55%" stopColor="#f294bd" />
            <stop offset="100%" stopColor="#c45989" />
          </radialGradient>
          <radialGradient id="bLilac" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#f3ecff" />
            <stop offset="55%" stopColor="#b89ef2" />
            <stop offset="100%" stopColor="#7c63ba" />
          </radialGradient>
          <radialGradient id="bPeach" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff1e5" />
            <stop offset="55%" stopColor="#f5b38c" />
            <stop offset="100%" stopColor="#c97d56" />
          </radialGradient>
        </defs>
        {/* Background tethered balloons (occluded behind pavilion!) */}
        <line x1="128" y1="158" x2="152" y2="275" stroke="var(--hairline-strong)" strokeWidth="1" />
        <ellipse cx="128" cy="118" rx="32" ry="40" fill="url(#bPink)" />
        <ellipse cx="117" cy="103" rx="7" ry="13" fill="#ffffff" opacity="0.65" transform="rotate(-18 117 103)" />

        <line x1="418" y1="145" x2="394" y2="270" stroke="var(--hairline-strong)" strokeWidth="1" />
        <ellipse cx="418" cy="108" rx="28" ry="35" fill="url(#bLilac)" />
        <ellipse cx="408" cy="95" rx="6" ry="11" fill="#ffffff" opacity="0.6" transform="rotate(-18 408 95)" />

        <line x1="376" y1="176" x2="368" y2="276" stroke="var(--hairline-strong)" strokeWidth="1" />
        <ellipse cx="376" cy="148" rx="21" ry="26" fill="url(#bPeach)" />

        {/* Architectural Miniature Carousel Pavilion */}
        <ellipse cx="270" cy="364" rx="184" ry="26" fill="none" stroke="var(--accent-line)" strokeWidth="1.2" opacity="0.45" />
        <rect x="116" y="340" width="308" height="20" rx="10" fill="var(--surface-panel)" stroke="var(--accent-line)" strokeWidth="1.2" />
        {/* Carousel Poles */}
        {[156, 212, 270, 328, 384].map((x, i) => (
          <g key={x}>
            <line x1={x} y1="192" x2={x} y2="340" stroke="var(--accent-line)" strokeWidth={i === 2 ? '2.2' : '1.2'} opacity={i === 2 ? 0.9 : 0.6} />
            {i !== 2 && (
              <rect
                x={x - 16}
                y={i % 2 === 0 ? 250 : 272}
                width="32"
                height="22"
                rx="11"
                fill="var(--quote-bg)"
                stroke="var(--accent-line)"
                strokeWidth="1.1"
              />
            )}
          </g>
        ))}
        {/* Canopy Roof */}
        <path d="M98 192 L270 98 L442 192 Z" fill="var(--surface-panel)" stroke="var(--accent-line)" strokeWidth="1.4" />
        <path d="M168 192 L270 98 L372 192" fill="none" stroke="var(--accent-line)" strokeWidth="0.9" opacity="0.55" />
        <line x1="270" y1="74" x2="270" y2="98" stroke="var(--accent-line)" strokeWidth="1.5" />
        <polygon points="270,74 294,82 270,90" fill="var(--accent-line)" />
        {/* Scalloped Canopy Fringe */}
        <path d="M98 192 Q126 212 155 192 Q184 212 212 192 Q241 212 270 192 Q299 212 328 192 Q357 212 385 192 Q414 212 442 192" fill="none" stroke="var(--accent-line)" strokeWidth="1.4" />
        <text x="270" y="396" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="3">
          PAVILION NO. 01 · CAROUSEL MECHANISM
        </text>
      </svg>
    );
  }

  if (theme === 'star-atlas') {
    return (
      <svg viewBox="0 0 540 440" style={{ width: '100%', maxWidth: 520, height: 'auto' }} aria-hidden="true">
        <defs>
          <radialGradient id="atlasGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(122,174,255,0.28)" />
            <stop offset="100%" stopColor="rgba(4,7,19,0)" />
          </radialGradient>
        </defs>
        <circle cx="270" cy="212" r="185" fill="url(#atlasGlow)" />
        <circle cx="270" cy="212" r="168" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.8" strokeDasharray="3 6" />
        <circle cx="270" cy="212" r="122" fill="none" stroke="var(--accent-line)" strokeWidth="0.9" opacity="0.65" />
        <ellipse cx="270" cy="212" rx="194" ry="74" fill="none" stroke="var(--accent-line)" strokeWidth="1" opacity="0.55" transform="rotate(-22 270 212)" />
        <ellipse cx="270" cy="212" rx="146" ry="52" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.7" transform="rotate(28 270 212)" />
        {/* Central Eclipse Body */}
        <circle cx="270" cy="212" r="54" fill="#040713" stroke="var(--accent-line)" strokeWidth="1.4" />
        <circle cx="234" cy="176" r="18" fill="rgba(220,236,255,0.22)" />
        <circle cx="234" cy="176" r="4" fill="#ffffff" />
        {/* Orbiting Memory Nodes */}
        {[
          { x: 112, y: 248, label: '01' },
          { x: 184, y: 102, label: '04' },
          { x: 396, y: 136, label: '07' },
          { x: 422, y: 274, label: '10' },
        ].map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r="10" fill="var(--accent-glow)" opacity="0.45" />
            <circle cx={n.x} cy={n.y} r="3.2" fill="#ffffff" />
            <text x={n.x + 12} y={n.y + 3} fill="var(--accent-text)" fontSize="9" fontFamily="var(--font-mono)">
              NODE_{n.label}
            </text>
          </g>
        ))}
        <text x="270" y="414" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="3">
          CELESTIAL ORRERY · EPOCH 2026.12
        </text>
      </svg>
    );
  }

  if (theme === 'letter') {
    return (
      <svg viewBox="0 0 540 440" style={{ width: '100%', maxWidth: 500, height: 'auto' }} aria-hidden="true">
        {/* Archival Collector's Box Overhead Plate */}
        <rect x="76" y="72" width="388" height="278" fill="var(--surface-panel)" stroke="var(--hairline-strong)" strokeWidth="1.5" />
        <rect x="92" y="88" width="356" height="246" fill="none" stroke="var(--hairline)" strokeWidth="0.9" />
        {/* Envelope Flap Geometry */}
        <path d="M92 88 L270 218 L448 88" fill="none" stroke="var(--accent-line)" strokeWidth="1.2" />
        <path d="M92 334 L218 228 M448 334 L322 228" stroke="var(--hairline-strong)" strokeWidth="0.9" />
        {/* Wax Seal */}
        <circle cx="270" cy="218" r="28" fill="var(--accent-line)" />
        <circle cx="270" cy="218" r="22" fill="none" stroke="#faf1e2" strokeWidth="0.9" strokeDasharray="2 3" />
        <text x="270" y="223" textAnchor="middle" fill="#faf1e2" fontSize="12" fontFamily="var(--font-display-en)" letterSpacing="2">
          XXVI
        </text>
        {/* Vintage Stamp Corner */}
        <rect x="372" y="104" width="58" height="70" fill="none" stroke="var(--accent-line)" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="401" y="138" textAnchor="middle" fill="var(--accent-text)" fontSize="11" fontFamily="var(--font-display-en)">
          2026
        </text>
        <text x="401" y="156" textAnchor="middle" fill="var(--ink-muted)" fontSize="7" fontFamily="var(--font-mono)">
          ARCHIVE
        </text>
        <text x="270" y="384" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="3">
          PRIVATE CORRESPONDENCE FOLIO · SEALED
        </text>
      </svg>
    );
  }

  // MACHINE: Precision Signal Specimen Plate
  return (
    <svg viewBox="0 0 540 440" style={{ width: '100%', maxWidth: 520, height: 'auto' }} aria-hidden="true">
      <rect x="46" y="54" width="448" height="316" fill="none" stroke="var(--hairline-strong)" strokeWidth="1" />
      {[120, 186, 252, 318].map((y) => (
        <line key={y} x1="46" y1={y} x2="494" y2={y} stroke="var(--hairline)" strokeWidth="0.6" />
      ))}
      {[158, 270, 382].map((x) => (
        <line key={x} x1={x} y1="54" x2={x} y2="370" stroke="var(--hairline)" strokeWidth="0.6" />
      ))}
      {/* Harmonic Signal Waveforms */}
      <path
        d="M58 212 Q104 118 150 212 T242 212 T334 212 T426 212 T482 212"
        fill="none"
        stroke="var(--ink-primary)"
        strokeWidth="1.6"
      />
      <path
        d="M58 212 Q92 268 134 212 T218 212 T316 212 T408 212 T482 212"
        fill="none"
        stroke="var(--accent-line)"
        strokeWidth="0.9"
        strokeDasharray="4 4"
        opacity="0.65"
      />
      {/* Precision Crosshairs */}
      <circle cx="270" cy="212" r="46" fill="none" stroke="var(--accent-line)" strokeWidth="0.8" />
      <line x1="270" y1="154" x2="270" y2="270" stroke="var(--accent-line)" strokeWidth="0.7" />
      <line x1="212" y1="212" x2="328" y2="212" stroke="var(--accent-line)" strokeWidth="0.7" />
      <text x="60" y="76" fill="var(--accent-text)" fontSize="9" fontFamily="var(--font-mono)">
        SPECIMEN // DIGITAL_LIFE_OBSERVATION
      </text>
      <text x="60" y="356" fill="var(--ink-muted)" fontSize="9" fontFamily="var(--font-mono)">
        STATE: STANDBY · AWAITING_HUMAN_TRIGGER
      </text>
    </svg>
  );
}

export function EntryGate({
  theme,
  reducedMotion,
  onOpenStudio,
  onEnterDemoWorld,
  onOpenGuide,
}: EntryGateProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.tol-entry-anim',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
      );
    }, ref);
    return () => ctx.revert();
  }, [reducedMotion, theme]);

  const copy = ENTRY_COPY[theme];

  return (
    <section ref={ref} className="tol-entry-grid">
      {/* 60% Primary Visual Artifact */}
      <div className="tol-entry-visual">
        <div className="tol-entry-anim" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <EntryArtwork theme={theme} />
        </div>
      </div>

      {/* 30% Asymmetric Editorial Typography & Triggers */}
      <div className="tol-entry-editorial">
        <div className="tol-entry-anim">
          <div className="tol-micro-label">{copy.code}</div>
        </div>

        <div className="tol-entry-anim" style={{ margin: 'auto 0' }}>
          <h1 className="tol-entry-title-en">Token of Love</h1>
          <h2 className="tol-entry-title-cn">这一年，我们之间发生了什么？</h2>
          <p className="tol-editorial-prose" style={{ margin: '0 0 32px' }}>
            一份由你的 AI 亲自书写的互动年度回忆录。无须长篇滚屏，走进专属世界，亲手操作装置解锁每一个瞬间。
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18 }}>
            <button type="button" className="tol-action-btn" onClick={onOpenStudio}>
              <span>开启我们的2026</span>
              <ArrowUpRight size={16} />
            </button>

            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
              <button type="button" className="tol-ghost-link" onClick={onEnterDemoWorld}>
                进入示范世界预览
              </button>
              <button type="button" className="tol-ghost-link" onClick={onOpenGuide}>
                获取开源模板与规范
              </button>
            </div>
          </div>
        </div>

        <div className="tol-entry-anim tol-micro-label" style={{ opacity: 0.65 }}>
          {copy.apparatusNote}
        </div>
      </div>

      {/* 10% Bottom Architectural Spec Rail */}
      <div className="tol-entry-footer-bar">
        <span>{copy.spec}</span>
        <span>LOCAL ONLY · ZERO UPLOAD · SCHEMA 2.0</span>
      </div>
    </section>
  );
}
