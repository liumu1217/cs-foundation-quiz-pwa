import { useState, useEffect, useCallback } from 'react';
import type {
  ExcelPracticeState,
  ExcelTask,
  ExcelTaskProgress,
  QuickExamRecord,
  RealExamRecord,
} from '../types/excel';

export const EXCEL_STORAGE_KEY = 'excel-practice-v1';

// Intervals: 10 minutes -> 1 day -> 3 days -> 7 days
export const REVIEW_INTERVALS_MS = [
  10 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
] as const;

export const DEFAULT_TASK_PROGRESS: ExcelTaskProgress = {
  consecutiveCorrect: 0,
  wrongCount: 0,
  wrongConsecutiveCorrect: 0,
  inWrongBook: false,
  lastAnsweredAt: null,
  nextDueAt: null,
  intervalStep: 0,
  mastered: false,
  practiced: false,
};

const DEFAULT_EXCEL_STATE: ExcelPracticeState = {
  progress: {},
  realExamHistory: [],
  quickExamHistory: [],
};

function checkStorageAvailable(): boolean {
  try {
    const testKey = '__excel_ls_test__';
    localStorage.setItem(testKey, '1');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function loadExcelState(): ExcelPracticeState {
  try {
    const raw = localStorage.getItem(EXCEL_STORAGE_KEY);
    if (!raw) return DEFAULT_EXCEL_STATE;
    const parsed = JSON.parse(raw);
    return {
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      realExamHistory: Array.isArray(parsed.realExamHistory) ? parsed.realExamHistory : [],
      quickExamHistory: Array.isArray(parsed.quickExamHistory) ? parsed.quickExamHistory : [],
    };
  } catch {
    return DEFAULT_EXCEL_STATE;
  }
}

export function getTaskProgress(
  state: ExcelPracticeState,
  taskId: string
): ExcelTaskProgress {
  return state.progress[taskId] ?? DEFAULT_TASK_PROGRESS;
}

export function isTaskDueToday(p: ExcelTaskProgress, now = Date.now()): boolean {
  if (p.nextDueAt === null) return false;
  return p.nextDueAt <= now;
}

/**
 * Priority:
 * 0: Overdue wrong-book tasks (earliest due first)
 * 1: Overdue normal tasks (earliest due first)
 * 2: Unseen tasks (never answered, keep original order)
 * 3: Future scheduled tasks (earliest due first)
 */
export function getPracticeQueue(
  tasks: ExcelTask[],
  progressMap: Record<string, ExcelTaskProgress>,
  now = Date.now()
): ExcelTask[] {
  const scored = tasks.map((task, idx) => {
    const p = progressMap[task.id] ?? DEFAULT_TASK_PROGRESS;
    let bucket = 2;
    let tie = idx;
    if (p.lastAnsweredAt === null) {
      bucket = 2;
      tie = idx;
    } else if (p.nextDueAt !== null && p.nextDueAt <= now) {
      bucket = p.inWrongBook ? 0 : 1;
      tie = p.nextDueAt;
    } else {
      bucket = 3;
      tie = p.nextDueAt ?? Number.MAX_SAFE_INTEGER;
    }
    return { task, bucket, tie, idx };
  });

  scored.sort((a, b) => {
    if (a.bucket !== b.bucket) return a.bucket - b.bucket;
    if (a.tie !== b.tie) return a.tie - b.tie;
    return a.idx - b.idx;
  });

  return scored.map((s) => s.task);
}

export function applyTaskResult(
  prev: ExcelTaskProgress | undefined,
  isCorrect: boolean,
  now = Date.now()
): ExcelTaskProgress {
  const cur = prev ?? DEFAULT_TASK_PROGRESS;
  if (isCorrect) {
    const nextStep = cur.lastAnsweredAt === null ? 0 : Math.min(3, cur.intervalStep + 1);
    const nextConsec = cur.consecutiveCorrect + 1;
    const nextDueAt = now + REVIEW_INTERVALS_MS[nextStep];
    const mastered = nextConsec >= 3 && nextStep === 3;

    let inWrongBook = cur.inWrongBook;
    let wrongConsecutiveCorrect = cur.wrongConsecutiveCorrect;
    if (inWrongBook) {
      wrongConsecutiveCorrect += 1;
      if (wrongConsecutiveCorrect >= 3) {
        inWrongBook = false;
        wrongConsecutiveCorrect = 0;
      }
    }

    return {
      ...cur,
      consecutiveCorrect: nextConsec,
      wrongConsecutiveCorrect,
      inWrongBook,
      lastAnsweredAt: now,
      nextDueAt,
      intervalStep: nextStep,
      mastered,
    };
  }

  return {
    ...cur,
    consecutiveCorrect: 0,
    wrongCount: cur.wrongCount + 1,
    wrongConsecutiveCorrect: 0,
    inWrongBook: true,
    lastAnsweredAt: now,
    nextDueAt: now + REVIEW_INTERVALS_MS[0],
    intervalStep: 0,
    mastered: false,
  };
}

export function useExcelStore() {
  const [state, setState] = useState<ExcelPracticeState>(loadExcelState);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(checkStorageAvailable);

  useEffect(() => {
    try {
      localStorage.setItem(EXCEL_STORAGE_KEY, JSON.stringify(state));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [state]);

  const recordResult = useCallback((taskId: string, isCorrect: boolean) => {
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [taskId]: applyTaskResult(prev.progress[taskId], isCorrect, now),
      },
    }));
  }, []);

  const togglePracticed = useCallback((taskId: string) => {
    setState((prev) => {
      const cur = prev.progress[taskId] ?? DEFAULT_TASK_PROGRESS;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [taskId]: {
            ...cur,
            practiced: !cur.practiced,
          },
        },
      };
    });
  }, []);

  const removeWrong = useCallback((taskId: string) => {
    setState((prev) => {
      const cur = prev.progress[taskId];
      if (!cur) return prev;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [taskId]: {
            ...cur,
            inWrongBook: false,
            wrongConsecutiveCorrect: 0,
          },
        },
      };
    });
  }, []);

  const saveQuickExam = useCallback(
    (record: QuickExamRecord, wrongTaskIds: string[]) => {
      const now = Date.now();
      setState((prev) => {
        const nextProgress = { ...prev.progress };
        for (const tid of wrongTaskIds) {
          nextProgress[tid] = applyTaskResult(nextProgress[tid], false, now);
        }
        return {
          ...prev,
          progress: nextProgress,
          quickExamHistory: [record, ...prev.quickExamHistory].slice(0, 30),
        };
      });
    },
    []
  );

  const saveRealExam = useCallback((record: RealExamRecord) => {
    const now = Date.now();
    setState((prev) => {
      const nextProgress = { ...prev.progress };
      for (const tid of record.taskIds) {
        const rating = record.ratings[tid];
        if (rating === 'miss' || rating === 'partial') {
          nextProgress[tid] = applyTaskResult(nextProgress[tid], false, now);
        } else if (rating === 'full') {
          const cur = nextProgress[tid] ?? DEFAULT_TASK_PROGRESS;
          nextProgress[tid] = {
            ...applyTaskResult(cur, true, now),
            practiced: true,
          };
        }
      }
      return {
        ...prev,
        progress: nextProgress,
        realExamHistory: [record, ...prev.realExamHistory].slice(0, 30),
      };
    });
  }, []);

  const exportExcelData = useCallback(() => state, [state]);

  const importExcelData = useCallback((incoming: unknown): boolean => {
    if (!incoming || typeof incoming !== 'object') return false;
    const obj = incoming as Partial<ExcelPracticeState>;
    if (!obj.progress || typeof obj.progress !== 'object') return false;
    setState({
      progress: obj.progress,
      realExamHistory: Array.isArray(obj.realExamHistory) ? obj.realExamHistory : [],
      quickExamHistory: Array.isArray(obj.quickExamHistory) ? obj.quickExamHistory : [],
    });
    return true;
  }, []);

  const resetExcel = useCallback(() => {
    setState(DEFAULT_EXCEL_STATE);
  }, []);

  return {
    state,
    storageAvailable,
    recordResult,
    togglePracticed,
    removeWrong,
    saveQuickExam,
    saveRealExam,
    exportExcelData,
    importExcelData,
    resetExcel,
  };
}
