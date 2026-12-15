import React, { useState, useEffect } from 'react';
import {
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import type { ExcelQuizItem, ExcelTask } from '../../types/excel';

/** Tolerant answer normalization for Excel formula / parameter fill-in-the-blank */
export function normalizeExcelAnswer(raw: string): string {
  return raw
    .replace(/[\uFF01-\uFF5E]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) - 0xfee0)
    )
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, '')
    .replace(/^=/, '')
    .toLowerCase()
    .trim();
}

export function checkFillAnswer(userInput: string, candidates: string[]): boolean {
  const normUser = normalizeExcelAnswer(userInput);
  if (!normUser) return false;
  return candidates.some((c) => normalizeExcelAnswer(c) === normUser);
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface ExcelQuizWidgetProps {
  task: ExcelTask;
  quizItem: ExcelQuizItem;
  onSubmitted: (isCorrect: boolean) => void;
  showFullDetailsAfterSubmit?: boolean;
}

export const ExcelQuizWidget: React.FC<ExcelQuizWidgetProps> = ({
  task,
  quizItem,
  onSubmitted,
  showFullDetailsAfterSubmit = true,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [fillValue, setFillValue] = useState('');
  const [orderList, setOrderList] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    setSelectedIdx(null);
    setFillValue('');
    setSubmitted(false);
    setIsCorrect(null);
    if (quizItem.kind === 'order') {
      let shuffled = shuffleArray(quizItem.options);
      // Avoid already sorted order when possible
      if (
        shuffled.length > 1 &&
        shuffled.every((v, i) => v === quizItem.answer[i])
      ) {
        shuffled = [shuffled[1], shuffled[0], ...shuffled.slice(2)];
      }
      setOrderList(shuffled);
    }
  }, [task.id, quizItem]);

  const moveOrder = (idx: number, dir: -1 | 1) => {
    if (submitted) return;
    const target = idx + dir;
    if (target < 0 || target >= orderList.length) return;
    const next = [...orderList];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrderList(next);
  };

  const handleSubmit = () => {
    if (submitted) return;
    let ok = false;
    if (quizItem.kind === 'choice' || quizItem.kind === 'path') {
      if (selectedIdx === null) return;
      ok = selectedIdx === quizItem.answer;
    } else if (quizItem.kind === 'fill') {
      if (!fillValue.trim()) return;
      ok = checkFillAnswer(fillValue, quizItem.answer);
    } else if (quizItem.kind === 'order') {
      ok = orderList.every((v, i) => v === quizItem.answer[i]);
    } else if (quizItem.kind === 'selfcheck') {
      return;
    }
    setSubmitted(true);
    setIsCorrect(ok);
    onSubmitted(ok);
  };

  const handleSelfCheck = (ok: boolean) => {
    if (submitted) return;
    setSubmitted(true);
    setIsCorrect(ok);
    onSubmitted(ok);
  };

  return (
    <div className="space-y-4">
      {/* Task Context */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono font-bold">
            {task.id}
          </span>
          <span className="text-[var(--text-muted)]">{task.source}</span>
        </div>
        <div className="text-sm font-medium text-[var(--text-secondary)] bg-[var(--bg-muted)]/60 rounded-xl p-3">
          {task.requirement}
        </div>
      </div>

      {/* Quiz Prompt */}
      {quizItem.kind !== 'selfcheck' && (
        <div className="font-bold text-base text-[var(--text-primary)] leading-snug">
          {quizItem.prompt}
        </div>
      )}

      {/* Choice or Path */}
      {(quizItem.kind === 'choice' || quizItem.kind === 'path') && (
        <div className="space-y-2">
          {quizItem.options.map((opt, idx) => {
            const isSel = selectedIdx === idx;
            const isAns = quizItem.answer === idx;
            let cls =
              'border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]';
            if (submitted) {
              if (isAns) {
                cls =
                  'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)] font-semibold';
              } else if (isSel && !isAns) {
                cls =
                  'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]';
              }
            } else if (isSel) {
              cls =
                'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={submitted}
                onClick={() => setSelectedIdx(idx)}
                className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left text-sm transition-colors flex items-center gap-2.5 ${cls}`}
              >
                <span className="w-6 h-6 rounded-full border border-current/30 flex items-center justify-center text-xs shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="break-words">{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Order (Up / Down buttons, mobile friendly, no drag) */}
      {quizItem.kind === 'order' && (
        <div className="space-y-2">
          <div className="text-xs text-[var(--text-muted)]">
            请使用右侧 ↑ / ↓ 按钮调整步骤的正确顺序：
          </div>
          {orderList.map((step, idx) => (
            <div
              key={`${idx}-${step}`}
              className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                submitted
                  ? step === quizItem.answer[idx]
                    ? 'border-[var(--success)] bg-[var(--success-soft)]'
                    : 'border-[var(--danger)] bg-[var(--danger-soft)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-primary)]'
              }`}
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm text-[var(--text-primary)]">
                <span className="w-6 h-6 rounded-lg bg-[var(--bg-muted)] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-snug pt-0.5">{step}</span>
              </div>
              {!submitted && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOrder(idx, -1)}
                    aria-label="上移"
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] flex items-center justify-center disabled:opacity-30 active:scale-95"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderList.length - 1}
                    onClick={() => moveOrder(idx, 1)}
                    aria-label="下移"
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] flex items-center justify-center disabled:opacity-30 active:scale-95"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fill */}
      {quizItem.kind === 'fill' && (
        <div className="space-y-2">
          <input
            type="text"
            disabled={submitted}
            value={fillValue}
            onChange={(e) => setFillValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            placeholder={quizItem.placeholder || '请输入公式或参数（大小写/空格容错）'}
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono text-sm text-[var(--text-primary)]"
          />
          <div className="text-[11px] text-[var(--text-muted)]">
            提示：自动忽略空格、大小写、全半角引号及开头 = 号差异
          </div>
        </div>
      )}

      {/* Selfcheck */}
      {quizItem.kind === 'selfcheck' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3.5 space-y-2">
            <div className="font-bold text-sm text-[var(--text-primary)]">
              真机自检卡：请在脑中回忆或直接在真实 Excel 中完成该操作，然后核对答案
            </div>
            {!submitted && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelfCheck(true)}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-[var(--success)] text-white font-semibold text-sm"
                >
                  记得 / 已实操掌握
                </button>
                <button
                  type="button"
                  onClick={() => handleSelfCheck(false)}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-[var(--danger)] text-white font-semibold text-sm"
                >
                  没记住 / 需复习
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submit button for auto-gradable types */}
      {quizItem.kind !== 'selfcheck' && !submitted && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={
            ((quizItem.kind === 'choice' || quizItem.kind === 'path') &&
              selectedIdx === null) ||
            (quizItem.kind === 'fill' && !fillValue.trim())
          }
          className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm disabled:opacity-40 active:scale-[0.99] transition-all"
        >
          提交答案
        </button>
      )}

      {/* Feedback & Full Answer */}
      {submitted && showFullDetailsAfterSubmit && (
        <div className="space-y-3 pt-2 border-t border-[var(--border-color)]">
          <div
            className={`flex items-center gap-2 font-bold text-sm ${
              isCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'
            }`}
          >
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>回答正确！</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5" />
                <span>答错了，已自动记录到错题本并重置复习间隔</span>
              </>
            )}
          </div>

          {(quizItem.kind === 'choice' || quizItem.kind === 'path') && (
            <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-muted)]/60 rounded-xl p-2.5">
              解析：{quizItem.explain}
            </div>
          )}

          {quizItem.kind === 'fill' && (
            <div className="text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-2.5 space-y-1">
              <div className="text-[var(--text-muted)]">参考标准写法：</div>
              <div className="font-mono text-[var(--accent-text)] font-bold break-all">
                {quizItem.answer[0]}
              </div>
              {quizItem.explain && (
                <div className="text-[var(--text-secondary)] pt-0.5">
                  {quizItem.explain}
                </div>
              )}
            </div>
          )}

          {quizItem.kind === 'order' && !isCorrect && (
            <div className="text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-2.5 space-y-1">
              <div className="font-semibold text-[var(--text-muted)]">正确步骤顺序：</div>
              <ol className="list-decimal pl-4 space-y-0.5 text-[var(--text-primary)]">
                {quizItem.answer.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}

          {/* Task Card Reference Summary */}
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-semibold text-[var(--text-muted)]">路径：</span>
              {task.path.map((p, i) => (
                <React.Fragment key={i}>
                  <span className="px-1.5 py-0.5 rounded bg-[var(--bg-muted)] font-medium">
                    {p}
                  </span>
                  {i < task.path.length - 1 && (
                    <ChevronRight className="w-3 h-3 text-[var(--text-muted)]" />
                  )}
                </React.Fragment>
              ))}
            </div>
            {task.formula && (
              <div className="font-mono text-[var(--accent-text)] break-all">
                公式：{task.formula}
              </div>
            )}
            {task.pitfalls.length > 0 && (
              <div className="flex items-start gap-1.5 text-[var(--warning)]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>易错点：{task.pitfalls.join('；')}</span>
              </div>
            )}
            <div className="text-[var(--success)]">
              验证点：{task.verify}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
