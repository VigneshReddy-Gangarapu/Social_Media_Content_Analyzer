import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Sparkles,
  RotateCcw,
  FileText,
  ImageIcon,
} from 'lucide-react';
import UploadZone from '@/components/UploadZone';
import ProgressOverlay from '@/components/ProgressOverlay';
import ScoreCard from '@/components/ScoreCard';
import SuggestionList from '@/components/SuggestionList';
import MetricsPanel from '@/components/MetricsPanel';
import HistoryPanel from '@/components/HistoryPanel';
import ExtractedTextPanel from '@/components/ExtractedTextPanel';
import { extractText } from '@/lib/extractText';
import { analyzeText } from '@/lib/analyzer';
import {
  saveAnalysis,
  fetchAnalyses,
  deleteAnalysis,
} from '@/lib/analysisStore';
import type {
  AnalysisRecord,
  AnalysisResult,
  ExtractionProgress,
  FileType,
} from '@/lib/types';

const INITIAL_PROGRESS: ExtractionProgress = {
  stage: 'idle',
  message: '',
  percent: 0,
};

function App() {
  const [progress, setProgress] = useState<ExtractionProgress>(INITIAL_PROGRESS);
  const [currentFileName, setCurrentFileName] = useState('');
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [currentFileType, setCurrentFileType] = useState<FileType | null>(null);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    const records = await fetchAnalyses();
    setHistory(records);
    setHistoryLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleFile = useCallback(
    async (file: File) => {
      setCurrentFileName(file.name);
      setProgress({ stage: 'extracting', message: 'Starting extraction…', percent: 5 });
      setCurrentResult(null);
      setActiveId(null);

      try {
        const { text, fileType } = await extractText(file, (percent, message) => {
          setProgress({ stage: 'extracting', message, percent });
        });

        setProgress({ stage: 'analyzing', message: 'Analyzing engagement factors…', percent: 85 });

        const result = analyzeText(text);

        setProgress({ stage: 'analyzing', message: 'Saving analysis…', percent: 92 });
        setCurrentResult(result);
        setCurrentFileType(fileType);

        const saved = await saveAnalysis(file.name, fileType, result);
        if (saved) {
          setActiveId(saved.id);
          await loadHistory();
        }

        setProgress({ stage: 'done', message: 'Analysis complete', percent: 100 });
        setTimeout(() => setProgress(INITIAL_PROGRESS), 600);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred during extraction.';
        setProgress({ stage: 'error', message, percent: 0 });
      }
    },
    [loadHistory],
  );

  const handleSelectHistory = useCallback((record: AnalysisRecord) => {
    setCurrentResult({
      extractedText: record.extracted_text,
      metrics: record.metrics,
      scores: record.scores,
      suggestions: record.suggestions,
    });
    setCurrentFileName(record.filename);
    setCurrentFileType(record.file_type);
    setActiveId(record.id);
    setProgress(INITIAL_PROGRESS);
  }, []);

  const handleDelete = useCallback(
    async (id: string) => {
      const ok = await deleteAnalysis(id);
      if (ok) {
        if (id === activeId) {
          setCurrentResult(null);
          setActiveId(null);
        }
        await loadHistory();
      }
    },
    [activeId, loadHistory],
  );

  const handleReset = useCallback(() => {
    setCurrentResult(null);
    setActiveId(null);
    setCurrentFileName('');
    setCurrentFileType(null);
    setProgress(INITIAL_PROGRESS);
  }, []);

  const isBusy = progress.stage === 'extracting' || progress.stage === 'analyzing';
  const isError = progress.stage === 'error';
  const hasResult = currentResult !== null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-lg shadow-teal-500/20">
              <BarChart3 className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-800 sm:text-lg">
                Content Analyzer
              </h1>
              <p className="text-xs text-slate-500">Social Media Engagement Insights</p>
            </div>
          </div>
          {hasResult && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">New Analysis</span>
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Intro / Upload state */}
        {!hasResult && !isBusy && !isError && (
          <div className="space-y-8">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-lg shadow-teal-500/30">
                <Sparkles className="h-7 w-7" strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                Analyze Your Social Media Content
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 sm:text-base">
                Upload a PDF or image of your social media post. We'll extract the text and
                score it across four engagement dimensions with actionable suggestions.
              </p>
            </div>

            <div className="mx-auto max-w-2xl">
              <UploadZone onFile={handleFile} disabled={isBusy} />
            </div>

            {/* How it works */}
            <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
              {[
                {
                  icon: FileText,
                  title: '1. Upload',
                  desc: 'Drag & drop a PDF or image file of your social media post.',
                  color: 'text-teal-600 bg-teal-50',
                },
                {
                  icon: BarChart3,
                  title: '2. Analyze',
                  desc: 'We extract text via PDF parsing or OCR, then score engagement.',
                  color: 'text-blue-600 bg-blue-50',
                },
                {
                  icon: Sparkles,
                  title: '3. Improve',
                  desc: 'Get a detailed score breakdown and tailored improvement tips.',
                  color: 'text-violet-600 bg-violet-50',
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
                  >
                    <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${step.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-slate-800">{step.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{step.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* History on landing */}
            {!historyLoading && history.length > 0 && (
              <div className="mx-auto max-w-2xl">
                <HistoryPanel
                  analyses={history}
                  activeId={activeId}
                  onSelect={handleSelectHistory}
                  onDelete={handleDelete}
                />
              </div>
            )}
          </div>
        )}

        {/* Busy / Error overlay */}
        {(isBusy || isError) && (
          <div className="mx-auto max-w-2xl">
            <ProgressOverlay progress={progress} fileName={currentFileName} />
            {isError && (
              <div className="mt-4 text-center">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* Results view */}
        {hasResult && !isBusy && currentResult && (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              {/* File badge */}
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    currentFileType === 'pdf'
                      ? 'bg-red-50 text-red-500'
                      : 'bg-blue-50 text-blue-500'
                  }`}
                >
                  {currentFileType === 'pdf' ? (
                    <FileText className="h-5 w-5" />
                  ) : (
                    <ImageIcon className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-800">{currentFileName}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {currentFileType === 'pdf' ? 'PDF Document' : 'Image (OCR)'}
                  </p>
                </div>
              </div>

              <ScoreCard scores={currentResult.scores} />
              <MetricsPanel metrics={currentResult.metrics} />
              <ExtractedTextPanel
                text={currentResult.extractedText}
                fileName={currentFileName}
              />
              <SuggestionList suggestions={currentResult.suggestions} />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <HistoryPanel
                analyses={history}
                activeId={activeId}
                onSelect={handleSelectHistory}
                onDelete={handleDelete}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        Social Media Content Analyzer &middot; PDF parsing &amp; OCR-powered engagement insights
      </footer>
    </div>
  );
}

export default App;
