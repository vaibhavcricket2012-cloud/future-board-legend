export type AppStep = 1 | 2 | 3 | 4;
export type ActiveView = 'steps' | 'dashboard';

export interface ChapterFormula {
  id: string;
  name: string;
  expression: string;
  description: string;
}

export interface ChapterInfo {
  id: number;
  title: string;
  shortTitle: string;
  unit: string;
  basicsSummary: string;
  formulas: ChapterFormula[];
}

export interface StudyGuideContent {
  key: string; // e.g. "ch-1" or "ch-1,2,4"
  chapterIds: number[];
  title: string;
  generatedAt: string;
  tab1Basics: string; // Class 3 to Class 10 Basics Clearance
  tab2Notes: string; // Ultra-Detailed Chapter Notes
  tab3Formulas: string; // Complete Master Formula Sheet
}

export type DifficultyBand = 'Easy' | 'Moderate' | 'Board Level';
export type PracticeMode = 'formula' | 'chapter';

export interface PracticeQuestion {
  id: string; // e.g., "q-1".."q-60"
  number: number; // 1..60
  difficulty: DifficultyBand;
  formulaTag: string;
  questionType: 'MCQ' | 'Assertion-Reason' | 'VSA' | 'SA' | 'LA' | 'Case Study';
  questionText: string;
  options?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption?: 'A' | 'B' | 'C' | 'D';
  solutionSteps: string;
  finalAnswer: string;
}

export interface PracticeBank {
  bankKey: string; // e.g., "ch-1:full" or "ch-1:formula:ch1-hcf-lcm"
  chapterId: number;
  mode: PracticeMode;
  formulaId?: string;
  formulaName?: string;
  generatedAt: string;
  questions: PracticeQuestion[]; // 60 questions (20 Easy + 20 Moderate + 20 Board Level)
}

export interface SolvedProgressMap {
  [questionId: string]: boolean;
}

export type PaperDifficulty = 'Easy' | 'Moderate' | 'Hard' | 'Board Level';
export type PaperMarks = 20 | 40 | 60 | 80;
export type PaperViewMode = 'both' | 'questions' | 'solutions';

export interface SamplePaperSubPart {
  label: string;
  marks: number;
  text: string;
  orText?: string;
  solution: string;
  orSolution?: string;
}

export interface SamplePaperQuestion {
  qNo: number;
  section: 'A' | 'B' | 'C' | 'D' | 'E';
  marks: number;
  type: 'MCQ' | 'Assertion-Reason' | 'VSA' | 'SA' | 'LA' | 'Case Study';
  chapterTag: string;
  topicSignature: string;
  questionText: string;
  options?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  orQuestionText?: string;
  caseSubParts?: SamplePaperSubPart[];
  correctOption?: 'A' | 'B' | 'C' | 'D';
  solutionSteps: string;
  orSolutionSteps?: string;
  finalAnswer: string;
}

export interface SamplePaperSection {
  name: string;
  title: string;
  instruction: string;
  totalMarks: number;
  questions: SamplePaperQuestion[];
}

export interface SamplePaper {
  setId: string;
  createdAt: string;
  chapterIds: number[];
  chapterNames: string[];
  difficulty: PaperDifficulty;
  maxMarks: PaperMarks;
  timeAllowedMinutes: number;
  generalInstructions: string[];
  sections: SamplePaperSection[];
}

export interface DoubtContext {
  sourceLabel: string;
  chapterTitle?: string;
  questionText: string;
  options?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  marks?: number;
  questionType?: string;
}

export interface DoubtExplanation {
  plainEnglishTranslation: string;
  foundationAndFormulaRecall: string;
  ultraDetailedStepByStep: string;
  deepMcqOptionAudit?: string;
  vaibhavProTip: string;
}
