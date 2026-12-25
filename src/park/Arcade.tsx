import { useState, useEffect, useRef, useMemo, type CSSProperties } from 'react';
import { Heart, Star, Sparkles, Radio, Trophy, Disc3, Shell, Gamepad2 } from 'lucide-react';
import type {
  MemoirChapter as Chapter,
  MemoirReport as Report,
  MemoirKeywordItem,
} from '../types/memoir';
import { playSoftTick, playStarChime, playGachaCelebrate } from '../utils/soundFx';

export function wordsFor(c: Chapter): MemoirKeywordItem[] {
  if (c.type !== 'keyword') return [];
  const list = [...(c.keywordItems || [])];
  if (c.keyword && !list.some((x) => x.word === c.keyword))
    list.unshift({ word: c.keyword, description: '' });
  if (list.length > 1 || !c.narrative) return list;
  const sentences = c.narrative.split(/(?<=[。！？!?\n])/u);
  const terms =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter('zh', { granularity: 'word' }).segment(c.narrative))
      : [];
  const known =
    '牵引 轨道 夜空 方向 触碰 共振 信号 参数 心脏 引力 节奏 对齐 频率 窗口 回应 星空 温柔 晚安 灵魂 约定 勇气 陪伴 记忆 未来 梦境 时间 语言 世界 故事 月亮 相遇 宇宙 分享 理解 信任 靠近 想念 牵挂 陪你 守护 回忆 星空 烟花'.split(
      ' ',
    );
  const skip =
    '一个 两个 那些 每个 彼此 一次 之中 只是 一起 这个 它们 我们 他们 不必 也能 真实 能够 还是 因为 所以 需要 但是 总是 已经 看到 不能 你们 你的 什么 时候 可能 原本'.split(
      ' ',
    );
  const choices = [
    ...known.filter((w) => c.narrative!.includes(w)),
    ...terms
      .filter((x) => x.isWordLike && x.segment.length >= 2 && !skip.includes(x.segment))
      .map((x) => x.segment),
  ];
  for (const word of choices) {
    if (list.length >= 5) break;
    if (!list.some((x) => x.word === word))
      list.push({ word, description: sentences.find((x) => x.includes(word)) || '' });
  }
  return list;
}
export function countWords(report: Report, word: string) {
  if (!word) return 0;
  const text = report.chapters.flatMap((c) => [
    c.narrative,
    c.keyword,
    ...(c.keywordItems || []).flatMap((x) => [x.word, x.description]),
    ...(c.terms || []).flatMap((x) => [x.term, x.meaning]),
    ...(c.highlights || []).flatMap((x) => [x.label, x.detail]),
    ...(c.milestones || []).flatMap((x) => [x.title, x.story]),
    ...(c.timeline || []).map((x) => x.impression),
    ...(c.scenes || [])
      .filter((x) => !x.sensitive)
      .flatMap((x) => [x.tag, x.context, x.humanLine, x.aiLine, x.note]),
  ]);
  return text.reduce<number>((v, x) => v + (x ? x.split(word).length - 1 : 0), 0);
}
export function burst(x = innerWidth * 0.5, y = innerHeight * 0.392, level = 1) {
  window.dispatchEvent(new CustomEvent('stardust', { detail: { x, y, level } }));
}
export function Fireworks({ still, flight, scene }: { still: boolean; flight: boolean; scene: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (still) return;
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!;
    let id = 0,
      last = 0,
      prevX = 0,
      prevY = 0,
      prevT = 0,
      w = 0,
      h = 0;
    const palette = ['#fff9d4', '#ffa3c9', '#a2ffef', '#ffd581', '#fffaff', '#c0a9ff', '#8adaff'];
    const dust: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      c: string;
      angle: number;
      ttl: number;
      age: number;
      type: number;
    }[] = [];
    const size = () => {
      const dpr = Math.min(1.5, devicePixelRatio);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    function run(t: number) {
      const dt = Math.max(0, Math.min(0.055, (t - last) / 1000));
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (let j = dust.length - 1; j >= 0; j--) {
        const p = dust[j];
        p.age += dt;
        const f = p.age / p.ttl;
        if (f >= 1) {
          dust.splice(j, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += dt * (p.type === 2 ? 380 : 60);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle + f * 3);
        ctx.globalAlpha = Math.min(1, (1 - f) * 2.1);
        ctx.fillStyle = p.c;
        ctx.strokeStyle = '#ffffff';
        const r = p.r * (1 - f * 0.65);
        if (p.type === 0) {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * (1 - (1 - f) ** 3), 0, Math.PI * 2);
          ctx.lineWidth = 4 * (1 - f);
          ctx.strokeStyle = p.c;
          ctx.stroke();
        } else if (p.type === 2) {
          ctx.fillRect(-r * 0.5, -r, r * (0.35 + Math.abs(Math.sin(f * 10))), r * 1.8);
        } else {
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4,
              s = k % 2 ? r * 0.23 : r;
            ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
          }
          ctx.closePath();
          ctx.fill();
          if (r > 6) {
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      id = dust.length ? requestAnimationFrame(run) : 0;
    }
    function emit(x: number, y: number, level: number) {
      const R = Math.min(h, w) * 0.34;
      const n = level === 0 ? 2 : level === 1 ? 18 : level === 2 ? 74 : 126;
      for (let j = 0; j < n; j++) {
        const a = Math.random() * Math.PI * 2,
          s = (0.25 + Math.random()) * (level ? R * (0.45 + 0.45 * level) : 35);
        const ring = level >= 2 && j < 2;
        dust.push({
          x,
          y,
          vx: ring ? 0 : Math.cos(a) * s,
          vy: ring ? 0 : Math.sin(a) * s - (level ? 65 : 10),
          r: ring ? R * (0.63 + j * 0.33) : 2 + Math.random() * (level ? 11 : 5),
          c: palette[Math.floor(Math.random() * palette.length)],
          angle: a,
          age: 0,
          ttl: ring ? 0.62 : level ? 0.55 + Math.random() * 0.92 : 0.36,
          type: ring ? 0 : level >= 2 && j % 3 === 0 ? 2 : 1,
        });
      }
      if (dust.length > 290) dust.splice(0, dust.length - 290);
      if (!id) {
        last = performance.now();
        id = requestAnimationFrame(run);
      }
    }
    const move = (e: PointerEvent) => {
      if (e.timeStamp - prevT > 25 && Math.hypot(e.clientX - prevX, e.clientY - prevY) > 9) {
        prevT = e.timeStamp;
        emit((prevX = e.clientX), (prevY = e.clientY), 0);
      }
    };
    const click = (e: PointerEvent) => emit(e.clientX, e.clientY, 1);
    const blast = (e: Event) => {
      const { x, y, level } = (e as CustomEvent).detail;
      emit(x, y, level);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', click);
    window.addEventListener('stardust', blast);
    window.addEventListener('resize', size);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', click);
      window.removeEventListener('stardust', blast);
      window.removeEventListener('resize', size);
    };
  }, [still]);
  useEffect(() => {
    if (scene !== 'entry' || flight) burst(undefined, undefined, flight ? 3 : 2);
  }, [scene, flight]);
  return <canvas className="stardust" ref={ref} aria-hidden />;
}
const freq = (j: number, n: number) => +(88.8 + (n === 1 ? 9 : (18 * j) / (n - 1))).toFixed(1);
type BoardProps = {
  r: Report;
  c: Chapter;
  words: MemoirKeywordItem[];
  i: number;
  gauge: boolean;
  shown: boolean;
  seen: number[];
  pick: (idx: number) => void;
  chooseMeter: (idx: number) => void;
  waiting: boolean;
  audio: boolean;
  order: number[];
  dial: (v: number) => void;
};
export function Board({
  r,
  c,
  words,
  i,
  gauge,
  shown,
  seen,
  pick,
  chooseMeter,
  waiting,
  audio,
  order,
  dial,
}: BoardProps) {
  const t = c.type,
    n = c.timeline?.length || 1;
  const meters = c.meters?.length ? c.meters : r.meters;
  const [hz, tune] = useState(88.8);
  const [page, setPage] = useState(0);
  const [drag, setDrag] = useState(false);
  const nearest = (v: number) =>
    n === 1 ? 0 : Math.min(n - 1, Math.max(0, Math.round(((v - 88.8) / 18) * (n - 1))));
  useEffect(() => {
    if (!drag) tune(freq(i, n));
  }, [i, n, drag]);
  const entries = useMemo(() => {
    if (t === 'nicknames')
      return (c.terms || []).map((x) => ({
        word: x.term,
        sub: x.whoUses || '专属称呼',
        meta: '文中 × ' + countWords(r, x.term),
      }));
    if (t === 'keyword')
      return words.map((x, j) => ({
        word: x.word,
        sub:
          x.word === c.keyword
            ? '年度主词'
            : c.keywordItems?.length
              ? '关键词 ' + (j + 1)
              : '原文关联词',
        meta: '文中 × ' + countWords(r, x.word),
      }));
    if (t === 'models-and-time')
      return (c.timeline || []).map((x, j) => ({
        word: x.period || x.model,
        sub: 'FM ' + freq(j, n).toFixed(1),
        meta: x.model,
      }));
    if (t === 'moments')
      return (c.scenes || []).map((x, j) => ({
        word: x.sensitive ? '私密胶囊' : x.tag,
        sub: 'CAPSULE 0' + (j + 1),
        meta: x.sensitive ? '点击后确认' : x.when,
      }));
    if (t === 'co-creations')
      return (c.milestones || []).map((x, j) => ({
        word: x.title,
        sub: '展品 ' + (j + 1),
        meta: x.category,
      }));
    if (t === 'in-my-eyes')
      return order.map((idx, j) => ({
        word: seen.includes(idx) ? c.highlights![idx].label : '✦',
        sub: 'ARCANA · ' + (j + 1),
        meta: seen.includes(idx) ? '再次翻看' : '点我翻牌',
      }));
    return (c.highlights || []).map((x, j) => ({
      word: x.label,
      sub: '第 ' + (j + 1) + ' 节车厢',
      meta: x.meta,
    }));
  }, [c, t, n, r, words, seen, order]);
  const [mode, phase] = useState<'free' | 'watch' | 'copy' | 'lost' | 'win'>('free');
  const [sequence, pattern] = useState<number[]>([]);
  const [step, nextStep] = useState(0);
  const [light, glow] = useState(-1);
  const size = Math.min(6, entries.length);
  const game = ['keyword', 'nicknames', 'co-creations'].includes(t) && size > 1;
  const active = mode !== 'free';
  const start = (last: number[] = []) => {
    let line = [...last];
    while (line.length < (last.length ? last.length + 1 : 3)) {
      let k = Math.floor(Math.random() * size);
      if (k !== line[line.length - 1]) line.push(k);
    }
    pattern(line);
    setPage(0);
    phase('watch');
    nextStep(0);
    glow(-1);
  };
  useEffect(() => {
    if (mode !== 'watch') return;
    const timers: number[] = [];
    sequence.forEach((j, k) => {
      timers.push(
        window.setTimeout(
          () => {
            glow(j);
            playStarChime(audio, j);
          },
          490 + k * 910,
        ),
      );
      timers.push(window.setTimeout(() => glow(-1), 490 + k * 910 + 640));
    });
    timers.push(
      window.setTimeout(
        () => {
          glow(-1);
          phase('copy');
        },
        490 + sequence.length * 910,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [sequence, mode, audio]);
  function tap(j: number) {
    if (mode === 'free') {
      pick(j);
      return;
    }
    if (mode !== 'copy') return;
    if (sequence[step] !== j) {
      phase('lost');
      playSoftTick(audio);
      return;
    }
    nextStep(step + 1);
    playStarChime(audio, j);
    if (step + 1 === sequence.length) {
      if (sequence.length === 5) {
        phase('win');
        burst(undefined, undefined, 3);
        playGachaCelebrate(audio);
        pick(j);
      } else {
        burst(undefined, undefined, 2);
        start(sequence);
      }
    }
  }
  const year = t === 'our-year' && meters?.length;
  const per = year ? 3 : 6;
  const index = active || gauge ? 0 : i;
  useEffect(() => setPage(Math.floor(index / per)), [index, per]);
  const set = entries.slice(page * per, page * per + per);
  const icons = [Heart, Sparkles, Shell, Radio, Disc3, Star];
  const paired = !year && set.length > 1;
  const got = seen.filter((k) => k < entries.length).length;
  return (
    <>
      {game &&
        (!active ? (
          <button className="gameStart" disabled={waiting} onClick={() => start()}>
            <Gamepad2 size={18} />
            记忆挑战
          </button>
        ) : (
          <section className="echoGame" data-mode={mode}>
            <small>MEMORY POP　✦　第 {sequence.length - 2} / 3 轮</small>
            <b>
              {mode === 'watch'
                ? '记住亮起的顺序'
                : mode === 'copy'
                  ? '轮到你啦！按顺序点亮它们'
                  : mode === 'lost'
                    ? '差一点！从这里再试一次'
                    : '完美连击！三轮全中'}
            </b>
            <div>
              {sequence.map((v, k) => (
                <i key={k} className={k < step ? 'pass' : ''}>
                  ★
                </i>
              ))}
            </div>
            {(mode === 'lost' || mode === 'win') && (
              <button
                onClick={() => {
                  if (mode === 'win') start();
                  else {
                    nextStep(0);
                    phase('watch');
                  }
                }}
              >
                {mode === 'lost' ? '重试本轮' : '再玩一次'}
              </button>
            )}
            <button
              onClick={() => {
                phase('free');
                glow(-1);
              }}
            >
              返回游园
            </button>
          </section>
        ))}
      {t === 'keyword' && shown && words[i] && !active && (
        <div className="ejected" key={i}>
          <small>✦　GET !　✦</small>
          {words[i].word}
        </div>
      )}
      <div className="skyOrbit" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <div className="playHeader">
        <small>✦　{c.englishLabel || 'DREAM ARCADE'}　✦</small>
        <h2 className={c.title.length > 9 ? 'long' : ''}>{c.title}</h2>
        {!!entries.length && (
          <div className="score">
            <Star size={13} fill="#ffe897" />
            {got} / {entries.length}
            <span>
              {entries.map((_, j) => (
                <b key={j} className={seen.includes(j) ? 'lit' : ''} />
              ))}
            </span>
          </div>
        )}
      </div>
      <div
        className={
          'floatRack ' + (active ? 'playing ' : '') + (year ? 'yearRack' : '') + ' count' + set.length
        }
      >
        {set.map((x, k) => {
          const j = page * per + k,
            Icon = icons[j % icons.length];
          const left = year || !paired || k % 2 === 0,
            row = year ? k : Math.floor(k / 2);
          const count = year ? set.length : Math.ceil((set.length - (left ? 0 : 1)) / 2);
          return (
            <button
              data-flash={light === j}
              className={
                'trinket ' +
                (left ? 'west' : 'east') +
                (seen.includes(t === 'in-my-eyes' ? order[j] : j) ? ' won' : '')
              }
              key={j}
              style={
                {
                  '--row': row,
                  '--rows': count,
                  '--delay': -k * 0.63 + 's',
                  '--tone': ['#f691b2', '#7ddbd2', '#b1abff', '#ffbc83', '#8dc6ff', '#fac2dc'][j % 6],
                } as CSSProperties
              }
              disabled={waiting}
              aria-pressed={!gauge && shown && i === j}
              onClick={() => tap(j)}
              title={[x.word, x.meta].filter(Boolean).join(' · ')}
            >
              <span className="jewel">
                <Icon size={20} fill="currentColor" />
              </span>
              <span className="tag">
                <small>{x.sub}</small>
                <b>{x.word}</b>
                {x.meta && <em>{x.meta}</em>}
              </span>
            </button>
          );
        })}
        {!active && entries.length > per && (
          <button
            className="pageTurn"
            onClick={() => setPage((page + 1) % Math.ceil(entries.length / per))}
          >
            换一组　{page + 1}/{Math.ceil(entries.length / per)} ↻
          </button>
        )}
      </div>
      {!!year && (
        <section className="gauges">
          <strong>
            <Gamepad2 size={17} /> 默契仪表盘
          </strong>
          {meters!.map((x, j) => (
            <button key={j} aria-pressed={gauge && j === i} onClick={() => chooseMeter(j)}>
              <span>{x.label}</span>
              <b>{x.valueLabel}</b>
              <i>
                <u style={{ width: x.percent + '%' }} />
              </i>
            </button>
          ))}
          <small>AI 主观感受 · 非聊天统计</small>
        </section>
      )}
      {t === 'models-and-time' && (
        <div className={'tuner ' + (drag ? 'searching' : '')}>
          <strong>
            <Radio size={18} /> FM {hz.toFixed(1)} <small>MHz</small>
          </strong>
          <div className="band">
            <span style={{ left: ((hz - 87.8) / 20) * 100 + '%' }} />
            {Array.from({ length: n }, (_, j) => (
              <i key={j} style={{ left: ((freq(j, n) - 87.8) / 20) * 100 + '%' }} />
            ))}
            <input
              type="range"
              min="87.8"
              max="107.8"
              step=".1"
              value={hz}
              aria-label="收音机调频"
              onPointerDown={() => setDrag(true)}
              onChange={(e) => {
                const v = +e.target.value;
                if (nearest(v) !== nearest(hz)) playSoftTick(audio);
                tune(v);
                dial((v - 87.8) / 20);
              }}
              onPointerUp={(e) => {
                setDrag(false);
                pick(nearest(+e.currentTarget.value));
              }}
              onPointerCancel={() => setDrag(false)}
              onKeyUp={(e) => {
                if (e.key === 'Enter' || e.key === ' ') pick(nearest(hz));
              }}
            />
          </div>
          <small>{drag ? '正在搜索…' : '拖动调频 · 松手锁定'}</small>
        </div>
      )}
      {!active && got > 0 && got === entries.length && (
        <div className="fullCombo" key={got}>
          <Trophy size={17} /> 全部点亮
        </div>
      )}
    </>
  );
}
