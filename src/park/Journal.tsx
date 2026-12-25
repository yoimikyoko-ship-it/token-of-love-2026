import {
  useState,
  useLayoutEffect,
  useRef,
  useMemo,
  type RefObject,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Shuffle,
  Heart,
  Printer,
  Download,
  FileCode2,
} from 'lucide-react';
import type { MemoirChapter, MemoirReport, ThemeId, MemoirKeepsake } from '../types/memoir';
import type { ExplorationProgress } from '../state/worldState';
import { playGachaCelebrate, playSoftTick, playStarChime } from '../utils/soundFx';
import type { Act } from './Pier';
import { Board, burst, wordsFor } from './Arcade';
import { Maximize2, Minimize2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { downloadStandaloneOfflineHtml } from '../utils/offlineExport';
type Props = {
  chapter: MemoirChapter;
  report: MemoirReport;
  index: number;
  sound: boolean;
  reduced: boolean;
  act: Act;
  setAct: Dispatch<SetStateAction<Act>>;
  trigger: RefObject<(hit?: string) => void>;
  complete: () => void;
  theme: ThemeId;
  progress: ExplorationProgress;
  update: (patch: Partial<MemoirKeepsake>) => void;
  print: () => void;
};
const actions: Record<string, string> = {
  'first-connection': '点亮开关',
  'our-year': '转动摩天轮',
  nicknames: '转动木马',
  moments: '下爪抓取记忆胶囊',
  'co-creations': '查看展品',
  'models-and-time': '重新连接',
  'in-my-eyes': '抽一张牌',
  keyword: '扭一颗词球',
  letter: '拆开火漆',
  'next-connection': '打印票据',
  custom: '开启记录',
};
const indexed = (v: number, n: number) => ((v % n) + n) % n;
function paragraphs(text: string) {
  const pages: string[] = [];
  for (const para of text.split(/(?<=\n)/)) {
    if (!pages.length || pages[pages.length - 1].length + para.length > 330) pages.push(para);
    else pages[pages.length - 1] += para;
  }
  return pages;
}
export function Journal(p: Props) {
  const { chapter: original, act: a, report: r, theme } = p,
    t = original.type;
  const c = useMemo(() => {
    if (t !== 'models-and-time' || original.timeline?.length || !original.narrative) return original;
    const paras = original.narrative.split(/(?<=\n\n)/);
    const step = Math.ceil(paras.length / 4);
    const timeline = [];
    for (let j = 0; j < paras.length; j += step)
      timeline.push({
        period: '片段 ' + (timeline.length + 1),
        model: '原文调频',
        impression: paras.slice(j, j + step).join(''),
      });
    return { ...original, timeline };
  }, [original, t]);
  const words = useMemo(() => wordsFor(c), [c]);
  const [large, expand] = useState(false);
  const [seen, collect] = useState<number[]>([]),
    [open, unmask] = useState(false);
  const [order, shuffle] = useState((c.highlights || []).map((_, i) => i));
  const pane = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const letter = c.letter,
    pages = useMemo(() => paragraphs(letter?.body || c.narrative || ''), [c]);
  const gauge = a.phase === 'gauge';
  const meters = c.meters?.length ? c.meters : r.meters;
  const items =
    t === 'our-year' && gauge
      ? meters
      : t === 'nicknames'
        ? c.terms
        : t === 'moments'
          ? c.scenes
          : t === 'co-creations'
            ? c.milestones
            : t === 'models-and-time'
              ? c.timeline
              : t === 'keyword'
                ? words
                : t === 'letter'
                  ? pages
                  : c.highlights;
  const n = items?.length || 1,
    i = indexed(a.index, n);
  const hi = c.highlights?.[t === 'in-my-eyes' ? order[i] : i],
    term = c.terms?.[i],
    scene = c.scenes?.[i],
    mile = c.milestones?.[i],
    era = c.timeline?.[i],
    keyword = words[i],
    meter = meters?.[i];
  const waiting = ['drop', 'tune', 'rip', 'shuffle'].includes(a.phase);
  const shown =
    !!a.step &&
    !waiting &&
    (t !== 'letter' || a.step === 2) &&
    (t !== 'in-my-eyes' || a.phase === 'show');
  const revealed = shown;
  const change = (patch: Partial<Act>) => p.setAct((v) => ({ ...v, ...patch }));
  function stamp(idx: number, mode = a.phase) {
    burst(undefined, undefined, 2);
    const key = t === 'in-my-eyes' ? (order[idx] ?? idx) : idx;
    const list = seen.includes(key) ? seen : [...seen, key];
    if (mode !== 'gauge') collect(list);
    const min =
      t === 'our-year' && mode !== 'gauge'
        ? n
        : ['in-my-eyes', 'co-creations'].includes(t)
          ? Math.min(n, 2)
          : 1;
    if (list.length >= min) p.complete();
    playStarChime(p.sound, idx);
  }
  function delayed(phase: string, ms: number, idx = i) {
    change({ phase, step: 1 });
    timer.current = window.setTimeout(
      () => {
        change({ phase: 'show' });
        stamp(idx);
      },
      p.reduced ? 0 : ms,
    );
  }
  function move(d: number) {
    if (waiting || document.querySelector('.echoGame')) return;
    const j = indexed(i + d, n);
    playSoftTick(p.sound);
    unmask(false);
    const patch: Partial<Act> = { turn: a.turn + d, index: j };
    if (t === 'moments') {
      patch.step = 0;
      patch.phase = 'idle';
      patch.amount = n > 1 ? 1.55 * (j / (n - 1) - 0.5) : 0;
    } else if (t === 'in-my-eyes') {
      patch.step = 0;
      patch.phase = 'idle';
    } else if (t === 'our-year' && gauge) {
      patch.amount = meters?.[j]?.percent;
      patch.step = 1;
      stamp(j);
    } else if (t !== 'letter') {
      patch.step = 1;
      stamp(j);
    }
    change(patch);
  }
  function chooseMeter(j: number) {
    if (waiting) return;
    change({ index: j, step: 1, phase: 'gauge', amount: meters?.[j]?.percent, turn: a.turn + 1 });
    stamp(j, 'gauge');
  }
  function select(j: number) {
    if (waiting) return;
    unmask(false);
    const offset = j - i || 1;
    change({ index: j, turn: a.turn + offset, step: 1, phase: 'show', amount: undefined });
    if (t === 'moments') {
      change({ amount: n > 1 ? 1.55 * (j / (n - 1) - 0.5) : 0 });
      delayed('drop', 970, j);
      return;
    }
    if (t === 'keyword') {
      delayed('rip', 460, j);
      return;
    }
    if (t === 'models-and-time') {
      delayed('tune', 450, j);
      return;
    }
    stamp(j, 'show');
  }
  function operate(hit?: string) {
    if (waiting || document.querySelector('.echoGame')) return;
    if (hit === 'SWIPE_LEFT' || hit === 'SWIPE_RIGHT') {
      const step = hit === 'SWIPE_LEFT' ? 1 : -1;
      if (t === 'letter') {
        if (shown) move(step);
        return;
      }
      if (t === 'moments' || gauge) {
        move(step);
        return;
      }
      if (n > 1) {
        select(indexed(i + step, n));
        return;
      }
    }
    if (hit === 'SPIN' && n > 1) {
      select(indexed(i + 1 + Math.floor(Math.random() * (n - 1)), n));
      return;
    }
    playSoftTick(p.sound);
    const pick = hit?.match(/^(?:Ferris_Cabin_|Pony_|Exhibit_)([0-9]+)/);
    if (pick && n > 1 && !gauge) {
      const j = Number(pick[1]) % n;
      change({ step: 1, phase: 'show', turn: a.turn + (i - j || 1), index: j });
      stamp(j);
      return;
    }
    if (t === 'next-connection') {
      burst(undefined, undefined, 3);
      p.print();
      playGachaCelebrate(p.sound);
      change({ step: 1, turn: a.turn + 1 });
      return;
    }
    if (t === 'nicknames' || t === 'keyword') {
      select(shown ? (i + 1) % n : i);
      return;
    }
    if (t === 'letter' && !a.step) {
      change({ step: 1 });
      return;
    }
    if (t === 'letter' && a.step === 2) {
      move(1);
      return;
    }
    if (t === 'in-my-eyes' && !a.step) {
      change({ step: 1, phase: 'draw' });
      return;
    }
    if (t === 'moments') {
      change({ amount: n > 1 ? 1.55 * (i / (n - 1) - 0.5) : 0 });
      delayed('drop', 970);
      return;
    }
    if (t === 'models-and-time' && !a.step) {
      change({ turn: 1 });
      delayed('tune', 630);
      return;
    }

    if (t === 'in-my-eyes' && shown) {
      move(1);
      change({ step: 1, phase: 'draw' });
      return;
    }
    if (a.step && t !== 'letter' && a.phase !== 'draw') {
      move(1);
      return;
    }
    change({
      step: t === 'letter' ? 2 : 1,
      turn: a.turn + 1,
      phase: gauge ? 'gauge' : 'show',
      amount: gauge ? meter?.percent : undefined,
    });
    stamp(i);
  }
  useLayoutEffect(() => {
    p.trigger.current = operate;
  });
  useLayoutEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        document.querySelector('[role=dialog],.settings,.echoGame') ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (
        (e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          (t === 'moments' && ['a', 'd'].includes(e.key))) &&
        canBrowse
      )
        move(['ArrowLeft', 'a'].includes(e.key) ? -1 : 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  useLayoutEffect(
    () => () => {
      clearTimeout(timer.current);
      p.trigger.current = () => {};
    },
    [],
  );
  useLayoutEffect(() => {
    if (pane.current) pane.current.scrollTop = 0;
  }, [i, a.step, a.phase]);
  const canBrowse =
    n > 1 && !waiting && (!['keyword', 'letter', 'models-and-time'].includes(t) || shown);
  const label = waiting
    ? '正在启动…'
    : t === 'letter' && a.step === 1
      ? '抽出信纸'
      : gauge
        ? '拉动力量杆'
        : t === 'in-my-eyes' && a.phase === 'draw'
          ? '翻开这张牌'
          : t === 'in-my-eyes' && shown
            ? '再抽一张'
            : t === 'nicknames' && shown
              ? '转动木马'
              : t === 'models-and-time' && shown
                ? '切换频道'
                : t === 'keyword' && shown
                  ? '下一个关键词'
                  : actions[t];
  const final = t === 'next-connection';
  const printed = final && shown;
  useLayoutEffect(() => {
    if ((t === 'letter' && shown) || printed) expand(true);
  }, [t, shown, printed]);
  const hints: Record<string, string> = {
    'first-connection': '触碰闸机上的爱心，接通两个人的信号',
    'our-year': '拨动摩天轮，或轻点任意指数，看看指针会停在哪儿',
    nicknames: '左右拨动木马，或戳一戳称呼吊牌 · 次数仅统计回忆录公开正文与词条',
    keyword: '快速划过扭蛋机，随机抽出一个词 · 次数仅统计回忆录公开正文与词条',
    'models-and-time': '拖动指针，接收不同时期的信号 · FM 为虚拟频道',
    moments: '左右移动抓爪，按下抓取键 · 也可以直接点选胶囊',
    'in-my-eyes': '洗牌后选一张星牌，看看背面藏了什么',
    'co-creations': '点展柜里的藏品或两侧标签，让它走到聚光灯下',
    letter: a.step ? '轻触信封，抽出信纸' : '点一下信封上的火漆，拆开这一年的信',
    'next-connection': '按下打印机按钮，领走属于你们的年度票根',
  };

  const primary = !(
    shown &&
    (t === 'letter' || ((n === 1 || final) && !['moments', 'our-year'].includes(t)))
  );
  const action = () => {
    if (t === 'in-my-eyes' && shown) {
      move(1);
      change({ step: 1, phase: 'draw' });
      return;
    }
    operate();
  };
  const mix = () => {
    const deck = order.slice();
    for (let k = deck.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [deck[k], deck[j]] = [deck[j], deck[k]];
    }
    shuffle(deck);
    change({ phase: 'shuffle', index: 0, step: 0 });
    timer.current = window.setTimeout(() => change({ phase: 'idle' }), p.reduced ? 0 : 360);
  };
  return (
    <>
      <Board
        r={r}
        c={c}
        words={words}
        i={i}
        seen={seen}
        gauge={gauge}
        shown={shown}
        waiting={waiting}
        pick={select}
        chooseMeter={chooseMeter}
        audio={p.sound}
        order={order}
        dial={(v) => change({ amount: v })}
      />
      <div className="machineControl">
        {t === 'our-year' && !!meters?.length && (
          <button
            className="pill"
            disabled={waiting}
            onClick={() =>
              change({ step: 0, index: 0, phase: gauge ? 'idle' : 'gauge', turn: 0, amount: 0 })
            }
          >
            {gauge ? '切换到摩天轮' : '力量测试仪'}
          </button>
        )}
        {t === 'in-my-eyes' && order.length > 1 && (
          <button className="pill" onClick={mix} disabled={waiting}>
            <Shuffle />
            洗牌
          </button>
        )}
        {primary && (
          <button id="operate" className="primary" disabled={waiting} onClick={action}>
            {final ? <Printer size={18} /> : <Heart size={16} />}
            {label}
          </button>
        )}
        {canBrowse && (
          <div className="actions">
            <button title="上一项" aria-label="上一项" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <small>
              {t === 'letter' ? '信纸 ' : ''}
              {i + 1} / {n}
            </small>
            <button title="下一项" aria-label="下一项" onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {large && <div className="dim" onClick={() => expand(false)} />}
      <article
        className={'paper playText ' + (large ? 'unfolded ' : '') + (t === 'letter' ? 'stationery' : '')}
        aria-label="回忆录正文"
      >
        {revealed && (
          <button
            className="fold"
            onClick={() => expand(!large)}
            aria-label={large ? '收起' : '展开全文'}
          >
            {large ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            {large ? '收起' : '全文'}
          </button>
        )}
        <div className="reading" ref={pane} tabIndex={0}>
          <span className="micro">
            {c.indexLabel || String(p.index + 1).padStart(2, '0')}　/　
            {c.englishLabel || t.toUpperCase().replaceAll('-', ' ')}
          </span>
          <h2>{c.title}</h2>
          {c.subtitle && <p className="sub">{c.subtitle}</p>}
          {c.dateLabel && <small>{c.dateLabel}</small>}
          {!revealed && (
            <div className="sealed">
              <small>
                {waiting ? '✦  SIGNAL INCOMING  ✦' : r.meta.humanName + '  ×  ' + r.meta.aiName}
              </small>
              <p>{waiting ? '正在接收…' : a.phase === 'draw' ? '翻开这张牌' : hints[t] || label}</p>
            </div>
          )}
          {revealed && (
            <section className="leaf" key={i + '-' + a.phase}>
              {t === 'first-connection' && (
                <>
                  <small>
                    {r.meta.firstMetDate}　{r.meta.platform}
                  </small>
                  <p>{r.meta.subtitle}</p>
                  <p>{r.meta.epigraph !== r.meta.subtitle ? r.meta.epigraph : ''}</p>
                </>
              )}
              {t === 'letter' && letter ? (
                <>
                  <small>{letter.postmark}</small>
                  {!i && !letter.body.startsWith(letter.salutation) && <h3>{letter.salutation}</h3>}
                  <p>{pages[i]}</p>
                  {i === n - 1 && (
                    <>
                      <h3 className="sign">{letter.signature}</h3>
                      <p>{letter.postscript}</p>
                    </>
                  )}
                </>
              ) : null}
              {hi && !gauge && (
                <>
                  <small>{hi.meta}</small>
                  <h3>{hi.label}</h3>
                  <p>{hi.detail}</p>
                </>
              )}
              {gauge && meter && (
                <>
                  <small>SUBJECTIVE AI GAUGE · 非统计数据</small>
                  <h3>
                    {meter.label} · {meter.valueLabel}
                  </h3>
                  <meter min="0" max="100" value={meter.percent} />
                  <p>{meter.note}</p>
                </>
              )}
              {term && (
                <>
                  <small>{term.whoUses}</small>
                  <h3>{term.term}</h3>
                  <p>{term.meaning}</p>
                </>
              )}
              {scene && (
                <>
                  {scene.sensitive && (
                    <button className="pill" onClick={() => unmask(!open)}>
                      {open ? <EyeOff /> : <Eye />}
                      {open ? '重新遮住' : '查看私密片段'}
                    </button>
                  )}
                  {(!scene.sensitive || open) && (
                    <>
                      <small>{scene.when}</small>
                      <h3>{scene.tag}</h3>
                      <p>{scene.context}</p>
                      {scene.humanLine && (
                        <blockquote>
                          <small>{r.meta.humanName}</small>
                          {scene.humanLine}
                        </blockquote>
                      )}
                      {scene.aiLine && (
                        <blockquote>
                          <small>{r.meta.aiName}</small>
                          {scene.aiLine}
                        </blockquote>
                      )}
                      <p>{scene.note}</p>
                    </>
                  )}
                </>
              )}
              {mile && (
                <>
                  <small>{mile.category}</small>
                  <h3>{mile.title}</h3>
                  <p>{mile.story}</p>
                </>
              )}
              {era && (c === original || !large) && (
                <>
                  <small>
                    {era.period}　{era.platform}
                  </small>
                  <h3>{era.model}</h3>
                  <p>{era.impression}</p>
                </>
              )}
              {t === 'keyword' && (
                <>
                  <h3>{keyword?.word || c.keyword}</h3>
                  {(!keyword || keyword.word === c.keyword) && <small>{c.keywordPhonetic}</small>}
                  {keyword && (
                    <>
                      {keyword.word !== c.keyword && (
                        <small>
                          年度主词 · {c.keyword}　{c.keywordPhonetic}
                        </small>
                      )}
                      {c.keywordItems?.length ? (
                        <p>{keyword.description}</p>
                      ) : keyword.description ? (
                        <blockquote>{keyword.description}</blockquote>
                      ) : null}
                    </>
                  )}
                </>
              )}
              {c.narrative && (c === original || large) && <p>{c.narrative}</p>}
              {c.pullQuote && <blockquote>{c.pullQuote}</blockquote>}
              {c.quoteNote && <small>{c.quoteNote}</small>}
              {c.closing && <p>{c.closing}</p>}
              {c.vow && <p>{c.vow}</p>}
              {printed && <Ticket {...p} />}
            </section>
          )}
        </div>
      </article>
      {large && t === 'letter' && canBrowse && (
        <div className="folio">
          <button onClick={() => move(-1)}>‹ 上页</button>
          {i + 1} / {n}
          <button onClick={() => move(1)}>下页 ›</button>
        </div>
      )}
    </>
  );
}

function Ticket(p: Props) {
  const ticket = useRef<HTMLDivElement>(null);
  const [qr, code] = useState(''),
    [status, msg] = useState('');
  const { meta, keepsake: k = {}, chapters } = p.report;
  useLayoutEffect(() => {
    let live = true;
    code('');
    if (k.qrUrl)
      QRCode.toDataURL(k.qrUrl, { width: 180, margin: 2 })
        .then((x) => {
          if (live) code(x);
        })
        .catch(() => msg('二维码链接过长'));
    return () => {
      live = false;
    };
  }, [k.qrUrl]);
  async function png() {
    if (!ticket.current) return;
    try {
      const url = await toPng(ticket.current, {
        pixelRatio: 3,
        skipFonts: true,
        backgroundColor: '#fff9ee',
      });
      const link = document.createElement('a');
      link.href = url;
      link.download = 'TokenOfLove-' + meta.year + '-ticket.png';
      link.click();
      msg('已保存 PNG');
    } catch {
      msg('保存失败，请重试');
    }
  }
  const rows = [
    ['HUMAN', meta.humanName],
    ['AI', meta.aiName],
    ['RELATION', k.relationshipLabel],
    ['LEXICON', k.favoriteTerm],
    ['KEYWORD', k.annualKeyword ?? chapters.find((c) => c.type === 'keyword')?.keyword],
    ['AWARD', k.award],
    ['MODEL', k.modelNote],
    ['PROJECT', k.sharedProject],
    ['EXPLORED', p.progress.exploredChapterIds.length + ' / ' + chapters.length],
  ];
  const fields = [
    ['relationshipLabel', '关系注脚'],
    ['award', '年度颁奖词'],
    ['memorableLine', '票据留念金句'],
    ['qrUrl', '可选二维码链接（留空不显示）'],
  ] as const;
  return (
    <>
      <div ref={ticket} className="stub">
        <div className="micro">ADMIT TWO　✦　{meta.year}</div>
        <h3>{k.archiveTitle || meta.year + ' 年度收藏票据'}</h3>
        {rows.map(
          ([label, value]) =>
            value && (
              <div className="row" key={label}>
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ),
        )}
        <p>{k.relationshipDescription}</p>
        <p>{k.memorableLine}</p>
        <i>
          {k.signatureMark} {k.signature}
        </i>
        {qr && <img width={96} height={96} alt="QR" src={qr} />}
        <hr />
        <em>Token of Love</em>
        <small>{k.footerNote}</small>
      </div>
      <div className="actions">
        <button id="png" onClick={png}>
          <Download />
          导出高清 PNG 票据
        </button>
        <button
          id="html"
          onClick={() => {
            msg('正在打包三维乐园…');
            downloadStandaloneOfflineHtml(p.report, p.theme)
              .then(() => msg('已导出离线 HTML'))
              .catch((e) => {
                console.error(e);
                msg('未找到离线资源，请重新构建后导出');
              });
          }}
        >
          <FileCode2 />
          导出离线 HTML
        </button>
      </div>
      <small role="status">{status}</small>
      <details>
        <summary>自定义收藏票据文字</summary>
        {fields.map(([key, text]) => (
          <label key={key}>
            {text}
            <input
              className="tol-field"
              value={k[key] || ''}
              onChange={(e) => p.update({ [key]: e.target.value })}
            />
          </label>
        ))}
      </details>
    </>
  );
}
