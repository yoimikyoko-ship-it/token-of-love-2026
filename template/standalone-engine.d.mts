import type { MemoirReport, ThemeId } from '../src/types/memoir';

export function compileStandaloneHtml(options: {
  report: MemoirReport;
  theme?: ThemeId;
  cssBundle: string;
}): string;
