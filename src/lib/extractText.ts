import type { FileType } from './types';

const EMOJI_REGEX =
  /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{231A}-\u{23FF}]/gu;

function getFileType(file: File): FileType | null {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return 'pdf';
  }
  if (file.type.startsWith('image/') || /\.(png|jpe?g|gif|bmp|webp|tiff?)$/i.test(file.name)) {
    return 'image';
  }
  return null;
}

async function extractPdf(
  file: File,
  onProgress: (percent: number, message: string) => void,
): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const workerSrc = (
    await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const parts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? (item as { str: string }).str : ''))
      .join(' ');
    parts.push(strings.trim());
    onProgress(Math.round((i / pdf.numPages) * 80), `Extracting page ${i} of ${pdf.numPages}`);
  }

  return parts.join('\n\n').trim();
}

async function extractImage(
  file: File,
  onProgress: (percent: number, message: string) => void,
): Promise<string> {
  const { default: Tesseract } = await import('tesseract.js');
  const result = await Tesseract.recognize(file, 'eng', {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === 'recognizing text') {
        onProgress(10 + Math.round(m.progress * 70), `Recognizing text… ${Math.round(m.progress * 100)}%`);
      }
    },
  });
  return result.data.text.trim();
}

export async function extractText(
  file: File,
  onProgress: (percent: number, message: string) => void,
): Promise<{ text: string; fileType: FileType }> {
  const fileType = getFileType(file);
  if (!fileType) {
    throw new Error(
      'Unsupported file type. Please upload a PDF or an image (PNG, JPG, GIF, BMP, WebP, TIFF).',
    );
  }

  if (fileType === 'pdf') {
    const text = await extractPdf(file, onProgress);
    if (!text) {
      throw new Error(
        'No text could be extracted from this PDF. It may be a scanned document — try uploading it as an image instead.',
      );
    }
    return { text, fileType };
  }

  const text = await extractImage(file, onProgress);
  if (!text) {
    throw new Error('No text could be recognized from this image. Please try a clearer or higher-resolution scan.');
  }
  return { text, fileType };
}

export { EMOJI_REGEX, getFileType };
