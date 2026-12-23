import { useState, useEffect, useCallback } from 'react';
import type {
  AnswerRecord,
  FontSizeId,
  MockExamRecord,
  Question,
  ThemeId,
  UserPreferences,
  WrongItem,
} from '../types/quiz';

const STORAGE_KEY = 'cs_quiz_pwa_state_v1';

const THEME_META_COLORS: Record<ThemeId, string> = {
  ivory: '#FAF9F6',
  warm: '#F5EFE6',
  dark: '#09090B',
  slate: '#0F172A',
};

export interface QuizState {
  answers: Record<string, AnswerRecord>;
  wrongBook: Record<string, WrongItem>;
  favorites: string[];
  notes: Record<string, string>;
  examHistory: MockExamRecord[];
  studyDates: string[];
  lastPractice?: {
    category: string;
    questionId: string;
  };
  preferences: UserPreferences;
}

const DEFAULT_STATE: QuizState = {
  answers: {},
  wrongBook: {},
  favorites: [],
  notes: {},
  examHistory: [],
  studyDates: [],
  preferences: {
    theme: 'ivory',
    fontSize: 'md',
    autoNextOnCorrect: false,
    autoRemoveWrongAfterTwo: true,
  },
};

function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calcStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  // If today not studied yet, check starting from yesterday
  const todayStr = getTodayStr();
  if (!set.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const day = String(cursor.getDate()).padStart(2, '0');
    const s = `${y}-${m}-${day}`;
    if (set.has(s)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function loadState(): QuizState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      preferences: {
        ...DEFAULT_STATE.preferences,
        ...(parsed.preferences || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useQuizStore() {
  const [state, setState] = useState<QuizState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const theme = state.preferences.theme;
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[theme]);
    }
  }, [state.preferences.theme]);

  const recordAnswer = useCallback(
    (q: Question, userAnswer: string | boolean, isCorrect: boolean, fromCategory = '全部') => {
      const now = Date.now();
      const today = getTodayStr();
      setState((prev) => {
        const nextAnswers: Record<string, AnswerRecord> = {
          ...prev.answers,
          [q.id]: {
            questionId: q.id,
            isCorrect,
            userAnswer,
            answeredAt: now,
          },
        };

        const nextWrongBook = { ...prev.wrongBook };
        if (!isCorrect) {
          const existing = nextWrongBook[q.id];
          nextWrongBook[q.id] = {
            questionId: q.id,
            wrongCount: (existing?.wrongCount ?? 0) + 1,
            consecutiveCorrect: 0,
            lastWrongAt: now,
          };
        } else if (nextWrongBook[q.id]) {
          const nextConsec = nextWrongBook[q.id].consecutiveCorrect + 1;
          if (prev.preferences.autoRemoveWrongAfterTwo && nextConsec >= 2) {
            delete nextWrongBook[q.id];
          } else {
            nextWrongBook[q.id] = {
              ...nextWrongBook[q.id],
              consecutiveCorrect: nextConsec,
            };
          }
        }

        const nextDates = prev.studyDates.includes(today)
          ? prev.studyDates
          : [...prev.studyDates, today];

        return {
          ...prev,
          answers: nextAnswers,
          wrongBook: nextWrongBook,
          studyDates: nextDates,
          lastPractice: {
            category: fromCategory,
            questionId: q.id,
          },
        };
      });
    },
    []
  );

  const toggleFavorite = useCallback((qid: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(qid);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== qid)
          : [qid, ...prev.favorites],
      };
    });
  }, []);

  const saveNote = useCallback((qid: string, note: string) => {
    setState((prev) => {
      const next = { ...prev.notes };
      if (!note.trim()) {
        delete next[qid];
      } else {
        next[qid] = note;
      }
      return { ...prev, notes: next };
    });
  }, []);

  const removeWrong = useCallback((qid: string) => {
    setState((prev) => {
      const next = { ...prev.wrongBook };
      delete next[qid];
      return { ...prev, wrongBook: next };
    });
  }, []);

  const saveMockExam = useCallback(
    (record: MockExamRecord, questions: Question[]) => {
      const today = getTodayStr();
      const now = Date.now();
      setState((prev) => {
        const nextAnswers = { ...prev.answers };
        const nextWrongBook = { ...prev.wrongBook };
        for (const q of questions) {
          const ua = record.userAnswers[q.id];
          if (ua === undefined) continue;
          const isCorrect =
            q.type === 'boolean'
              ? ua === q.answer
              : q.type === 'fill'
                ? (() => {
                    const norm = (s: string) =>
                      s
                        .replace(/[\uFF01-\uFF5E]/g, (c) =>
                          String.fromCharCode(c.charCodeAt(0) - 0xfee0)
                        )
                        .replace(/\s+/g, '')
                        .toLowerCase()
                        .trim();
                    const candidates = [String(q.answer), ...(q.aliases || [])];
                    return candidates.some((c) => norm(c) === norm(String(ua)));
                  })()
                : String(ua).trim().toLowerCase() === String(q.answer).trim().toLowerCase();
          nextAnswers[q.id] = {
            questionId: q.id,
            isCorrect,
            userAnswer: ua,
            answeredAt: now,
          };
          if (!isCorrect) {
            const ex = nextWrongBook[q.id];
            nextWrongBook[q.id] = {
              questionId: q.id,
              wrongCount: (ex?.wrongCount ?? 0) + 1,
              consecutiveCorrect: 0,
              lastWrongAt: now,
            };
          }
        }
        const nextDates = prev.studyDates.includes(today)
          ? prev.studyDates
          : [...prev.studyDates, today];
        return {
          ...prev,
          answers: nextAnswers,
          wrongBook: nextWrongBook,
          examHistory: [record, ...prev.examHistory].slice(0, 50),
          studyDates: nextDates,
        };
      });
    },
    []
  );

  const setPreference = useCallback(
    <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
      setState((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [key]: value,
        },
      }));
    },
    []
  );

  const setTheme = useCallback(
    (theme: ThemeId) => setPreference('theme', theme),
    [setPreference]
  );

  const setFontSize = useCallback(
    (fontSize: FontSizeId) => setPreference('fontSize', fontSize),
    [setPreference]
  );

  const exportData = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importData = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || !parsed.answers) {
        return false;
      }
      setState({
        ...DEFAULT_STATE,
        ...parsed,
        preferences: {
          ...DEFAULT_STATE.preferences,
          ...(parsed.preferences || {}),
        },
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAll = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      preferences: prev.preferences,
    }));
  }, []);

  return {
    state,
    recordAnswer,
    toggleFavorite,
    saveNote,
    removeWrong,
    saveMockExam,
    setPreference,
    setTheme,
    setFontSize,
    exportData,
    importData,
    resetAll,
  };
}
