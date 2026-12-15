import React, { useState } from 'react';
import { CheckCircle2, Trash2, RotateCcw } from 'lucide-react';
import type { ExcelPracticeState, ExcelTask, ExperimentId } from '../../types/excel';
import { getTaskProgress } from '../../store/useExcelStore';
import { ExcelQuizWidget } from './ExcelQuizWidget';

interface ExcelWrongBookProps {
  tasks: ExcelTask[];
  state: ExcelPracticeState;
  onRecordResult: (taskId: string, isCorrect: boolean) => void;
  onRemoveWrong: (taskId: string) => void;
}

export const ExcelWrongBook: React.FC<ExcelWrongBookProps> = ({
  tasks,
  state,
  onRecordResult,
  onRemoveWrong,
}) => {
  const [expFilter, setExpFilter] = useState<'全部' | ExperimentId>('全部');
  const [redoTaskId, setRedoTaskId] = useState<string | null>(null);

  const wrongTasks = tasks.filter((t) => {
    const p = getTaskProgress(state, t.id);
    if (!p.inWrongBook) return false;
    if (expFilter !== '全部' && t.experiment !== expFilter) return false;
    return true;
  });

  const redoTask = redoTaskId ? tasks.find((t) => t.id === redoTaskId) : null;

  return (
    <div className="space-y-4 pb-6">
      {/* Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(['全部', '实验一', '实验二', '实验三'] as const).map((exp) => (
          <button
            key={exp}
            type="button"
            onClick={() => setExpFilter(exp)}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold border ${
              expFilter === exp
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-color)] text-[var(--text-secondary)]'
            }`}
          >
            {exp}
          </button>
        ))}
      </div>

      {/* Inline Redo Modal/Panel */}
      {redoTask && (
        <div className="card-surface rounded-2xl p-4 sm:p-5 border-[var(--accent)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm text-[var(--accent-text)]">
              错题重做 · {redoTask.id}
            </span>
            <button
              type="button"
              onClick={() => setRedoTaskId(null)}
              className="min-h-[44px] px-3 rounded-xl border border-[var(--border-color)] text-xs font-semibold"
            >
              收起
            </button>
          </div>
          <ExcelQuizWidget
            key={`redo-${redoTask.id}`}
            task={redoTask}
            quizItem={
              redoTask.quiz.find((q) => q.kind !== 'selfcheck') ?? redoTask.quiz[0]
            }
            onSubmitted={(ok) => onRecordResult(redoTask.id, ok)}
          />
        </div>
      )}

      {wrongTasks.length === 0 ? (
        <div className="card-surface rounded-2xl p-8 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-[var(--success)] mx-auto" />
          <div className="font-bold text-sm text-[var(--text-primary)]">
            当前错题本为空
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            练习或模考中答错的题目会自动进入这里，连续答对 3 次后自动移出。
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {wrongTasks.map((t) => {
            const p = getTaskProgress(state, t.id);
            return (
              <div key={t.id} className="card-surface rounded-2xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--danger-soft)] text-[var(--danger)] font-mono text-xs font-bold">
                      {t.id}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{t.source}</span>
                  </div>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    错 {p.wrongCount} 次 · 需再连对 {Math.max(0, 3 - p.wrongConsecutiveCorrect)} 次移出
                  </span>
                </div>

                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.requirement}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setRedoTaskId(t.id)}
                    className="min-h-[44px] px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>立即重做</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWrong(t.id)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5 hover:text-[var(--danger)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>手动移出</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
