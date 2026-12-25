export type ThemeId = 'carnival' | 'star-atlas' | 'letter' | 'machine';

export interface CanvasEngineOptions {
  canvas: HTMLCanvasElement;
  theme: ThemeId;
  reducedMotion: boolean;
  getScrollProgress: () => number;
  onInteractiveHit?: (info: { kind: 'balloon' | 'star' | 'signal'; x: number; y: number }) => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rot: number;
  vrot: number;
  shape: 'circle' | 'rect' | 'star';
}

interface RippleRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

const BALLOON_PALETTE = [
  { body: '#ff9ec8', highlight: '#ffe2ef', shade: '#e06c9f' },
  { body: '#ffc1a6', highlight: '#ffeadf', shade: '#e3906e' },
  { body: '#d5bcff', highlight: '#f1e7ff', shade: '#a784e8' },
  { body: '#b7efd6', highlight: '#e3fbf0', shade: '#74c9a4' },
  { body: '#ffe599', highlight: '#fff7db', shade: '#deb750' },
];

export function mountThemeCanvas({
  canvas,
  theme,
  reducedMotion,
  getScrollProgress,
  onInteractiveHit,
}: CanvasEngineOptions): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let rafId = 0;
  let width = window.innerWidth;
  let height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const pointer = { x: width * 0.5, y: height * 0.5, nx: 0, ny: 0, active: false };
  const confetti: ConfettiParticle[] = [];
  const ripples: RippleRing[] = [];

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let seed = 20261225;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // --- CARNIVAL: Interactive Floating Balloons + Wrapped Candies ---
  const balloons = Array.from({ length: 14 }, (_, i) => {
    const pal = BALLOON_PALETTE[i % BALLOON_PALETTE.length];
    return {
      id: i,
      x: (0.08 + rand() * 0.84) * width,
      y: rand() * height,
      vx: 0,
      vy: -(0.22 + rand() * 0.34),
      rx: 22 + rand() * 14,
      ry: 27 + rand() * 16,
      phase: rand() * Math.PI * 2,
      pal,
      poppedTimer: 0,
      kind: i % 4 === 0 ? ('candy' as const) : ('balloon' as const),
      rot: (rand() - 0.5) * 0.6,
    };
  });

  // --- STAR ATLAS: Interactive 3D Starfield + Constellation Weaver ---
  const stars = Array.from({ length: 195 }, (_, idx) => {
    const depth = 0.25 + rand() * 0.95;
    const isMajor = idx < 22;
    return {
      x: rand(),
      y: rand(),
      depth,
      r: isMajor ? 2.1 + rand() * 1.4 : 0.45 + depth * 1.05,
      alpha: isMajor ? 0.88 : 0.2 + rand() * 0.58,
      twinkle: 0.01 + rand() * 0.022,
      phase: rand() * Math.PI * 2,
      isMajor,
      tint:
        idx % 5 === 0
          ? [145, 198, 255]
          : idx % 7 === 0
          ? [196, 182, 255]
          : [232, 240, 255],
    };
  });

  // --- LETTER: Warm afternoon motes ---
  const motes = Array.from({ length: 42 }, () => ({
    x: rand() * width,
    y: rand() * height,
    r: 1 + rand() * 2.2,
    vy: -0.1 - rand() * 0.18,
    vx: -0.08 + rand() * 0.16,
    phase: rand() * Math.PI * 2,
    alpha: 0.1 + rand() * 0.18,
  }));

  // --- MACHINE: Attention lattice ---
  const nodes = Array.from({ length: 30 }, (_, i) => ({
    x: rand(),
    y: rand(),
    vx: -0.00022 + rand() * 0.00044,
    vy: -0.00018 + rand() * 0.00036,
    tag: i % 5 === 0 ? `0x${(24 + i * 9).toString(16).toUpperCase()}` : '',
    pulse: rand() * Math.PI * 2,
  }));

  const spawnConfetti = (x: number, y: number, palette?: string[]) => {
    const colors = palette || ['#ff8fb8', '#ffd166', '#b8f0d8', '#c7a8ff', '#ffffff'];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (rand() - 0.5) * 0.3;
      const spd = 2.2 + rand() * 5.4;
      confetti.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        size: 3 + rand() * 4.5,
        color: colors[i % colors.length],
        alpha: 1,
        rot: rand() * Math.PI * 2,
        vrot: (rand() - 0.5) * 0.25,
        shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'circle',
      });
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
    pointer.ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
    pointer.active = true;
  };

  const onWindowClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    // Don't hijack clicks on buttons, inputs, links, or modals
    if (
      target &&
      target.closest('button, a, input, textarea, select, [role="dialog"], [role="button"]')
    ) {
      return;
    }

    const cx = e.clientX;
    const cy = e.clientY;

    if (theme === 'carnival') {
      // Check if user clicked near a floating balloon or candy (generous hit radius)
      let hit = false;
      for (const b of balloons) {
        if (b.poppedTimer > 0) continue;
        const dist = Math.hypot(cx - b.x, cy - b.y);
        if (dist <= Math.max(b.rx, b.ry) * 1.45) {
          b.poppedTimer = 180;
          spawnConfetti(b.x, b.y, [b.pal.body, b.pal.highlight, '#ffffff', '#ffd166']);
          ripples.push({ x: b.x, y: b.y, r: 8, maxR: 72, alpha: 0.7, color: b.pal.body });
          onInteractiveHit?.({ kind: 'balloon', x: b.x, y: b.y });
          hit = true;
          break;
        }
      }
      if (!hit) {
        // Even clicking empty carnival sky pops a tiny candy sparkle burst!
        spawnConfetti(cx, cy, ['#ff9ec8', '#ffe599', '#d5bcff', '#ffffff']);
        ripples.push({ x: cx, y: cy, r: 4, maxR: 54, alpha: 0.45, color: '#ff9ec8' });
      }
    } else if (theme === 'star-atlas') {
      ripples.push({ x: cx, y: cy, r: 4, maxR: 110, alpha: 0.78, color: '#9cc4ff' });
      ripples.push({ x: cx, y: cy, r: 2, maxR: 62, alpha: 0.55, color: '#ffffff' });
      spawnConfetti(cx, cy, ['#ffffff', '#a6ccff', '#c9b8ff']);
      onInteractiveHit?.({ kind: 'star', x: cx, y: cy });
    } else if (theme === 'machine') {
      ripples.push({ x: cx, y: cy, r: 6, maxR: 96, alpha: 0.5, color: '#ffffff' });
      onInteractiveHit?.({ kind: 'signal', x: cx, y: cy });
    }
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('click', onWindowClick);

  let t = 0;

  const drawCarnival = () => {
    // Clean warm architectural fairground ambient light (zero floating balloons obscuring prose)
    const wash1 = ctx.createRadialGradient(
      width * 0.16,
      height * 0.18,
      20,
      width * 0.16,
      height * 0.18,
      Math.max(width, height) * 0.54
    );
    wash1.addColorStop(0, 'rgba(255, 198, 224, 0.34)');
    wash1.addColorStop(1, 'rgba(255, 245, 250, 0)');
    ctx.fillStyle = wash1;
    ctx.fillRect(0, 0, width, height);

    const wash2 = ctx.createRadialGradient(
      width * 0.86,
      height * 0.8,
      20,
      width * 0.86,
      height * 0.8,
      Math.max(width, height) * 0.48
    );
    wash2.addColorStop(0, 'rgba(214, 194, 255, 0.28)');
    wash2.addColorStop(1, 'rgba(255, 245, 250, 0)');
    ctx.fillStyle = wash2;
    ctx.fillRect(0, 0, width, height);
  };

  const drawStarAtlas = (scrollP: number) => {
    const px = pointer.nx * 24;
    const py = pointer.ny * 18;
    const isMobile = width < 768;
    const cx = width * (isMobile ? 0.66 : 0.72) - px * 0.5;
    const cy = height * (isMobile ? 0.26 : 0.36) - py * 0.45 + scrollP * height * 0.1;
    const baseR = Math.min(width, height) * (isMobile ? 0.22 : 0.26);

    // 1. Deep Cobalt & Indigo Nebula Glow
    const neb = ctx.createRadialGradient(cx, cy, baseR * 0.25, cx, cy, baseR * 3.4);
    neb.addColorStop(0, 'rgba(72, 128, 226, 0.24)');
    neb.addColorStop(0.38, 'rgba(42, 74, 152, 0.12)');
    neb.addColorStop(0.72, 'rgba(20, 34, 78, 0.05)');
    neb.addColorStop(1, 'rgba(3, 6, 16, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, width, height);

    // 2. Rotating Celestial Astrolabe Rings & Coordinate Meridians
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.28 + scrollP * 0.35);

    [0.72, 1.05, 1.48, 2.05].forEach((f, idx) => {
      const r = baseR * f;
      ctx.save();
      ctx.rotate(t * (idx % 2 === 0 ? 0.00025 : -0.00018));
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * (idx === 1 ? 1 : 0.56 + idx * 0.09), 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(154, 198, 255, ${0.15 - idx * 0.026})`;
      ctx.lineWidth = idx === 1 ? 0.9 : 0.65;
      if (idx === 2) ctx.setLineDash([3, 7]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Degree ticks on primary celestial equator
      if (idx === 1) {
        for (let d = 0; d < 36; d++) {
          const a = (d / 36) * Math.PI * 2;
          const len = d % 3 === 0 ? 8 : 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a) * (r + len), Math.sin(a) * (r + len));
          ctx.strokeStyle = 'rgba(182, 214, 255, 0.24)';
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      }
      ctx.restore();
    });
    ctx.restore();

    // 3. Multi-Depth Parallax Stars + Live Cursor Constellation Weaving
    const projected: { x: number; y: number; isMajor: boolean; r: number }[] = [];

    for (const s of stars) {
      const sx = (s.x * width - px * s.depth + width * 2) % width;
      const sy = (s.y * height - py * s.depth - scrollP * 130 * s.depth + height * 4) % height;
      const a = s.alpha * (0.58 + 0.42 * Math.sin(t * s.twinkle + s.phase));

      if (s.isMajor) {
        // Star bloom + tiny 4-point diffraction cross
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 5.2);
        glow.addColorStop(0, `rgba(${s.tint[0]}, ${s.tint[1]}, ${s.tint[2]}, ${a})`);
        glow.addColorStop(0.35, `rgba(${s.tint[0]}, ${s.tint[1]}, ${s.tint[2]}, ${a * 0.26})`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(225, 240, 255, ${a * 0.55})`;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(sx - s.r * 3.2, sy);
        ctx.lineTo(sx + s.r * 3.2, sy);
        ctx.moveTo(sx, sy - s.r * 3.2);
        ctx.lineTo(sx, sy + s.r * 3.2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint[0]}, ${s.tint[1]}, ${s.tint[2]}, ${a})`;
        ctx.fill();
      }

      if (s.depth > 0.55) {
        projected.push({ x: sx, y: sy, isMajor: s.isMajor, r: s.r });
      }
    }

    // 4. Interactive Constellation Filaments around Cursor
    if (pointer.active) {
      const near: { x: number; y: number; dist: number }[] = [];
      for (const p of projected) {
        const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (dist < 175) {
          near.push({ x: p.x, y: p.y, dist });
        }
      }
      ctx.lineWidth = 0.7;
      for (let i = 0; i < near.length && i < 12; i++) {
        const a = near[i];
        const alpha = (1 - a.dist / 175) * 0.42;
        ctx.strokeStyle = `rgba(156, 204, 255, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(a.x, a.y);
        ctx.stroke();

        for (let j = i + 1; j < near.length && j < 12; j++) {
          const b = near[j];
          const pairDist = Math.hypot(a.x - b.x, a.y - b.y);
          if (pairDist < 125) {
            ctx.strokeStyle = `rgba(198, 224, 255, ${(1 - pairDist / 125) * 0.28})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }
  };

  const drawLetter = (scrollP: number) => {
    const shift = Math.sin(t * 0.005) * 35 + scrollP * 90;
    const beam = ctx.createLinearGradient(width * 0.52 - shift, 0, width, height * 0.85);
    beam.addColorStop(0, 'rgba(222, 182, 134, 0.18)');
    beam.addColorStop(0.55, 'rgba(244, 224, 192, 0.07)');
    beam.addColorStop(1, 'rgba(244, 232, 212, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, width, height);

    for (const m of motes) {
      if (!reducedMotion) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(t * 0.008 + m.phase) * 0.14;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = rand() * width;
        }
      }
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(148, 102, 66, ${m.alpha})`;
      ctx.fill();
    }
  };

  const drawMachine = (scrollP: number) => {
    for (const n of nodes) {
      if (!reducedMotion) {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
      }
    }
    ctx.lineWidth = 0.7;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const ax = a.x * width;
      const ay = a.y * height;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const bx = b.x * width;
        const by = b.y * height;
        const dist = Math.hypot(ax - bx, ay - by);
        if (dist < 185) {
          ctx.strokeStyle = `rgba(232, 232, 242, ${(1 - dist / 185) * 0.16})`;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
      const glow = 0.3 + 0.38 * Math.sin(t * 0.022 + a.pulse);
      ctx.fillStyle = `rgba(246, 246, 250, ${glow})`;
      ctx.fillRect(ax - 1.5, ay - 1.5, 3, 3);
      if (a.tag) {
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(190, 190, 205, 0.28)';
        ctx.fillText(a.tag, ax + 7, ay + 3);
      }
    }

    const baseY = height * 0.85;
    for (let wave = 0; wave < 2; wave++) {
      ctx.beginPath();
      const amp = (wave === 0 ? 18 : 9) * (1 + scrollP * 0.4);
      const freq = wave === 0 ? 0.008 : 0.015;
      const speed = wave === 0 ? 0.018 : -0.026;
      for (let x = 0; x <= width; x += 6) {
        const env = Math.sin((x / Math.max(width, 1)) * Math.PI);
        const y =
          baseY +
          Math.sin(x * freq + t * speed + wave * 1.4) * amp * env +
          Math.cos(x * freq * 2.1 - t * 0.012) * (amp * 0.32) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = wave === 0 ? 'rgba(242, 242, 248, 0.24)' : 'rgba(176, 176, 188, 0.14)';
      ctx.lineWidth = wave === 0 ? 1.15 : 0.7;
      ctx.stroke();
    }
  };

  const drawEffects = () => {
    // Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.r += (r.maxR - r.r) * 0.12 + 0.8;
      r.alpha *= 0.92;
      if (r.alpha < 0.02) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Confetti & Star Sparks
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.alpha -= 0.018;
      if (p.alpha <= 0) {
        confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  const renderFrame = () => {
    t += reducedMotion ? 0 : 1;
    ctx.clearRect(0, 0, width, height);
    const scrollP = getScrollProgress();

    if (theme === 'carnival') drawCarnival();
    else if (theme === 'star-atlas') drawStarAtlas(scrollP);
    else if (theme === 'letter') drawLetter(scrollP);
    else drawMachine(scrollP);

    drawEffects();

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  renderFrame();

  return () => {
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('click', onWindowClick);
  };
}
