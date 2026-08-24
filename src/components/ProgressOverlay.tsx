import type { ExtractionProgress } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface ProgressOverlayProps {
  progress: ExtractionProgress;
  fileName: string;
}

export default function ProgressOverlay({ progress, fileName }: ProgressOverlayProps) {
  const isError = progress.stage === 'error';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12">
      <div className="flex flex-col items-center gap-6 text-center">
        <div
          className={`
            flex h-16 w-16 items-center justify-center rounded-full
            ${isError ? 'bg-red-100 text-red-600' : 'bg-teal-100 text-teal-600'}
          `}
        >
          {isError ? (
            <span className="text-2xl font-bold">!</span>
          ) : (
            <Loader2 className="h-8 w-8 animate-spin" strokeWidth={1.5} />
          )}
        </div>

        <div className="w-full max-w-md">
          <p className="text-base font-semibold text-slate-800">
            {isError ? 'Something went wrong' : 'Analyzing your post'}
          </p>
          <p className="mt-1 truncate text-sm text-slate-500">{fileName}</p>

          {!isError && (
            <>
              <p className="mt-3 text-sm text-slate-600">{progress.message}</p>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600 transition-all duration-300"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-400">{progress.percent}%</p>
            </>
          )}

          {isError && (
            <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {progress.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
