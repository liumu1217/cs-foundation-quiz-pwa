import React, { useMemo } from 'react';
import { ArrowLeft, Star, Play } from 'lucide-react';
import { ALL_QUESTIONS } from '../data';
import type { QuizState } from '../store/useQuizStore';
import { RichQuestionText } from '../components/RichQuestionText';

interface FavoritesViewProps {
  state: QuizState;
  onBack: () => void;
  onStartPractice: (ids: string[], title: string) => void;
  onToggleFavorite: (qid: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  state,
  onBack,
  onStartPractice,
  onToggleFavorite,
}) => {
  const favQuestions = useMemo(
    () =>
      state.favorites
        .map((id) => ALL_QUESTIONS.find((q) => q.id === id))
        .filter(Boolean) as typeof ALL_QUESTIONS,
    [state.favorites]
  );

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
            <h2 className="font-semibold text-lg text-[var(--text-primary)]">我的收藏夹</h2>
            <p className="text-xs text-[var(--text-muted)]">共收藏 {favQuestions.length} 题</p>
          </div>
        </div>

        {favQuestions.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onStartPractice(
                favQuestions.map((q) => q.id),
                '收藏夹专项重刷'
              )
            }
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>重刷收藏题</span>
          </button>
        )}
      </div>

      {favQuestions.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center space-y-2">
          <Star className="w-10 h-10 text-amber-400 mx-auto" />
          <div className="font-medium text-sm text-[var(--text-primary)]">暂无收藏题目</div>
          <p className="text-xs text-[var(--text-muted)]">刷题时点击右上角星标即可收藏重点难题。</p>
        </div>
      ) : (
        <div className="space-y-3">
          {favQuestions.map((q) => (
            <div key={q.id} className="card-surface rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                  {q.category} · {q.id}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(q.id)}
                  className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10"
                  title="取消收藏"
                >
                  <Star className="w-4 h-4 fill-amber-500" />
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
