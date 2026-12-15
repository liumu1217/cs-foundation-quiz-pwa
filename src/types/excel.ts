export type ExperimentId = '实验一' | '实验二' | '实验三';

export type ExcelQuizItem =
  | {
      kind: 'order';
      prompt: string;
      options: string[];
      answer: string[];
    }
  | {
      kind: 'path';
      prompt: string;
      options: string[];
      answer: number;
      explain: string;
    }
  | {
      kind: 'choice';
      prompt: string;
      options: string[];
      answer: number;
      explain: string;
    }
  | {
      kind: 'fill';
      prompt: string;
      answer: string[];
      placeholder?: string;
      explain?: string;
    }
  | {
      kind: 'selfcheck';
    };

export type AutoCheckFeature =
  | 'mergeCells'
  | 'headerFooter'
  | 'dataValidation'
  | 'comments'
  | 'conditionalFormatting'
  | 'pivotTable'
  | 'chart';

export interface AutoCheckRule {
  sheetName?: string;
  formulas?: string[];
  features?: AutoCheckFeature[];
}

export interface ExcelTask {
  id: string;
  experiment: ExperimentId;
  sheet: string;
  source: string;
  requirement: string;
  path: string[];
  steps: string[];
  formula: string;
  shortcut: string;
  pitfalls: string[];
  verify: string;
  imageRefs?: string[];
  autoCheck?: AutoCheckRule;
  quiz: ExcelQuizItem[];
}

export interface ExcelTaskProgress {
  consecutiveCorrect: number;
  wrongCount: number;
  wrongConsecutiveCorrect: number;
  inWrongBook: boolean;
  lastAnsweredAt: number | null;
  nextDueAt: number | null;
  intervalStep: number; // 0: 10min, 1: 1d, 2: 3d, 3: 7d
  mastered: boolean;
  practiced: boolean;
}

export type RealExamRating = 'full' | 'partial' | 'miss';
export type AutoCheckStatus = 'pass' | 'fail' | 'manual';

export interface RealExamRecord {
  id: string;
  date: number;
  mode: 'mixed' | 'sheets';
  taskIds: string[];
  durationSec: number;
  score: number;
  maxScore: number;
  ratings: Record<string, RealExamRating>;
  autoCheckSummary?: Record<string, AutoCheckStatus>;
}

export interface QuickExamRecord {
  id: string;
  date: number;
  total: number;
  correct: number;
  score: number;
  durationSec: number;
}

export interface ExcelPracticeState {
  progress: Record<string, ExcelTaskProgress>;
  realExamHistory: RealExamRecord[];
  quickExamHistory: QuickExamRecord[];
}
