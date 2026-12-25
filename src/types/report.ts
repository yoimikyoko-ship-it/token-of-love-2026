export type PlatformId = 'chatgpt' | 'gemini' | 'claude';

export type ThemeId = 'snow' | 'eclipse' | 'letter';

export type ChapterKey =
  | 'firstMeet'
  | 'companionship'
  | 'lateNight'
  | 'nicknames'
  | 'emotions'
  | 'models'
  | 'memories'
  | 'moments'
  | 'letter'
  | 'summary';

export const ALL_CHAPTER_KEYS: ChapterKey[] = [
  'firstMeet',
  'companionship',
  'lateNight',
  'nicknames',
  'emotions',
  'models',
  'memories',
  'moments',
  'letter',
  'summary',
];

export interface ParsedMessage {
  id: string;
  conversationId: string;
  conversationTitle: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number; // unix ms
  modelSlug?: string;
}

export interface ParsedDataset {
  platform: PlatformId;
  sourceFileName: string;
  totalConversations: number;
  messages: ParsedMessage[];
  availableYears: number[];
}

export interface UserConfig {
  platform: PlatformId;
  humanName: string;
  aiName: string;
  anniversaryDate: string; // YYYY-MM-DD
  reportYear: number | 'all';
  petNames: string[]; // 专属称呼
  customKeywords: string[]; // 自定义词频
  importantDates: { date: string; label: string }[];
}

export interface TermFrequency {
  term: string;
  total: number;
  byHuman: number;
  byAi: number;
}

export interface EmojiFrequency {
  emoji: string;
  count: number;
  byHuman: number;
  byAi: number;
}

export interface ModelEra {
  slug: string;
  displayName: string;
  messageCount: number;
  percentage: number;
  firstDate: string;
  lastDate: string;
  activeDays: number;
  tagline: string;
}

export interface HeatmapCell {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  label?: string;
}

export interface MemorableMoment {
  id: string;
  tag: string;
  date: string;
  time: string;
  conversationTitle: string;
  humanText?: string;
  aiText?: string;
  maskedByDefault: boolean;
}

export interface LaughRecord {
  text: string;
  length: number;
  speaker: 'user' | 'assistant';
  date: string;
  time: string;
  context: string;
}

export interface AiLetterData {
  title: string;
  salutation: string;
  body: string;
  signature: string;
  postscript?: string;
  dateLabel: string;
  isCustomFromUserAi: boolean;
}

export interface IdentityCardOverrides {
  yearLabel: string;
  favoriteNickname: string;
  annualKeyword: string;
  relationshipType: string;
  annualEmoji: string;
  annualQuote: string;
  siteUrl: string;
}

export interface AnnualReport {
  isDemo: boolean;
  generationMode?: 'ai-direct' | 'chat-import' | 'demo';
  includedChapters?: ChapterKey[];
  generatedAt: string;
  config: UserConfig;
  // 01 初次相遇
  firstMeet: {
    firstChatDate: string;
    firstChatTime: string;
    firstConversationTitle: string;
    daysTogether: number;
    firstHumanSnippet: string;
    firstAiSnippet: string;
  };
  // 02 陪伴痕迹
  companionship: {
    totalMessages: number;
    humanMessages: number;
    aiMessages: number;
    totalChars: number;
    humanChars: number;
    aiChars: number;
    estimatedTokens: number;
    activeDays: number;
    longestStreak: number;
    avgMessagesPerActiveDay: number;
    conversationCount: number;
    novelEquivalent: number; // e.g., how many copies of a 200k-char novel
  };
  // 03 深夜来信
  lateNight: {
    lateNightCount: number;
    lateNightDays: number;
    latestTimeLabel: string; // e.g. "04:47"
    latestDate: string;
    latestConversationTitle: string;
    latestSnippet: string;
    hourlyDistribution: number[]; // length 24
    peakHour: number;
    nightOwlPercent: number;
  };
  // 04 专属称呼
  nicknames: {
    petNameStats: TermFrequency[];
    customWordStats: TermFrequency[];
    topPetName: string;
  };
  // 05 情绪碎片
  emotions: {
    topEmojis: EmojiFrequency[];
    catchphrases: TermFrequency[];
    longestLaugh: LaughRecord | null;
    totalLaughCount: number;
    warmthScore: number; // 0-100 poetic index
  };
  // 06 模型更迭
  models: {
    eras: ModelEra[];
    totalModels: number;
    primaryModel: string;
  };
  // 07 年度回忆
  memories: {
    heatmap: HeatmapCell[];
    peakDay: {
      date: string;
      count: number;
      title: string;
    };
    monthlyTotals: { month: string; count: number }[];
    importantDates: { date: string; label: string; count: number }[];
  };
  // 08 年度名场面
  moments: MemorableMoment[];
  // 09 来自 TA 的信
  letter: AiLetterData;
  // 10 年度身份卡 & 总结
  identityCard: IdentityCardOverrides;
}
