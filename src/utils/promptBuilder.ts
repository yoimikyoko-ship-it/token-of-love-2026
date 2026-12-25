import guide from '../../prompt.md?raw';

// Use the published text block verbatim, including the complete Schema 2.0 example.
const prompt = guide.split('~~~text')[1].split('~~~')[0].trim();

export function buildMysteryPrompt(extraClues: string): string {
  const clues = extraClues.trim();
  return clues ? prompt + '\n\n【额外记忆线索】\n' + clues : prompt;
}
