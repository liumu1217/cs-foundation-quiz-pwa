import React, { useState, useMemo } from 'react';
import { RotateCw, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { ExcelPracticeState, ExcelQuizItem, ExcelTask } from '../../types/excel';
import { getPracticeQueue, getTaskProgress } from '../../store/useExcelStore';
import { ExcelQuizWidget } from './ExcelQuizWidget';

interface ExcelPracticeProps {
  tasks: ExcelTask[];
  state: ExcelPracticeState;
  onRecordResult: (taskId: string, isCorrect: boolean) => void;
}

function pickQuizItem(task: ExcelTask, preferAutoGradable = true): ExcelQuizItem {
  const autoItems = task.quiz.filter((q) => q.kind !== 'selfcheck');
  if (preferAutoGradable && autoItems.length > 0) {
    return autoItems[Math.floor(Math.random() * autoItems.length)];
  }
  return task.quiz[Math.floor(Math.random() * task.quiz.length)];
}

export const ExcelPractice: React.FC<ExcelPracticeProps> = ({
  tasks,
  state,
  onRecordResult,
}) => {
  const [sessionIdx, setSessionIdx] = useState(0);
  const [roundNonce, setRoundNonce] = useState(0);
  const [answeredThisCard, setAnsweredThisCard] = useState(false);

  // Build ordered queue snapshot per round
  const queue = useMemo(() => {
    void roundNonce;
    return getPracticeQueue(tasks, state.progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, roundNonce]);

  const currentTask = queue[sessionIdx % queue.length];
  const currentQuiz = useMemo(() => {
    if (!currentTask) return null;
    return pickQuizItem(currentTask, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTask?.id, sessionIdx, roundNonce]);

  if (!currentTask || !currentQuiz) {
    return (
      <div className="card-surface rounded-2xl p-6 text-center text-sm text-[var(--text-muted)]">
        暂无可练习的任务。
      </div>
    );
  }

  const p = getTaskProgress(state, currentTask.id);
  const intervalLabels = ['10分钟后', '1天后', '3天后', '7天后'];

  const handleNext = () => {
    setAnsweredThisCard(false);
    if (sessionIdx + 1 >= queue.length) {
      setSessionIdx(0);
      setRoundNonce((n) => n + 1);
    } else {
      setSessionIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Status bar */}
      <div className="flex items-center justify-between gap-2 px-1 text-xs text-[var(--text-muted)]">
        <span>
          队列进度：{sessionIdx + 1} / {queue.length} · 连续答对 {p.consecutiveCorrect} 次
        </span>
        <button
          type="button"
          onClick={() => {
            setSessionIdx(0);
            setAnsweredThisCard(false);
            setRoundNonce((n) => n + 1);
          }}
          className="min-h-[44px] px-2.5 flex items-center gap-1 text-[var(--accent-text)] font-semibold"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>重排到期队列</span>
        </button>
      </div>

      {/* Quiz Card */}
      <div className="card-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <ExcelQuizWidget
          key={`${currentTask.id}-${sessionIdx}-${roundNonce}`}
          task={currentTask}
          quizItem={currentQuiz}
          onSubmitted={(ok) => {
            onRecordResult(currentTask.id, ok);
            setAnsweredThisCard(true);
          }}
        />

        {answeredThisCard && (
          <div className="pt-2 space-y-3">
            {/* Memory override buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-muted)]/60 p-2.5 text-xs">
              <span className="text-[var(--text-secondary)]">
                主观记忆确认（当前下轮间隔：{intervalLabels[p.intervalStep] ?? '10分钟后'}）：
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onRecordResult(currentTask.id, true)}
                  className="min-h-[44px] px-3 rounded-lg border border-[var(--success)] text-[var(--success)] font-semibold flex items-center gap-1 bg-[var(--bg-card)]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>记得</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRecordResult(currentTask.id, false)}
                  className="min-h-[44px] px-3 rounded-lg border border-[var(--danger)] text-[var(--danger)] font-semibold flex items-center gap-1 bg-[var(--bg-card)]"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>不记得</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm flex items-center justify-center gap-1.5"
            >
              <span>下一题</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
