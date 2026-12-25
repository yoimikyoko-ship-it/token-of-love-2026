import type { MemoirReport } from '../types/memoir';

export interface ExplorationProgress {
  exploredChapterIds: string[];
  discoveredEggIndices: number[];
  collectedSouvenirs: string[];
  ticketPrinted: boolean;
}

const EMPTY_PROGRESS: ExplorationProgress = {
  exploredChapterIds: [],
  discoveredEggIndices: [],
  collectedSouvenirs: [],
  ticketPrinted: false,
};

export function getReportStorageKey(report: MemoirReport): string {
  const raw = `${report.meta.year}-${report.meta.humanName}-${report.meta.aiName}-${report.isDemo ? 'demo' : 'user'}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return `tol_world_v3_${hash.toString(16)}`;
}

export function loadProgress(report: MemoirReport): ExplorationProgress {
  if (typeof window === 'undefined') return { ...EMPTY_PROGRESS };
  try {
    const raw = window.localStorage.getItem(getReportStorageKey(report));
    if (!raw) return { ...EMPTY_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<ExplorationProgress>;
    return {
      exploredChapterIds: Array.isArray(parsed.exploredChapterIds) ? parsed.exploredChapterIds : [],
      discoveredEggIndices: Array.isArray(parsed.discoveredEggIndices)
        ? parsed.discoveredEggIndices
        : [],
      collectedSouvenirs: Array.isArray(parsed.collectedSouvenirs) ? parsed.collectedSouvenirs : [],
      ticketPrinted: Boolean(parsed.ticketPrinted),
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function saveProgress(report: MemoirReport, progress: ExplorationProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getReportStorageKey(report), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function clearProgress(report: MemoirReport): ExplorationProgress {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(getReportStorageKey(report));
    } catch {
      // ignore
    }
  }
  return { ...EMPTY_PROGRESS };
}

export function addUnique<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr : [...arr, item];
}
