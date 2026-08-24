import type { AnalysisScores, CategoryScore } from '@/lib/types';
import { CheckCircle2, AlertCircle, AlertTriangle } from 'lucide-react';

function statusIcon(status: CategoryScore['status']) {
  if (status === 'good') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  if (status === 'fair') return <AlertCircle className="h-4 w-4 text-amber-500" />;
  return <AlertTriangle className="h-4 w-4 text-red-500" />;
}

function statusColor(status: CategoryScore['status']) {
  if (status === 'good') return 'from-emerald-400 to-emerald-600';
  if (status === 'fair') return 'from-amber-400 to-amber-600';
  return 'from-red-400 to-red-600';
}

function overallColor(score: number) {
  if (score >= 70) return { ring: 'text-emerald-600', label: 'Excellent', bg: 'from-emerald-400 to-emerald-600', gradFrom: '#34d399', gradTo: '#059669' };
  if (score >= 50) return { ring: 'text-amber-600', label: 'Good', bg: 'from-amber-400 to-amber-600', gradFrom: '#fbbf24', gradTo: '#d97706' };
  if (score >= 30) return { ring: 'text-orange-600', label: 'Needs Work', bg: 'from-orange-400 to-orange-600', gradFrom: '#fb923c', gradTo: '#ea580c' };
  return { ring: 'text-red-600', label: 'Poor', bg: 'from-red-400 to-red-600', gradFrom: '#f87171', gradTo: '#dc2626' };
}

export default function ScoreCard({ scores }: { scores: AnalysisScores }) {
  const overall = overallColor(scores.overall);
  const circumference = 2 * Math.PI * 52;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Engagement Score
      </h2>

      <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        {/* Circular gauge */}
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-slate-100"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="url(#grad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (circumference * scores.overall) / 100}
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={overall.gradFrom} />
                <stop offset="100%" stopColor={overall.gradTo} />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${overall.ring}`}>{scores.overall}</span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="flex-1 space-y-3 w-full">
          {scores.categories.map((cat) => {
            const pct = Math.round((cat.score / cat.max) * 100);
            return (
              <div key={cat.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    {statusIcon(cat.status)}
                    {cat.label}
                  </span>
                  <span className="text-slate-500">
                    {cat.score}/{cat.max}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${statusColor(cat.status)} transition-all duration-700 ease-out`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center">
        <span
          className={`inline-flex items-center rounded-full bg-gradient-to-r ${overall.bg} px-4 py-1.5 text-sm font-semibold text-white`}
        >
          {overall.label}
        </span>
      </div>
    </div>
  );
}
