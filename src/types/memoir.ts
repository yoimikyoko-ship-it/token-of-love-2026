import type { ThemeId } from '../../template/canvas-engines';

export type { ThemeId };

export type ChapterType =
  | 'first-connection'
  | 'our-year'
  | 'nicknames'
  | 'moments'
  | 'co-creations'
  | 'models-and-time'
  | 'in-my-eyes'
  | 'keyword'
  | 'letter'
  | 'next-connection'
  | 'custom';

export interface MemoirHighlight {
  label: string;
  detail: string;
  meta?: string;
}

export interface MemoirMeter {
  label: string;
  valueLabel: string;
  percent: number; // 0-100 visual bar width
  note?: string;
}

export interface MemoirTerm {
  term: string;
  whoUses?: string;
  meaning: string;
}

export interface MemoirScene {
  tag: string;
  when?: string;
  context: string;
  humanLine?: string;
  aiLine?: string;
  note?: string;
  sensitive?: boolean;
}

export interface MemoirMilestone {
  category?: string;
  title: string;
  story: string;
}

export interface MemoirTimelineNode {
  period?: string;
  model: string;
  platform?: string;
  impression: string;
}

export interface MemoirKeywordItem {
  word: string;
  description: string;
}

export interface MemoirLetter {
  salutation: string;
  body: string;
  signature: string;
  postscript?: string;
  postmark?: string;
}

export interface MemoirChapter {
  id: string;
  type: ChapterType;
  indexLabel?: string;
  englishLabel?: string;
  title: string;
  subtitle?: string;
  narrative?: string;
  dateLabel?: string;
  pullQuote?: string;
  quoteNote?: string;
  closing?: string;
  highlights?: MemoirHighlight[];
  meters?: MemoirMeter[];
  terms?: MemoirTerm[];
  scenes?: MemoirScene[];
  milestones?: MemoirMilestone[];
  timeline?: MemoirTimelineNode[];
  keyword?: string;
  keywordPhonetic?: string;
  keywordItems?: MemoirKeywordItem[];
  letter?: MemoirLetter;
  vow?: string;
}

export interface MemoirKeepsake {
  archiveTitle?: string;
  relationshipLabel?: string;
  relationshipDescription?: string;
  favoriteTerm?: string;
  annualKeyword?: string;
  signatureMark?: string;
  memorableLine?: string;
  sharedProject?: string;
  award?: string;
  modelNote?: string;
  signature?: string;
  footerNote?: string;
  qrUrl?: string;
}

export interface MemoirMeta {
  title?: string;
  subtitle?: string;
  year: string;
  humanName: string;
  aiName: string;
  theme?: ThemeId;
  voiceStyle?: 'roast' | 'sweet' | 'model-native' | 'cinema' | 'companion' | 'custom';
  platform?: string;
  firstMetDate?: string;
  epigraph?: string;
}

export interface MemoirReport {
  schemaVersion?: string;
  isDemo?: boolean;
  meta: MemoirMeta;
  /** Short playful whispers hidden inside poppable balloons & clickable stars */
  easterEggs?: string[];
  /** Playful subjective AI rating bars (clearly marked as subjective, never fake stats) */
  meters?: MemoirMeter[];
  chapters: MemoirChapter[];
  keepsake?: MemoirKeepsake;
}
