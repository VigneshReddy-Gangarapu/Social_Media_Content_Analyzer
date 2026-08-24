export type FileType = 'pdf' | 'image';

export interface CategoryScore {
  score: number;
  max: number;
  label: string;
  status: 'good' | 'fair' | 'poor';
}

export interface Suggestion {
  title: string;
  detail: string;
  impact: 'high' | 'medium' | 'low';
  icon: string;
}

export interface AnalysisMetrics {
  wordCount: number;
  charCount: number;
  readingTimeSec: number;
  sentenceCount: number;
  hashtagCount: number;
  emojiCount: number;
  questionCount: number;
  urlCount: number;
  mentionCount: number;
}

export interface AnalysisScores {
  overall: number;
  categories: CategoryScore[];
}

export interface AnalysisResult {
  extractedText: string;
  metrics: AnalysisMetrics;
  scores: AnalysisScores;
  suggestions: Suggestion[];
}

export interface AnalysisRecord {
  id: string;
  filename: string;
  file_type: FileType;
  extracted_text: string;
  scores: AnalysisScores;
  suggestions: Suggestion[];
  metrics: AnalysisMetrics;
  created_at: string;
}

export interface ExtractionProgress {
  stage: 'idle' | 'extracting' | 'analyzing' | 'done' | 'error';
  message: string;
  percent: number;
}
