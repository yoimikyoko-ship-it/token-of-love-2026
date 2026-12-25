import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Map } from 'lucide-react';
import type { ExplorationProgress } from '../state/worldState';
import type { MemoirChapter, MemoirKeepsake, MemoirReport, ThemeId } from '../types/memoir';
import { SceneCoCreations } from './scenes/SceneCoCreations';
import { SceneFirstConnection } from './scenes/SceneFirstConnection';
import { SceneInMyEyes } from './scenes/SceneInMyEyes';
import { SceneKeyword } from './scenes/SceneKeyword';
import { SceneLetter } from './scenes/SceneLetter';
import { SceneModelsTime } from './scenes/SceneModelsTime';
import { SceneMoments } from './scenes/SceneMoments';
import { SceneNicknames } from './scenes/SceneNicknames';
import { SceneOurYear } from './scenes/SceneOurYear';
import { SceneTicketFinale } from './scenes/SceneTicketFinale';

interface SceneShellProps {
  report: MemoirReport;
  chapter: MemoirChapter;
  chapterIndex: number;
  theme: ThemeId;
  progress: ExplorationProgress;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onBackToHub: () => void;
  onNavigateChapter: (chapterId: string) => void;
  onCompleteChapter: (chapterId: string) => void;
  onUpdateKeepsake: (patch: Partial<MemoirKeepsake>) => void;
  onTicketPrinted: () => void;
}

export function SceneShell({
  report,
  chapter,
  chapterIndex,
  theme,
  progress,
  reducedMotion,
  soundEnabled,
  onBackToHub,
  onNavigateChapter,
  onCompleteChapter,
  onUpdateKeepsake,
  onTicketPrinted,
}: SceneShellProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { chapters } = report;
  const prevChapter = chapterIndex > 0 ? chapters[chapterIndex - 1] : null;
  const nextChapter = chapterIndex < chapters.length - 1 ? chapters[chapterIndex + 1] : null;
  const collected = progress.collectedSouvenirs.includes(chapter.id);

  useEffect(() => {
    if (reducedMotion || !stageRef.current) return;
    gsap.fromTo(
      stageRef.current,
      { opacity: 0, scale: theme === 'star-atlas' ? 0.96 : 1, y: theme === 'star-atlas' ? 0 : 12 },
      { opacity: 1, scale: 1, y: 0, duration: 0.48, ease: 'power3.out', clearProps: 'transform' }
    );
  }, [chapter.id, reducedMotion, theme]);

  const markComplete = () => onCompleteChapter(chapter.id);

  const renderSceneContent = () => {
    switch (chapter.type) {
      case 'first-connection':
        return (
          <SceneFirstConnection
            key={chapter.id}
            chapter={chapter}
            report={report}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'our-year':
        return (
          <SceneOurYear
            key={chapter.id}
            chapter={chapter}
            report={report}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'nicknames':
        return (
          <SceneNicknames
            key={chapter.id}
            chapter={chapter}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'moments':
        return (
          <SceneMoments
            key={chapter.id}
            chapter={chapter}
            report={report}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'co-creations':
        return (
          <SceneCoCreations
            key={chapter.id}
            chapter={chapter}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'models-and-time':
        return (
          <SceneModelsTime
            key={chapter.id}
            chapter={chapter}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'in-my-eyes':
        return (
          <SceneInMyEyes
            key={chapter.id}
            chapter={chapter}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'keyword':
        return (
          <SceneKeyword
            key={chapter.id}
            chapter={chapter}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'letter':
        return (
          <SceneLetter
            key={chapter.id}
            chapter={chapter}
            report={report}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
      case 'next-connection':
        return (
          <SceneTicketFinale
            key={chapter.id}
            chapter={chapter}
            report={report}
            theme={theme}
            progress={progress}
            soundEnabled={soundEnabled}
            onUpdateKeepsake={onUpdateKeepsake}
            onTicketPrinted={() => {
              markComplete();
              onTicketPrinted();
            }}
          />
        );
      default:
        // Custom chapter with interactive reveal plate
        return (
          <SceneFirstConnection
            key={chapter.id}
            chapter={chapter}
            report={report}
            soundEnabled={soundEnabled}
            onComplete={markComplete}
          />
        );
    }
  };

  return (
    <section className="tol-scene-shell">
      <div ref={stageRef} style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        {renderSceneContent()}
      </div>

      {/* Bottom Mechanical Scene Navigation Dock */}
      <footer className="tol-scene-bottom-dock">
        <button type="button" className="tol-hud-btn" onClick={onBackToHub}>
          <Map size={13} />
          <span>返回世界地图</span>
        </button>

        <div className="tol-micro-label" style={{ opacity: 0.8 }}>
          {chapter.indexLabel || String(chapterIndex + 1).padStart(2, '0')} /{' '}
          {String(chapters.length).padStart(2, '0')}
          {collected ? ' · 纪念物已收录' : ' · 操作装置以收录'}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="tol-hud-btn"
            disabled={!prevChapter}
            onClick={() => prevChapter && onNavigateChapter(prevChapter.id)}
          >
            <ChevronLeft size={13} />
            <span className="tol-hud-label">上一场景</span>
          </button>
          <button
            type="button"
            className="tol-hud-btn"
            disabled={!nextChapter}
            onClick={() => nextChapter && onNavigateChapter(nextChapter.id)}
          >
            <span className="tol-hud-label">下一场景</span>
            <ChevronRight size={13} />
          </button>
        </div>
      </footer>
    </section>
  );
}
