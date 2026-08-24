/*
# Create analyses table (single-tenant, no auth)

## Purpose
Stores results of social media content analyses so the user can revisit past
analyses across page reloads. This app has no sign-in screen, so the data is
intentionally shared/public and accessible via the anon key.

## New Tables
- `analyses`
  - `id` (uuid, primary key)
  - `filename` (text) — name of the uploaded file
  - `file_type` (text) — 'pdf' | 'image'
  - `extracted_text` (text) — the text extracted from the document
  - `scores` (jsonb) — engagement sub-scores and overall score
  - `suggestions` (jsonb) — array of improvement suggestions
  - `metrics` (jsonb) — word count, reading time, hashtags, etc.
  - `created_at` (timestamptz)

## Security
- RLS enabled on `analyses`.
- CRUD open to anon + authenticated because the app is single-tenant / no-auth
  and the data is intentionally shared/public.
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  file_type text NOT NULL,
  extracted_text text NOT NULL,
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  suggestions jsonb NOT NULL DEFAULT '[]'::jsonb,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_analyses" ON analyses;
CREATE POLICY "anon_select_analyses" ON analyses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_analyses" ON analyses;
CREATE POLICY "anon_insert_analyses" ON analyses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_analyses" ON analyses;
CREATE POLICY "anon_update_analyses" ON analyses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_analyses" ON analyses;
CREATE POLICY "anon_delete_analyses" ON analyses FOR DELETE
  TO anon, authenticated USING (true);
