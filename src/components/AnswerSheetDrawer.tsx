import React from 'react';
import { X } from 'lucide-react';
import type { Question } from '../types/quiz';

interface AnswerSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  questions: Question[];
  currentIndex: number;
  onSelect: (index: number) => void;
  getStatus: (q: Question) => 'unanswered' | 'correct' | 'wrong' | 'answered';
  flaggedIds?: Set<string>;
}

export const AnswerSheetDrawer: React.FC<AnswerSheetDrawerProps> = ({
  open,
  onClose,
  questions,
  currentIndex,
  onSelect,
  getStatus,
  flaggedIds,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs">
      <div className="w-full sm:max-w-lg max-h-[82vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-color)]">
          <div>
            <h3 className="font-semibold text-base text-[var(--text-primary)]">
              答题卡 ({questions.length} 题)
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] mt-1">
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-xs bg-[var(--success)] inline-block" /> 正确
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-xs bg-[var(--danger)] inline-block" /> 错误
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-xs bg-[var(--accent)] inline-block" /> 已答
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-xs border border-[var(--border-color)] inline-block" /> 未做
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> 重点新题
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[var(--bg-muted)] text-[var(--text-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-6 sm:grid-cols-8 gap-2">
          {questions.map((q, idx) => {
            const st = getStatus(q);
            const isCurr = idx === currentIndex;
            const isFlagged = flaggedIds?.has(q.id);

            let cls =
              'border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]';
            if (st === 'correct') {
              cls = 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]';
            } else if (st === 'wrong') {
              cls = 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]';
            } else if (st === 'answered') {
              cls = 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  onSelect(idx);
                  onClose();
                }}
                className={`relative h-10 rounded-xl border text-xs font-semibold flex items-center justify-center transition-all ${cls} ${
                  isCurr ? 'ring-2 ring-[var(--accent)] ring-offset-1' : ''
                }`}
              >
                {idx + 1}
                {q.isKeyFocus && (
                  <span
                    className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-amber-500"
                    title={q.sourceTag || '26级重点新题'}
                  />
                )}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--warning)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
