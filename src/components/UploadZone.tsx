import { useEffect, useRef, useState } from 'react';
import { UploadCloud, FileText, ImageIcon, X } from 'lucide-react';

interface UploadZoneProps {
  onFile: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED = '.pdf,.png,.jpg,.jpeg,.gif,.bmp,.webp,.tif,.tiff';
const MAX_SIZE = 25 * 1024 * 1024;

export default function UploadZone({ onFile, disabled }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (!disabled) setDragging(true);
    };
    const onDragLeave = (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (disabled) return;
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    };

    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);

  function handleFile(file: File) {
    if (file.size > MAX_SIZE) {
      alert('File too large. Maximum size is 25 MB.');
      return;
    }
    onFile(file);
  }

  return (
    <div
      className={`
        relative rounded-2xl border-2 border-dashed transition-all duration-300
        ${dragging
          ? 'border-teal-500 bg-teal-50 scale-[1.01]'
          : 'border-slate-300 bg-white hover:border-teal-400 hover:bg-slate-50'}
        ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        p-10 sm:p-14 text-center
      `}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = '';
        }}
      />

      <div className="flex flex-col items-center gap-4">
        <div
          className={`
            flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300
            ${dragging ? 'bg-teal-500 text-white scale-110' : 'bg-teal-100 text-teal-600'}
          `}
        >
          <UploadCloud className="h-9 w-9" strokeWidth={1.5} />
        </div>

        <div>
          <p className="text-lg font-semibold text-slate-800">
            {dragging ? 'Drop your file here' : 'Drag & drop or click to upload'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Upload a social media post as a PDF or image to analyze it
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <FileText className="h-3.5 w-3.5" /> PDF
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <ImageIcon className="h-3.5 w-3.5" /> PNG · JPG · WebP · TIFF
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <X className="h-3.5 w-3.5" /> Max 25 MB
          </span>
        </div>
      </div>
    </div>
  );
}
