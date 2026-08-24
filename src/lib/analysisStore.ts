import { supabase } from './supabase';
import type { AnalysisRecord, AnalysisResult, FileType } from './types';

interface DbRow {
  id: string;
  filename: string;
  file_type: string;
  extracted_text: string;
  scores: unknown;
  suggestions: unknown;
  metrics: unknown;
  created_at: string;
}

function mapRow(row: DbRow): AnalysisRecord {
  return {
    id: row.id,
    filename: row.filename,
    file_type: row.file_type as FileType,
    extracted_text: row.extracted_text,
    scores: row.scores as AnalysisRecord['scores'],
    suggestions: row.suggestions as AnalysisRecord['suggestions'],
    metrics: row.metrics as AnalysisRecord['metrics'],
    created_at: row.created_at,
  };
}

export async function saveAnalysis(
  filename: string,
  fileType: FileType,
  result: AnalysisResult,
): Promise<AnalysisRecord | null> {
  const { data, error } = await supabase
    .from('analyses')
    .insert({
      filename,
      file_type: fileType,
      extracted_text: result.extractedText,
      scores: result.scores,
      suggestions: result.suggestions,
      metrics: result.metrics,
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to save analysis:', error.message);
    return null;
  }

  return mapRow(data as DbRow);
}

export async function fetchAnalyses(): Promise<AnalysisRecord[]> {
  const { data, error } = await supabase
    .from('analyses')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('Failed to fetch analyses:', error.message);
    return [];
  }

  return (data as DbRow[]).map(mapRow);
}

export async function deleteAnalysis(id: string): Promise<boolean> {
  const { error } = await supabase.from('analyses').delete().eq('id', id);
  if (error) {
    console.error('Failed to delete analysis:', error.message);
    return false;
  }
  return true;
}
