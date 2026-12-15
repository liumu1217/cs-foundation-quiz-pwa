import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Grid,
  Star,
  BookOpenCheck,
} from 'lucide-react';
import { ALL_QUESTIONS, CATEGORIES, KEY_FOCUS_GROUPS } from '../data';
import type { Category, Question, QuestionType } from '../types/quiz';
import type { QuizState } from '../store/useQuizStore';
import { QuestionCard } from '../components/QuestionCard';
import { AnswerSheetDrawer } from '../components/AnswerSheetDrawer';

interface PracticeViewProps {
  state: QuizState;
  initialCategory?: Category | '全部';
  random?: boolean;
  startId?: string;
  onlyIds?: string[];
  customTitle?: string;
  initialOnlyKeyFocus?: boolean;
  initialSourceTag?: string;
  onBack: () => void;
  onRecordAnswer: (q: Question, userAns: string | boolean, isCorrect: boolean, cat: string) => void;
  onToggleFavorite: (qid: string) => void;
  onSaveNote: (qid: string, note: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  state,
  initialCategory = '全部',
  random = false,
  startId,
  onlyIds,
  customTitle,
  initialOnlyKeyFocus = false,
  initialSourceTag = 'all',
  onBack,
  onRecordAnswer,
  onToggleFavorite,
  onSaveNote,
}) => {
  const [category, setCategory] = useState<Category | '全部'>(initialCategory);
  const [qType, setQType] = useState<QuestionType | 'all'>('all');
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const [onlyKeyFocus, setOnlyKeyFocus] = useState(initialOnlyKeyFocus);
  const [sourceTag, setSourceTag] = useState(initialSourceTag);
  const [reciteMode, setReciteMode] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Session answers allow re-answering in current session cleanly
  const [sessionAnswers, setSessionAnswers] = useState<
    Record<string, { val: string | boolean; ok: boolean }>
  >({});

  const filteredList = useMemo(() => {
    let list = onlyIds
      ? ALL_QUESTIONS.filter((q) => onlyIds.includes(q.id))
      : ALL_QUESTIONS;

    if (category !== '全部') {
      list = list.filter((q) => q.category === category);
    }
    if (qType !== 'all') {
      list = list.filter((q) => q.type === qType);
    }
    if (onlyUnanswered) {
      list = list.filter((q) => !state.answers[q.id]);
    }
    if (onlyKeyFocus) {
      list = list.filter((q) => q.isKeyFocus);
    }
    if (sourceTag !== 'all') {
      list = list.filter((q) => q.sourceTag === sourceTag);
    }
    if (random) {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    return list;
  }, [category, qType, onlyUnanswered, onlyKeyFocus, sourceTag, random, onlyIds]);

  const [currentIdx, setCurrentIdx] = useState(() => {
    if (startId) {
      const i = filteredList.findIndex((q) => q.id === startId);
      return i >= 0 ? i : 0;
    }
    return 0;
  });

  useEffect(() => {
    if (currentIdx >= filteredList.length) {
      setCurrentIdx(0);
    }
  }, [filteredList.length]);

  const currentQ = filteredList[currentIdx];

  const handleAnswer = (val: string | boolean, ok: boolean) => {
    if (!currentQ) return;
    setSessionAnswers((prev) => ({ ...prev, [currentQ.id]: { val, ok } }));
    onRecordAnswer(currentQ, val, ok, category);
    if (ok && state.preferences.autoNextOnCorrect && currentIdx < filteredList.length - 1) {
      setTimeout(() => {
        setCurrentIdx((i) => Math.min(filteredList.length - 1, i + 1));
      }, 450);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(filteredList.length - 1, i + 1));
      } else if (e.key.toLowerCase() === 's' && currentQ) {
        onToggleFavorite(currentQ.id);
      } else if (
        currentQ &&
        currentQ.type === 'single' &&
        !sessionAnswers[currentQ.id] &&
        !reciteMode
      ) {
        const map: Record<string, string> = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', a: 'A', b: 'B', c: 'C', d: 'D' };
        const letter = map[e.key.toLowerCase()];
        if (letter && currentQ.options && letter.charCodeAt(0) - 65 < currentQ.options.length) {
          handleAnswer(letter, letter === currentQ.answer);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQ, filteredList.length, sessionAnswers, reciteMode]);

  // Touch swipe left/right
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && currentIdx < filteredList.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else if (dx > 0 && currentIdx > 0) {
        setCurrentIdx((i) => i - 1);
      }
    }
  };

  return (
    <div className="pb-24" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)] text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-semibold text-base text-[var(--text-primary)]">
              {customTitle || (random ? '随机乱序刷题' : '专项刷题练习')}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">共 {filteredList.length} 题</p>
          </div>
        </div>

        {/* Practice vs Recite Toggle */}
        <div className="flex items-center rounded-xl p-1 bg-[var(--bg-muted)] border border-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setReciteMode(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !reciteMode
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs'
                : 'text-[var(--text-muted)]'
            }`}
          >
            练习模式
          </button>
          <button
            type="button"
            onClick={() => setReciteMode(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
              reciteMode
                ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-2xs'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>背题模式</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      {!onlyIds && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as Category | '全部');
              setCurrentIdx(0);
            }}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs text-[var(--text-primary)]"
          >
            <option value="全部">全部模块</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={qType}
            onChange={(e) => {
              setQType(e.target.value as QuestionType | 'all');
              setCurrentIdx(0);
            }}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs text-[var(--text-primary)]"
          >
            <option value="all">全部题型</option>
            <option value="single">单选题</option>
            <option value="boolean">判断题</option>
            <option value="fill">填空题</option>
            <option value="essay">简答题</option>
          </select>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyUnanswered}
              onChange={(e) => {
                setOnlyUnanswered(e.target.checked);
                setCurrentIdx(0);
              }}
              className="accent-[var(--accent)]"
            />
            <span>仅看未做</span>
          </label>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs font-medium text-amber-500 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyKeyFocus}
              onChange={(e) => {
                const checked = e.target.checked;
                setOnlyKeyFocus(checked);
                if (!checked) setSourceTag('all');
                setCurrentIdx(0);
              }}
              className="accent-amber-500"
            />
            <span>⭐ 仅看重点题</span>
          </label>

          {onlyKeyFocus && (
            <select
              value={sourceTag}
              onChange={(e) => {
                setSourceTag(e.target.value);
                setCurrentIdx(0);
              }}
              className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-[var(--bg-card)] text-xs text-[var(--text-primary)]"
            >
              <option value="all">全部 4 组重点</option>
              {KEY_FOCUS_GROUPS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Question Area */}
      {currentQ ? (
        <QuestionCard
          question={currentQ}
          index={currentIdx}
          total={filteredList.length}
          userAnswer={sessionAnswers[currentQ.id]?.val}
          isFavorite={state.favorites.includes(currentQ.id)}
          note={state.notes[currentQ.id]}
          reciteMode={reciteMode}
          onAnswer={handleAnswer}
          onToggleFavorite={() => onToggleFavorite(currentQ.id)}
          onSaveNote={(txt) => onSaveNote(currentQ.id, txt)}
        />
      ) : (
        <div className="card-surface rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          当前筛选条件下暂无题目，试试取消“仅看未做”或切换其他模块吧。
        </div>
      )}

      {/* Fixed Bottom Action Bar */}
      {filteredList.length > 0 && currentQ && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-color)] bg-[var(--bg-card)]/95 backdrop-blur-md safe-bottom">
          <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-sm font-medium disabled:opacity-40 hover:bg-[var(--bg-muted)]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一题</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] text-xs font-medium text-[var(--text-primary)]"
              >
                <Grid className="w-4 h-4" />
                <span>
                  {currentIdx + 1}/{filteredList.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(currentQ.id)}
                className="p-2.5 rounded-xl border border-[var(--border-color)]"
                aria-label="收藏"
              >
                <Star
                  className={`w-4 h-4 ${
                    state.favorites.includes(currentQ.id)
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-[var(--text-muted)]'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              disabled={currentIdx >= filteredList.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(filteredList.length - 1, i + 1))}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium disabled:opacity-40"
            >
              <span>下一题</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <AnswerSheetDrawer
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        questions={filteredList}
        currentIndex={currentIdx}
        onSelect={(idx) => setCurrentIdx(idx)}
        getStatus={(q) => {
          const sa = sessionAnswers[q.id];
          if (sa) return sa.ok ? 'correct' : 'wrong';
          const prev = state.answers[q.id];
          if (prev) return prev.isCorrect ? 'correct' : 'wrong';
          return 'unanswered';
        }}
      />
    </div>
  );
};
