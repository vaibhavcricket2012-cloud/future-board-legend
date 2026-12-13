import {
  DifficultyBand,
  DoubtContext,
  DoubtExplanation,
  PaperDifficulty,
  PaperMarks,
  PracticeMode,
  PracticeQuestion,
  SamplePaper,
  StudyGuideContent,
} from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status})`);
  }
  return payload as T;
}

export async function fetchStudyGuide(
  chapterIds: number[]
): Promise<StudyGuideContent> {
  return postJson<StudyGuideContent>('/api/study-guide', { chapterIds });
}

export async function fetchPracticeBatch(params: {
  chapterId: number;
  mode: PracticeMode;
  formulaId?: string;
  formulaName?: string;
  formulaExpression?: string;
  formulaDescription?: string;
  difficulty: DifficultyBand;
  startNumber: number;
}): Promise<{ questions: PracticeQuestion[] }> {
  return postJson<{ questions: PracticeQuestion[] }>('/api/practice-batch', params);
}

export async function fetchSamplePaper(params: {
  chapterIds: number[];
  difficulty: PaperDifficulty;
  marks: PaperMarks;
  setId: string;
  previousSignatures: string[];
}): Promise<SamplePaper> {
  return postJson<SamplePaper>('/api/sample-paper', params);
}

export async function fetchDoubtExplanation(
  ctx: DoubtContext
): Promise<DoubtExplanation> {
  return postJson<DoubtExplanation>('/api/explain-doubt', ctx);
}
