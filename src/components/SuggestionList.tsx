import type { Suggestion } from '@/lib/types';
import {
  Scissors,
  BookOpen,
  Minimize2,
  Heart,
  Scale,
  Smile,
  HelpCircle,
  User,
  MousePointerClick,
  AlignLeft,
  Hash,
  Zap,
  Sparkles,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  scissors: Scissors,
  'book-open': BookOpen,
  'minimize-2': Minimize2,
  heart: Heart,
  scale: Scale,
  smile: Smile,
  'help-circle': HelpCircle,
  user: User,
  'mouse-pointer-click': MousePointerClick,
  'align-left': AlignLeft,
  hash: Hash,
  zap: Zap,
  sparkles: Sparkles,
};

const IMPACT_STYLES = {
  high: {
    badge: 'bg-red-100 text-red-700',
    bar: 'bg-red-500',
    label: 'High Impact',
  },
  medium: {
    badge: 'bg-amber-100 text-amber-700',
    bar: 'bg-amber-500',
    label: 'Medium Impact',
  },
  low: {
    badge: 'bg-slate-100 text-slate-600',
    bar: 'bg-slate-400',
    label: 'Low Impact',
  },
};

export default function SuggestionList({ suggestions }: { suggestions: Suggestion[] }) {
  if (suggestions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
          <Sparkles className="h-6 w-6 text-emerald-600" />
        </div>
        <p className="mt-3 font-semibold text-slate-800">Great post!</p>
        <p className="mt-1 text-sm text-slate-500">
          No major improvements needed — your content is already well-optimized for engagement.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-amber-500" />
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Suggestions to Boost Engagement
        </h2>
        <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {suggestions.length} {suggestions.length === 1 ? 'tip' : 'tips'}
        </span>
      </div>

      <div className="space-y-3">
        {suggestions.map((s, i) => {
          const Icon = ICON_MAP[s.icon] ?? Lightbulb;
          const style = IMPACT_STYLES[s.impact];
          return (
            <div
              key={i}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-all hover:border-slate-300 hover:bg-white hover:shadow-sm"
            >
              <div className={`absolute left-0 top-0 h-full w-1 ${style.bar}`} />
              <div className="flex items-start gap-3 pl-2">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
                  <Icon className="h-4 w-4 text-teal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-800">{s.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.detail}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
