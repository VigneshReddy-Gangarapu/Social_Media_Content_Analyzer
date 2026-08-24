import type { AnalysisRecord } from '@/lib/types';
import { History, Trash2, FileText, ImageIcon, ChevronRight } from 'lucide-react';

interface HistoryPanelProps {
  analyses: AnalysisRecord[];
  activeId: string | null;
  onSelect: (record: AnalysisRecord) => void;
  onDelete: (id: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function HistoryPanel({
  analyses,
  activeId,
  onSelect,
  onDelete,
}: HistoryPanelProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center gap-2">
        <History className="h-4 w-4 text-slate-400" />
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Recent Analyses
        </h2>
        {analyses.length > 0 && (
          <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
            {analyses.length}
          </span>
        )}
      </div>

      {analyses.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          No analyses yet. Upload a document to get started.
        </p>
      ) : (
        <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
          {analyses.map((a) => {
            const isActive = a.id === activeId;
            const Icon = a.file_type === 'pdf' ? FileText : ImageIcon;
            return (
              <div
                key={a.id}
                className={`
                  group flex items-center gap-2 rounded-lg px-3 py-2.5 cursor-pointer transition-all
                  ${isActive ? 'bg-teal-50 ring-1 ring-teal-200' : 'hover:bg-slate-50'}
                `}
                onClick={() => onSelect(a)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onSelect(a);
                }}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    a.file_type === 'pdf'
                      ? 'bg-red-50 text-red-500'
                      : 'bg-blue-50 text-blue-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-700">{a.filename}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{formatDate(a.created_at)}</span>
                    <span className="font-semibold text-teal-600">
                      Score: {a.scores.overall}
                    </span>
                  </div>
                </div>
                <button
                  className="shrink-0 rounded p-1 text-slate-300 opacity-0 transition-all hover:text-red-500 group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(a.id);
                  }}
                  aria-label="Delete analysis"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isActive ? 'text-teal-500 translate-x-0' : 'text-slate-300 group-hover:translate-x-0.5'
                  }`}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
