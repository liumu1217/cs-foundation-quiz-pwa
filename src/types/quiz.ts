export type QuestionType = 'single' | 'boolean' | 'fill' | 'essay';

export type Category =
  | '计算机系统基础'
  | 'Windows 操作系统'
  | 'Word 文字处理'
  | 'Excel 电子表格'
  | 'PowerPoint 演示文稿'
  | '计算机网络与 Internet'
  | '人工智能通识';

export interface Question {
  id: string;
  type: QuestionType;
  category: Category;
  question: string;
  options?: string[];
  answer: string | boolean;
  aliases?: string[];
  explanation: string;
  knowledgePoint: string;
  difficulty: 1 | 2 | 3;
  correctionNote?: string | null;
  isKeyFocus?: boolean;
  sourceTag?: string;
}

export interface BankStats {
  totalRaw: number;
  dedupRemoved: number;
  totalFinal: number;
  correctedCount: number;
  filledAnswerCount: number;
  keyFocusCount?: number;
  keyFocusNewCount?: number;
  keyFocusMergedCount?: number;
  byCategory: Record<Category, number>;
  byType: Record<QuestionType, number>;
}

export type ThemeId = 'ivory' | 'warm' | 'dark' | 'slate';
export type FontSizeId = 'sm' | 'md' | 'lg';

export interface AnswerRecord {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string | boolean;
  answeredAt: number;
}

export interface WrongItem {
  questionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: number;
}

export interface MockExamRecord {
  id: string;
  date: number;
  totalQuestions: number;
  correctCount: number;
  score: number;
  durationSec: number;
  categoryBreakdown: Record<string, { total: number; correct: number }>;
  questionIds: string[];
  userAnswers: Record<string, string | boolean>;
}

export interface UserPreferences {
  theme: ThemeId;
  fontSize: FontSizeId;
  autoNextOnCorrect: boolean;
  autoRemoveWrongAfterTwo: boolean;
}
