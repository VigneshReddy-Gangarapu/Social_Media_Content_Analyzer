import { useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';

interface ExtractedTextPanelProps {
  text: string;
  fileName: string;
}

export default function ExtractedTextPanel({ text, fileName }: ExtractedTextPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <FileText className="h-5 w-5 text-slate-400" />
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Extracted Text
        </h2>
        <span className="ml-auto truncate text-xs text-slate-400">{fileName}</span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <div className="max-h-64 overflow-y-auto rounded-xl bg-slate-50 p-4">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{text}</p>
      </div>
    </div>
  );
}
