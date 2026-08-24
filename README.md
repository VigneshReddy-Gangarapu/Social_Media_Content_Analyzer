# Social Media Content Analyzer

Upload a PDF or image of a social media post, and the app extracts the text (via PDF parsing or OCR), then scores it across four engagement dimensions and gives actionable improvement suggestions.

## Features

### Document Upload
- **Drag & drop or file picker** — drop a file anywhere on the page or click the upload zone.
- Supports **PDF** files and common **image** formats (PNG, JPG, GIF, BMP, WebP, TIFF).
- 25 MB max file size.

### Text Extraction
- **PDF Parsing** — uses [`pdfjs-dist`](https://www.npmjs.com/package/pdfjs-dist) (PDF.js) to extract text from PDF documents while preserving page structure. Runs entirely in the browser via a Web Worker.
- **OCR** — for image files (including scanned documents), uses [`tesseract.js`](https://www.npmjs.com/package/tesseract.js) (Tesseract OCR compiled to WebAssembly) to recognize text. English language model loaded on demand.

### Engagement Analysis
After extracting text, the analyzer evaluates the content across four categories (each scored out of 25, for a 100-point total):

| Category | What it measures |
|---|---|
| **Clarity & Readability** | Sentence length, vocabulary complexity, overall length |
| **Emotional Tone** | Positive/negative word balance, emoji usage |
| **Engagement Hooks** | Questions, direct address ("you"), call-to-action presence, mentions |
| **Structure & Formatting** | Line breaks, hashtags, hook strength in the opening line |

Each category produces context-aware **suggestions** ranked by impact (high / medium / low), such as:
- "Add a clear call-to-action"
- "Ask a question"
- "Use emojis strategically"
- "Start with a strong hook"
- "Add relevant hashtags"

### Content Metrics
Displays word count, character count, estimated read time, sentence count, hashtag count, emoji count, question count, link count, and mention count.

### Analysis History
All analyses are saved to a **Supabase** database, so you can revisit past analyses across page reloads. The history panel shows recent analyses with their scores and timestamps, and allows deleting individual records.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS |
| Icons | lucide-react |
| PDF text extraction | pdfjs-dist (PDF.js, runs in-browser) |
| OCR | tesseract.js (Tesseract WASM, runs in-browser) |
| Backend / persistence | Supabase (PostgreSQL + Row Level Security) |

All text extraction and analysis happens **client-side** — no document content is sent to a server. Only the analysis results (filename, extracted text, scores, suggestions) are saved to Supabase for history.

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Build for production
npm run build

# Type check
npm run typecheck
```

## Approach

### Text Extraction Strategy
Two extraction paths were chosen based on file type:
1. **PDF** → PDF.js `getTextContent()` iterates pages and joins text items. This handles text-based PDFs (most digital social media exports) efficiently.
2. **Images** → Tesseract.js loads the English WASM model and performs OCR. This handles scanned documents, screenshots, and photos of posts.

Both run entirely in the browser using Web Workers / WASM, so no server roundtrip is needed for extraction — keeping user data private and reducing latency.

### Engagement Scoring Engine
A rule-based scoring system was chosen over an ML/AI API for several reasons:
- **Zero cost** — no API keys or usage limits.
- **Deterministic** — results are reproducible and explainable.
- **Privacy** — no content sent to third-party services.
- **Fast** — instant analysis after extraction.

The engine checks for 20+ positive/negative emotional words, 24 power words, structural elements (hashtags, line breaks, questions), readability metrics (sentence length, word complexity), and engagement signals (CTAs, direct address, mentions). Each check contributes to a category score and generates targeted suggestions when the score is suboptimal.

### Data Persistence
A single `analyses` table in Supabase stores results. Row Level Security is enabled with anon+authenticated access (single-tenant, no auth screen) per the app's design — all analyses are shared/public.

## Project Structure

```
src/
├── App.tsx                     # Main app — state management & layout
├── components/
│   ├── UploadZone.tsx          # Drag & drop / file picker
│   ├── ProgressOverlay.tsx     # Loading & error states
│   ├── ScoreCard.tsx           # Circular gauge + category breakdown
│   ├── MetricsPanel.tsx        # Content metrics grid
│   ├── SuggestionList.tsx      # Ranked improvement suggestions
│   ├── ExtractedTextPanel.tsx  # Display extracted text with copy
│   └── HistoryPanel.tsx        # Recent analyses sidebar
├── lib/
│   ├── types.ts                # Shared TypeScript types
│   ├── extractText.ts          # PDF + OCR extraction logic
│   ├── analyzer.ts             # Engagement scoring engine
│   ├── analysisStore.ts        # Supabase CRUD operations
│   └── supabase.ts             # Supabase client singleton
└── index.css                   # Global styles + font
```
