import React, { useState, useMemo } from 'react';
import { ArrowLeft, Trash2, Play, CheckCircle2 } from 'lucide-react';
import { ALL_QUESTIONS, CATEGORIES } from '../data';
import type { Category } from '../types/quiz';
import type { QuizState } from '../store/useQuizStore';
import { RichQuestionText } from '../components/RichQuestionText';

interface WrongBookViewProps {
  state: QuizState;
  onBack: () => void;
  onStartPractice: (ids: string[], title: string) => void;
  onRemoveWrong: (qid: string) => void;
}

export const WrongBookView: React.FC<WrongBookViewProps> = ({
  state,
  onBack,
  onStartPractice,
  onRemoveWrong,
}) => {
  const [catFilter, setCatFilter] = useState<Category | '全部'>('全部');

  const wrongQuestions = useMemo(() => {
    const items = Object.keys(state.wrongBook)
      .map((id) => ({
        q: ALL_QUESTIONS.find((item) => item.id === id),
        meta: state.wrongBook[id],
      }))
      .filter((x) => Boolean(x.q)) as { q: (typeof ALL_QUESTIONS)[number]; meta: (typeof state.wrongBook)[string] }[];

    items.sort((a, b) => b.meta.lastWrongAt - a.meta.lastWrongAt);
    if (catFilter !== '全部') {
      return items.filter((x) => x.q.category === catFilter);
    }
    return items;
  }, [state.wrongBook, catFilter]);

  return (
    <div className="space-y-4 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-semibold text-lg text-[var(--text-primary)]">智能错题集</h2>
            <p className="text-xs text-[var(--text-muted)]">
              当前共 {wrongQuestions.length} 道错题
              {state.preferences.autoRemoveWrongAfterTwo ? '（连续答对 2 次自动移出）' : ''}
            </p>
          </div>
        </div>

        {wrongQuestions.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onStartPractice(
                wrongQuestions.map((x) => x.q.id),
                '错题集攻坚重刷'
              )
            }
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--danger)] text-white text-xs font-semibold"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>重刷全部错题</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCatFilter('全部')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 border ${
            catFilter === '全部'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
              : 'border-[var(--border-color)] text-[var(--text-secondary)]'
          }`}
        >
          全部
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 border ${
              catFilter === c
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-color)] text-[var(--text-secondary)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {wrongQuestions.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-[var(--success)] mx-auto" />
          <div className="font-medium text-sm text-[var(--text-primary)]">太棒了，当前没有错题！</div>
          <p className="text-xs text-[var(--text-muted)]">继续保持，去挑战模拟考试检验实力吧。</p>
        </div>
      ) : (
        <div className="space-y-3">
          {wrongQuestions.map(({ q, meta }) => (
            <div key={q.id} className="card-surface rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                    {q.category}
                  </span>
                  <span className="text-[var(--danger)] font-medium">
                    错 {meta.wrongCount} 次
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveWrong(q.id)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                  title="移出错题集"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                <RichQuestionText text={q.question} />
              </div>
              <div className="text-xs text-[var(--success)] font-medium">
                正确答案：
                {q.type === 'boolean' ? (q.answer ? '正确' : '错误') : String(q.answer)}
              </div>
              <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-muted)]/70 rounded-xl p-2.5">
                {q.explanation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
