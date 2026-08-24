import type {
  AnalysisMetrics,
  AnalysisResult,
  AnalysisScores,
  CategoryScore,
  Suggestion,
} from './types';
import { EMOJI_REGEX } from './extractText';

const SENTENCE_REGEX = /[^.!?]+[.!?]+/g;
const HASHTAG_REGEX = /#[\w\u00C0-\u024F\u1E00-\u1EFF]+/g;
const URL_REGEX = /https?:\/\/[^\s]+/gi;
const MENTION_REGEX = /@[\w.]+/g;
const QUESTION_REGEX = /\?/g;

const POSITIVE_WORDS = [
  'amazing', 'awesome', 'incredible', 'love', 'great', 'excellent',
  'fantastic', 'wonderful', 'best', 'exciting', 'thrilled', 'delighted',
  'happy', 'beautiful', 'brilliant', 'superb', 'outstanding', 'perfect',
  'enjoy', 'inspiring', 'grateful', 'thankful', 'proud', 'win', 'success',
  'celebrate', 'achievement', 'milestone', 'breakthrough', 'innovative',
];

const NEGATIVE_WORDS = [
  'bad', 'terrible', 'awful', 'hate', 'worst', 'horrible', 'disappointing',
  'sad', 'angry', 'frustrated', 'fail', 'failure', 'broken', 'wrong',
  'problem', 'issue', 'sorry', 'regret', 'unfortunately', 'never', "can't",
  "won't", "don't", 'difficult', 'struggle', 'concern', 'worry', 'fear',
];

const POWER_WORDS = [
  'free', 'new', 'now', 'instant', 'exclusive', 'limited', 'proven',
  'guaranteed', 'secret', 'discover', 'unlock', 'transform', 'boost',
  'ultimate', 'essential', 'easy', 'quick', 'simple', 'powerful', 'today',
  'you', 'your', 'because', 'imagine', 'finally', 'introducing',
];

const READABILITY_WORDS = ['and', 'but', 'because', 'however', 'although', 'while', 'though'];

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function statusFromScore(score: number, max: number): CategoryScore['status'] {
  const ratio = score / max;
  if (ratio >= 0.7) return 'good';
  if (ratio >= 0.4) return 'fair';
  return 'poor';
}

export function computeMetrics(text: string): AnalysisMetrics {
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const charCount = text.length;
  const sentences = text.match(SENTENCE_REGEX) ?? [];
  const sentenceCount = sentences.length || 1;
  const hashtags = text.match(HASHTAG_REGEX) ?? [];
  const emojis = text.match(EMOJI_REGEX) ?? [];
  const urls = text.match(URL_REGEX) ?? [];
  const mentions = text.match(MENTION_REGEX) ?? [];
  const questions = text.match(QUESTION_REGEX) ?? [];
  const avgWordsPerSentence = wordCount / sentenceCount;
  const readingTimeSec = Math.max(1, Math.round((wordCount / 200) * 60));

  return {
    wordCount,
    charCount,
    readingTimeSec,
    sentenceCount: sentences.length,
    hashtagCount: hashtags.length,
    emojiCount: emojis.length,
    questionCount: questions.length,
    urlCount: urls.length,
    mentionCount: mentions.length,
    _avgWordsPerSentence: avgWordsPerSentence,
  } as AnalysisMetrics & { _avgWordsPerSentence: number };
}

function scoreClarity(
  text: string,
  metrics: AnalysisMetrics,
): { score: number; max: number; suggestions: Suggestion[] } {
  const max = 25;
  const avgWords = (metrics as AnalysisMetrics & { _avgWordsPerSentence: number })._avgWordsPerSentence;
  let score = max;
  const suggestions: Suggestion[] = [];

  if (avgWords > 25) {
    score -= 10;
    suggestions.push({
      title: 'Shorten your sentences',
      detail: `Your sentences average ${Math.round(avgWords)} words. Aim for 15–20 to keep readers engaged and scanning easily.`,
      impact: 'high',
      icon: 'scissors',
    });
  } else if (avgWords > 20) {
    score -= 5;
  }

  const longWords = (text.match(/\b\w{15,}\b/g) ?? []).length;
  if (longWords > 5) {
    score -= 5;
    suggestions.push({
      title: 'Use simpler vocabulary',
      detail: `Found ${longWords} very long words. Replace jargon with plain language so a wider audience understands your post.`,
      impact: 'medium',
      icon: 'book-open',
    });
  }

  if (metrics.charCount > 1000) {
    score -= 5;
    suggestions.push({
      title: 'Keep it concise',
      detail: 'Your text is quite long. Consider trimming it — shorter posts tend to get more engagement on most platforms.',
      impact: 'medium',
      icon: 'minimize-2',
    });
  }

  return { score: clamp(score, 5, max), max, suggestions };
}

function scoreEmotionalTone(
  text: string,
  metrics: AnalysisMetrics,
): { score: number; max: number; suggestions: Suggestion[] } {
  const max = 25;
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let positive = 0;
  let negative = 0;
  const suggestions: Suggestion[] = [];

  for (const w of words) {
    const clean = w.replace(/[^a-z']/g, '');
    if (POSITIVE_WORDS.includes(clean)) positive++;
    if (NEGATIVE_WORDS.includes(clean)) negative++;
  }

  let score = 10;
  if (positive > 0) score += Math.min(positive * 3, 10);
  if (negative > positive) score -= Math.min(negative * 2, 8);

  if (positive === 0 && negative === 0) {
    suggestions.push({
      title: 'Add emotional language',
      detail: 'Your post is neutral. Include words that evoke feeling — excitement, gratitude, or curiosity — to connect with your audience.',
      impact: 'high',
      icon: 'heart',
    });
    score += 2;
  }

  if (negative > positive * 2) {
    suggestions.push({
      title: 'Balance the tone',
      detail: 'Your post leans negative. Pair concerns with optimism or a call-to-action to avoid driving readers away.',
      impact: 'medium',
      icon: 'scale',
    });
  }

  if (metrics.emojiCount === 0) {
    suggestions.push({
      title: 'Use emojis strategically',
      detail: 'Adding 1–3 relevant emojis can increase engagement by up to 25%. Don\'t overdo it — keep it tasteful and on-brand.',
      impact: 'medium',
      icon: 'smile',
    });
  } else if (metrics.emojiCount > 8) {
    score -= 3;
    suggestions.push({
      title: 'Reduce emoji overload',
      detail: `You have ${metrics.emojiCount} emojis. Too many can look spammy — trim to 2–4 for a professional feel.`,
      impact: 'low',
      icon: 'smile',
    });
  } else {
    score += 3;
  }

  return { score: clamp(score, 5, max), max, suggestions };
}

function scoreEngagementHooks(
  text: string,
  metrics: AnalysisMetrics,
): { score: number; max: number; suggestions: Suggestion[] } {
  const max = 25;
  let score = 8;
  const suggestions: Suggestion[] = [];
  const lower = text.toLowerCase();

  if (metrics.questionCount > 0) {
    score += Math.min(metrics.questionCount * 4, 8);
  } else {
    suggestions.push({
      title: 'Ask a question',
      detail: 'Posts with questions get 2x more comments. End with a question that invites your audience to share their opinion.',
      impact: 'high',
      icon: 'help-circle',
    });
  }

  if (metrics.mentionCount > 0) {
    score += Math.min(metrics.mentionCount * 2, 5);
  }

  if (lower.includes('you ') || lower.includes(' your ') || lower.startsWith('you')) {
    score += 5;
  } else {
    suggestions.push({
      title: 'Speak directly to the reader',
      detail: 'Use "you" and "your" to make the post feel personal. Direct address significantly boosts engagement.',
      impact: 'high',
      icon: 'user',
    });
  }

  const hasCTA = /\b(buy|shop|click|subscribe|follow|share|comment|download|sign up|join|learn more|check out|link in bio|swipe up)\b/i.test(
    text,
  );
  if (hasCTA) {
    score += 4;
  } else {
    suggestions.push({
      title: 'Add a clear call-to-action',
      detail: 'Tell your audience exactly what to do next — "Share your thoughts below", "Link in bio", or "Save this post".',
      impact: 'high',
      icon: 'mouse-pointer-click',
    });
  }

  return { score: clamp(score, 5, max), max, suggestions };
}

function scoreStructure(
  text: string,
  metrics: AnalysisMetrics,
): { score: number; max: number; suggestions: Suggestion[] } {
  const max = 25;
  let score = 10;
  const suggestions: Suggestion[] = [];
  const lines = text.split('\n').filter((l) => l.trim());
  const hasLineBreaks = lines.length > 2;
  const hasHashtags = metrics.hashtagCount > 0;

  if (hasLineBreaks) {
    score += 5;
  } else if (metrics.wordCount > 50) {
    suggestions.push({
      title: 'Break up your text',
      detail: 'Use line breaks and short paragraphs to make your post scannable. Walls of text get skipped.',
      impact: 'medium',
      icon: 'align-left',
    });
  }

  if (hasHashtags) {
    score += Math.min(metrics.hashtagCount * 2, 6);
    if (metrics.hashtagCount > 10) {
      score -= 4;
      suggestions.push({
        title: 'Limit your hashtags',
        detail: `You have ${metrics.hashtagCount} hashtags. Most platforms perform best with 3–5 relevant hashtags.`,
        impact: 'medium',
        icon: 'hash',
      });
    }
  } else {
    suggestions.push({
      title: 'Add relevant hashtags',
      detail: 'Include 3–5 hashtags that your target audience searches for. They dramatically improve discoverability.',
      impact: 'high',
      icon: 'hash',
    });
  }

  const firstLine = lines[0] ?? text;
  const isHook = /\?|!|you|how|why|what|tip|secret|new|free|now|introducing|guide/i.test(
    firstLine.substring(0, 80),
  );
  if (isHook) {
    score += 4;
  } else {
    suggestions.push({
      title: 'Start with a strong hook',
      detail: 'Your opening line determines if people stop scrolling. Lead with a question, bold statement, or intriguing promise.',
      impact: 'high',
      icon: 'zap',
    });
  }

  return { score: clamp(score, 5, max), max, suggestions };
}

function scorePowerWords(
  text: string,
): { score: number; max: number; suggestions: Suggestion[] } {
  const max = 0;
  const lower = text.toLowerCase();
  const count = POWER_WORDS.filter((w) => lower.includes(w)).length;
  const suggestions: Suggestion[] = [];

  if (count < 3) {
    suggestions.push({
      title: 'Sprinkle in power words',
      detail: 'Words like "free", "new", "discover", and "ultimate" trigger emotional responses. Add 2–3 to boost click-through rates.',
      impact: 'medium',
      icon: 'sparkles',
    });
  }

  return { score: 0, max, suggestions };
}

export function analyzeText(text: string): AnalysisResult {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('Cannot analyze empty text.');
  }

  const metrics = computeMetrics(trimmed);
  const clarity = scoreClarity(trimmed, metrics);
  const tone = scoreEmotionalTone(trimmed, metrics);
  const hooks = scoreEngagementHooks(trimmed, metrics);
  const structure = scoreStructure(trimmed, metrics);
  const power = scorePowerWords(trimmed);

  const categories: CategoryScore[] = [
    { score: clarity.score, max: clarity.max, label: 'Clarity & Readability', status: statusFromScore(clarity.score, clarity.max) },
    { score: tone.score, max: tone.max, label: 'Emotional Tone', status: statusFromScore(tone.score, tone.max) },
    { score: hooks.score, max: hooks.max, label: 'Engagement Hooks', status: statusFromScore(hooks.score, hooks.max) },
    { score: structure.score, max: structure.max, label: 'Structure & Formatting', status: statusFromScore(structure.score, structure.max) },
  ];

  const overall = categories.reduce((sum, c) => sum + c.score, 0);
  const maxTotal = categories.reduce((sum, c) => sum + c.max, 0);
  const overallPct = Math.round((overall / maxTotal) * 100);

  const allSuggestions = [
    ...clarity.suggestions,
    ...tone.suggestions,
    ...hooks.suggestions,
    ...structure.suggestions,
    ...power.suggestions,
  ];

  const impactOrder = { high: 0, medium: 1, low: 2 };
  allSuggestions.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

  const scores: AnalysisScores = {
    overall: overallPct,
    categories,
  };

  return {
    extractedText: trimmed,
    metrics,
    scores,
    suggestions: allSuggestions,
  };
}

export { READABILITY_WORDS };
