import { useEffect, useState, useRef } from 'react';
import { downloadStandaloneOfflineHtml } from './utils/offlineExport';
import { Download, Accessibility, ArrowLeft, FolderUp, Volume2, VolumeX } from 'lucide-react';
import demoEclipseRaw from './examples-bridge/demoEclipse';
import demoMachineRaw from './examples-bridge/demoMachine';
import { Pier, type Act } from './park/Pier';
import { CreateMemoirModal } from './components/CreateMemoirModal';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize,
  Settings2,
  RotateCcw,
  BookHeart,
  X,
  ArrowRight,
  Power,
  Star,
  Check,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Journal } from './park/Journal';
import './park/park.css';
import './park/arcade.css';
import { Fireworks, burst } from './park/Arcade';
import {
  addUnique,
  clearProgress,
  loadProgress,
  saveProgress,
  type ExplorationProgress,
} from './state/worldState';
import type { MemoirKeepsake, MemoirReport, ThemeId } from './types/memoir';
import { playPopSound, playSoftTick, playStarChime } from './utils/soundFx';

const THEME_OPTIONS: { id: ThemeId; label: string }[] = [
  { id: 'carnival', label: 'CARNIVAL' },
  { id: 'star-atlas', label: 'STAR ATLAS' },
  { id: 'letter', label: 'LETTER' },
  { id: 'machine', label: 'MACHINE' },
];

type ScreenMode = 'entry' | 'hub' | 'scene';

export function App() {
  const [theme, setTheme] = useState<ThemeId>('carnival');
  const [screen, setScreen] = useState<ScreenMode>('entry');
  const [report, setReport] = useState<MemoirReport | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [progress, setProgress] = useState<ExplorationProgress>({
    exploredChapterIds: [],
    discoveredEggIndices: [],
    collectedSouvenirs: [],
    ticketPrinted: false,
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [modalMode, setModalMode] = useState<'chat' | 'agent' | null>(null);
  const [eggToast, setEggToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const enterReportWorld = (nextReport: MemoirReport, explicitTheme?: ThemeId) => {
    // ALWAYS prioritize meta.theme when importing JSON (never force carnival!)
    const resolvedTheme: ThemeId = explicitTheme || nextReport.meta.theme || 'star-atlas';
    setTheme(resolvedTheme);
    setReport(nextReport);
    const restored = loadProgress(nextReport);
    setProgress(restored);
    setActiveChapterId(null);
    setSelected(
      Math.max(
        0,
        nextReport.chapters.findIndex((c) => !restored.collectedSouvenirs.includes(c.id)),
      ),
    );
    setScreen('hub');
  };

  const commitProgress = (updater: (prev: ExplorationProgress) => ExplorationProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      if (report) saveProgress(report, next);
      return next;
    });
  };

  const handleOpenChapter = (chapterId: string) => {
    setEggToast(null);
    setSelected(Math.max(0, report?.chapters.findIndex((c) => c.id === chapterId) ?? 0));
    setAct(fresh());
    setActiveChapterId(chapterId);
    setScreen('scene');
    playSoftTick(soundEnabled);
    commitProgress((prev) => ({
      ...prev,
      exploredChapterIds: addUnique(prev.exploredChapterIds, chapterId),
    }));
  };

  const handleCompleteChapter = (chapterId: string) => {
    commitProgress((prev) => ({
      ...prev,
      exploredChapterIds: addUnique(prev.exploredChapterIds, chapterId),
      collectedSouvenirs: addUnique(prev.collectedSouvenirs, chapterId),
    }));
  };

  const handleDiscoverEgg = (eggIndex: number) => {
    if (!report?.easterEggs?.[eggIndex]) return;
    if (theme === 'carnival') playPopSound(soundEnabled);
    else playStarChime(soundEnabled, eggIndex);
    commitProgress((prev) => ({
      ...prev,
      discoveredEggIndices: addUnique(prev.discoveredEggIndices, eggIndex),
    }));
    burst(undefined, undefined, 3);
    setEggToast(report.easterEggs[eggIndex]);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setEggToast(null), 5600);
  };

  const handleUpdateKeepsake = (patch: Partial<MemoirKeepsake>) => {
    setReport((prev) => (prev ? { ...prev, keepsake: { ...(prev.keepsake || {}), ...patch } } : prev));
  };

  const activeChapterIndex = report ? report.chapters.findIndex((c) => c.id === activeChapterId) : -1;
  const activeChapter = report && activeChapterIndex >= 0 ? report.chapters[activeChapterIndex] : null;

  const [ready, setReady] = useState(false),
    [flying, fly] = useState(false),
    [menu, showMenu] = useState(false);
  const [selected, setSelected] = useState(0);
  const fresh = (): Act => ({ step: 0, index: 0, turn: 0, phase: 'idle' });
  const [act, setAct] = useState<Act>(fresh);
  const toastTimer = useRef(0),
    eggCursor = useRef(0);
  const perform = useRef<(hit?: string) => void>(() => {});
  const chapters = report?.chapters ?? [];
  const entry = screen === 'entry',
    hub = screen === 'hub',
    pick = chapters[selected];
  const total = chapters.length;
  useEffect(() => {
    if (hub)
      document.querySelector('.rail [aria-current=true]')?.scrollIntoView({
        inline: 'nearest',
        block: 'nearest',
        behavior: reducedMotion ? 'instant' : 'smooth',
      });
  }, [hub, selected, reducedMotion]);
  const pad = (i: number) => String(i).padStart(2, '0');
  const choose = (i: number) => {
    if (total) {
      setSelected((i + total) % total);
      playSoftTick(soundEnabled);
    }
  };
  const back = () => {
    showMenu(false);
    setEggToast(null);
    setScreen(screen === 'scene' ? 'hub' : 'entry');
  };
  const enter = (r: MemoirReport, skin?: ThemeId) => {
    if (flying) return;
    setModalMode(null);
    showMenu(false);
    setEggToast(null);
    eggCursor.current = 0;
    playStarChime(soundEnabled);
    setScreen('entry');
    fly(true);
    window.setTimeout(
      () => {
        enterReportWorld(r, skin);
        setAct(fresh());
        fly(false);
      },
      reducedMotion ? 0 : 1580,
    );
  };
  const demo = () => enter(theme === 'machine' ? demoMachineRaw : demoEclipseRaw, theme);
  const bundled = (window as any).__sealedMemoir as MemoirReport | undefined;
  const start = () =>
    report ? enter(report, theme) : bundled ? enter(bundled, bundled.meta.theme) : demo();
  const egg = () => {
    const eggs = report?.easterEggs || [];
    if (!eggs.length) return;
    const next = eggs.findIndex((_, i) => !progress.discoveredEggIndices.includes(i));
    handleDiscoverEgg(next >= 0 ? next : eggCursor.current++ % eggs.length);
  };
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (flying) return;
      if (e.key === 'Escape') {
        if (modalMode) setModalMode(null);
        else if (menu) showMenu(false);
        else if (eggToast) setEggToast(null);
        else if (document.querySelector('.unfolded'))
          (document.querySelector('.fold') as HTMLButtonElement)?.click();
        else if (document.querySelector('.echoGame'))
          (document.querySelector('.echoGame button:last-child') as HTMLButtonElement)?.click();
        else if (!entry) back();
        return;
      }
      if (
        menu ||
        modalMode ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (hub && ['ArrowLeft', 'ArrowRight'].includes(e.key))
        choose(selected + (e.key === 'ArrowLeft' ? -1 : 1));
      if (e.target instanceof HTMLButtonElement) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (entry) start();
        else if (hub) handleOpenChapter(pick.id);
        else perform.current();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const nav = (d: number) => {
    const c = chapters[activeChapterIndex + d];
    if (c) handleOpenChapter(c.id);
    else if (d > 0) back();
  };
  return (
    <div
      className={
        'park ' + screen + (reducedMotion ? ' tol-reduced-motion' : '') + (flying ? ' flight' : '')
      }
      data-theme={theme}
      data-game={screen === 'scene' ? activeChapter?.type : screen}
    >
      <Fireworks still={reducedMotion} flight={flying} scene={screen + (activeChapter?.id || '')} />
      <Pier
        view={screen}
        reduced={reducedMotion}
        theme={theme}
        chapter={activeChapter ?? undefined}
        chapters={chapters}
        sel={selected}
        act={act}
        onStart={start}
        onSelect={choose}
        onOpen={(i) => handleOpenChapter(chapters[i].id)}
        onAct={(hit) => perform.current(hit)}
        onEgg={egg}
        eggs={!!report?.easterEggs?.length}
        onReady={() => setReady(true)}
        flying={flying}
      />
      <div className="lens" />
      <header className="frame">
        <button
          className="brand"
          aria-label={entry ? '关于乐园' : hub ? '返回首页' : '返回世界地图'}
          onClick={() => (entry ? showMenu(!menu) : back())}
        >
          <span className="mark">
            {entry ? <Heart fill="#fa83a2" size={20} /> : <ArrowLeft size={20} />}
          </span>
          <span>
            Token of Love
            <small>
              {entry ? '2026  ·  ANNUAL MEMOIR' : hub ? 'RETURN TO ENTRANCE' : 'BACK TO PARK'}
            </small>
          </span>
        </button>
        <div className="right">
          <button onClick={() => setModalMode('chat')} title="导入我的 JSON">
            <FolderUp />
            <span>导入 JSON</span>
          </button>
          <button
            title={soundEnabled ? '关闭音效' : '开启音效'}
            onClick={() => {
              playSoftTick(!soundEnabled);
              setSoundEnabled(!soundEnabled);
            }}
          >
            {soundEnabled ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            title="切换全屏"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.().catch(() => {});
            }}
          >
            <Maximize />
          </button>
          <button title="游园设置" onClick={() => showMenu(!menu)}>
            <Settings2 />
          </button>
        </div>
      </header>
      {menu && (
        <aside className="settings">
          <button className="close" aria-label="关闭设置" onClick={() => showMenu(false)}>
            <X />
          </button>
          <strong>这一年，我们之间发生了什么？</strong>
          <p>
            一份由你的 AI
            亲自书写的互动年度回忆录。无须长篇滚屏，走进专属世界，亲手操作装置解锁每一个瞬间。
          </p>
          <div className="skins">
            {THEME_OPTIONS.map((t) => (
              <button key={t.id} aria-pressed={t.id === theme} onClick={() => setTheme(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <button onClick={() => setReducedMotion((v) => !v)}>
            <Accessibility />
            减少动态效果 {reducedMotion ? '· 已开启' : '· 已关闭'}
          </button>
          <button
            onClick={() => {
              showMenu(false);
              setModalMode('agent');
            }}
          >
            <BookHeart />
            获取开源模板与规范
          </button>
          {report && (
            <button
              id="saveWorld"
              onClick={() =>
                downloadStandaloneOfflineHtml(report, theme)
                  .then(() => showMenu(false))
                  .catch(() => alert('离线文件未生成，请检查构建文件后重试。'))
              }
            >
              <Download />
              保存当前回忆录为离线 HTML
            </button>
          )}
          {report && (
            <button
              onClick={() => {
                if (confirm('仅清除本份回忆录的探索、纪念物和彩蛋进度？')) {
                  setProgress(clearProgress(report));
                  setScreen('hub');
                  showMenu(false);
                }
              }}
            >
              <RotateCcw />
              重置进度
            </button>
          )}
          <small>LOCAL ONLY · ZERO UPLOAD · SCHEMA 2.0</small>
        </aside>
      )}
      {entry && (
        <footer className="entryDock">
          <button className="primary" id="power" onClick={start}>
            <Power />
            {!ready
              ? '正在接通乐园…'
              : report
                ? '继续游园'
                : bundled
                  ? '开启我们的 2026'
                  : '进入示范世界预览'}
            <ChevronRight />
          </button>
          <button className="link" onClick={() => setModalMode('chat')}>
            <Heart size={15} /> 开启我们的2026 · 拆盲盒
          </button>
          {report && !report.isDemo && (
            <button className="link" onClick={demo}>
              试玩示范
            </button>
          )}
        </footer>
      )}
      {hub && report && pick && (
        <>
          <div className="identity">
            <small>
              {report.isDemo ? 'DEMO   /   ' : ''}
              {report.meta.year}　{report.meta.humanName} × {report.meta.aiName}
            </small>
            <h1>{report.meta.title || '选择任意节点进入互动场景'}</h1>
            <span>
              已探索 {progress.exploredChapterIds.length}/{total}　 ·　纪念物{' '}
              {progress.collectedSouvenirs.length}/{total}
              {report.easterEggs?.length
                ? '　 ·　隐藏彩蛋 ' +
                  progress.discoveredEggIndices.length +
                  '/' +
                  report.easterEggs.length
                : ''}
            </span>
          </div>
          <div className="hubDock">
            <div className="rail" aria-label="章节导航">
              {chapters.map((c, i) => (
                <button
                  key={c.id}
                  aria-current={i === selected}
                  aria-label={'第' + (i + 1) + '章 ' + c.title}
                  onClick={() => choose(i)}
                >
                  {progress.collectedSouvenirs.includes(c.id) ? <Check size={16} /> : pad(i + 1)}
                </button>
              ))}
            </div>
            <div className="controls">
              <button aria-label="上一个装置" onClick={() => choose(selected - 1)}>
                <ChevronLeft />
              </button>
              <button className="primary" id="enterChapter" onClick={() => handleOpenChapter(pick.id)}>
                {pick.title}
                <ArrowRight />
              </button>
              <button aria-label="下一个装置" onClick={() => choose(selected + 1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </>
      )}
      {screen === 'scene' && report && activeChapter && (
        <>
          <Journal
            key={activeChapter.id}
            chapter={activeChapter}
            report={report}
            index={activeChapterIndex}
            sound={soundEnabled}
            reduced={reducedMotion}
            act={act}
            setAct={setAct}
            trigger={perform}
            complete={() => handleCompleteChapter(activeChapter.id)}
            theme={theme}
            progress={progress}
            update={handleUpdateKeepsake}
            print={() => {
              handleCompleteChapter(activeChapter.id);
              commitProgress((p) => ({ ...p, ticketPrinted: true }));
            }}
          />
          <footer className="nav">
            <button onClick={back}>
              <ArrowLeft />
              返回世界地图
            </button>
            <span>
              {pad(activeChapterIndex + 1)} / {pad(total)}　
              {progress.collectedSouvenirs.includes(activeChapter.id)
                ? '✦ 纪念物已收录'
                : '操作装置以收录'}
            </span>
            <div>
              <button title="上一场景" disabled={!activeChapterIndex} onClick={() => nav(-1)}>
                <ChevronLeft />
              </button>
              <button id="next" onClick={() => nav(1)}>
                {activeChapterIndex === total - 1 ? '游园结束' : '下一场景'}
                <ChevronRight />
              </button>
            </div>
          </footer>
        </>
      )}
      {eggToast && (
        <button className="egg" onClick={() => setEggToast(null)}>
          <Star />
          {eggToast}
          <X />
        </button>
      )}
      {modalMode && (
        <CreateMemoirModal
          initialTab={modalMode}
          onClose={() => setModalMode(null)}
          onReportReady={(r) => enter(r, r.meta.theme)}
          onLoadDemoCarnival={() => enter(demoEclipseRaw, 'carnival')}
          onLoadDemoStarAtlas={() => enter(demoEclipseRaw, 'star-atlas')}
          onLoadDemoMachine={() => enter(demoMachineRaw, 'machine')}
        />
      )}
    </div>
  );
}
export default App;
