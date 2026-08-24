import type { AnalysisMetrics } from '@/lib/types';
import {
  Type,
  AlignLeft,
  Clock,
  Hash,
  Smile,
  HelpCircle,
  Link2,
  AtSign,
  Pilcrow,
  type LucideIcon,
} from 'lucide-react';

interface MetricItem {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color: string;
}

export default function MetricsPanel({ metrics }: { metrics: AnalysisMetrics }) {
  const items: MetricItem[] = [
    { icon: Type, label: 'Words', value: metrics.wordCount, color: 'text-teal-600 bg-teal-50' },
    { icon: AlignLeft, label: 'Characters', value: metrics.charCount, color: 'text-blue-600 bg-blue-50' },
    { icon: Clock, label: 'Read Time', value: `${metrics.readingTimeSec}s`, color: 'text-violet-600 bg-violet-50' },
    { icon: Pilcrow, label: 'Sentences', value: metrics.sentenceCount, color: 'text-indigo-600 bg-indigo-50' },
    { icon: Hash, label: 'Hashtags', value: metrics.hashtagCount, color: 'text-pink-600 bg-pink-50' },
    { icon: Smile, label: 'Emojis', value: metrics.emojiCount, color: 'text-amber-600 bg-amber-50' },
    { icon: HelpCircle, label: 'Questions', value: metrics.questionCount, color: 'text-emerald-600 bg-emerald-50' },
    { icon: Link2, label: 'Links', value: metrics.urlCount, color: 'text-cyan-600 bg-cyan-50' },
    { icon: AtSign, label: 'Mentions', value: metrics.mentionCount, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Content Metrics
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 transition-colors hover:bg-slate-100"
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight text-slate-800">{item.value}</p>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">{item.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
