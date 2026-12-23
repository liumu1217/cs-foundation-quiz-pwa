import { useCallback, useEffect, useState } from 'react';
import type {
  AiTeacherConfig,
  ExcelExamHistoryItem,
  ExcelSkillCategory,
  ExcelStoreState,
  GradingReport,
} from '../types/excel';
import { DEFAULT_AI_CONFIG } from '../utils/excel/aiTeacher';

const STORAGE_KEY = 'cs_quiz_excel_v2_state';

const INITIAL_STATE: ExcelStoreState = {
  examHistory: [],
  weakQuestionIds: [],
  lastReport: null,
  aiConfig: DEFAULT_AI_CONFIG,
};

function loadInitialState(): { state: ExcelStoreState; available: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: INITIAL_STATE, available: true };
    const parsed = JSON.parse(raw) as Partial<ExcelStoreState>;
    return {
      state: {
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
        weakQuestionIds: Array.isArray(parsed.weakQuestionIds) ? parsed.weakQuestionIds : [],
        lastReport: parsed.lastReport ?? null,
        aiConfig: {
          ...DEFAULT_AI_CONFIG,
          ...(parsed.aiConfig || {}),
        },
      },
      available: true,
    };
  } catch {
    return { state: INITIAL_STATE, available: false };
  }
}

export function useExcelStore() {
  const [init] = useState(loadInitialState);
  const [state, setState] = useState<ExcelStoreState>(init.state);
  const storageAvailable = init.available;

  useEffect(() => {
    if (!storageAvailable) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state, storageAvailable]);

  const recordExamReport = useCallback((report: GradingReport) => {
    setState((prev) => {
      const wrongQs = report.items.filter((i) => i.status !== 'full');
      const wrongIds = wrongQs.map((i) => i.questionId);
      const passedIds = new Set(report.items.filter((i) => i.status === 'full').map((i) => i.questionId));
      const weakCats = Array.from(new Set(wrongQs.map((i) => i.category))) as ExcelSkillCategory[];

      const nextWeakSet = new Set(prev.weakQuestionIds);
      wrongIds.forEach((id) => nextWeakSet.add(id));
      passedIds.forEach((id) => nextWeakSet.delete(id));

      const historyItem: ExcelExamHistoryItem = {
        id: report.id,
        paperTitle: report.paperTitle,
        submittedAt: report.submittedAt,
        earnedPoints: report.earnedPoints,
        totalPoints: report.totalPoints,
        percentage: report.percentage,
        weakQuestionIds: wrongIds,
        weakCategories: weakCats,
      };

      return {
        ...prev,
        examHistory: [historyItem, ...prev.examHistory].slice(0, 30),
        weakQuestionIds: Array.from(nextWeakSet),
        lastReport: report,
      };
    });
  }, []);

  const updateReportAiFeedback = useCallback((reportId: string, feedback: string) => {
    setState((prev) => {
      if (!prev.lastReport || prev.lastReport.id !== reportId) return prev;
      return {
        ...prev,
        lastReport: {
          ...prev.lastReport,
          aiFeedback: feedback,
        },
      };
    });
  }, []);

  const updateAiConfig = useCallback((aiConfig: AiTeacherConfig) => {
    setState((prev) => ({ ...prev, aiConfig }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      examHistory: [],
      weakQuestionIds: [],
      lastReport: null,
    }));
  }, []);

  const exportExcelData = useCallback(() => {
    return {
      examHistory: state.examHistory,
      weakQuestionIds: state.weakQuestionIds,
      // 安全：导出备份时剥离 API Key
      aiConfig: {
        ...state.aiConfig,
        apiKey: '',
      },
    };
  }, [state]);

  const importExcelData = useCallback((data: unknown): boolean => {
    if (!data || typeof data !== 'object') return false;
    const obj = data as Partial<ExcelStoreState>;
    setState((prev) => ({
      examHistory: Array.isArray(obj.examHistory) ? obj.examHistory : prev.examHistory,
      weakQuestionIds: Array.isArray(obj.weakQuestionIds) ? obj.weakQuestionIds : prev.weakQuestionIds,
      lastReport: prev.lastReport,
      aiConfig: obj.aiConfig
        ? { ...prev.aiConfig, ...obj.aiConfig, apiKey: prev.aiConfig.apiKey || obj.aiConfig.apiKey || '' }
        : prev.aiConfig,
    }));
    return true;
  }, []);

  const resetExcel = useCallback(() => {
    setState(INITIAL_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    state,
    storageAvailable,
    recordExamReport,
    updateReportAiFeedback,
    updateAiConfig,
    clearHistory,
    exportExcelData,
    importExcelData,
    resetExcel,
  };
}
