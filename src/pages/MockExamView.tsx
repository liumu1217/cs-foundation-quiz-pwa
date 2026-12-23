import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Clock,
  Award,
  Grid,
  ChevronLeft,
  ChevronRight,
  Send,
  History,
  RotateCcw,
} from 'lucide-react';
import { ALL_QUESTIONS, CATEGORIES } from '../data';
import type { MockExamRecord, Question } from '../types/quiz';
import type { QuizState } from '../store/useQuizStore';
import { QuestionCard } from '../components/QuestionCard';
import { AnswerSheetDrawer } from '../components/AnswerSheetDrawer';

interface MockExamViewProps {
  state: QuizState;
  onBack: () => void;
  onSaveExam: (record: MockExamRecord, questions: Question[]) => void;
  onToggleFavorite: (qid: string) => void;
  onSaveNote: (qid: string, text: string) => void;
}

function sampleQuestions(objectiveOnly: boolean): Question[] {
  const pool = objectiveOnly
    ? ALL_QUESTIONS.filter((q) => q.type === 'single' || q.type === 'boolean')
    : ALL_QUESTIONS.filter((q) => q.type !== 'essay');

  // Weighted proportional sampling across 6 categories to total 50
  const totalPool = pool.length;
  const selected: Question[] = [];
  const usedIds = new Set<string>();

  for (const cat of CATEGORIES) {
    const catPool = pool.filter((q) => q.category === cat);
    const targetCount = Math.max(1, Math.round((catPool.length / totalPool) * 50));
    const shuffled = [...catPool].sort(() => Math.random() - 0.5);
    for (const q of shuffled.slice(0, targetCount)) {
      if (selected.length < 50 && !usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  // Top up or trim to exact 50
  if (selected.length < 50) {
    const rest = pool.filter((q) => !usedIds.has(q.id)).sort(() => Math.random() - 0.5);
    for (const q of rest) {
      if (selected.length >= 50) break;
      selected.push(q);
      usedIds.add(q.id);
    }
  }
  return selected.slice(0, 50);
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  state,
  onBack,
  onSaveExam,
  onToggleFavorite,
  onSaveNote,
}) => {
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [durationMin, setDurationMin] = useState(45);
  const [objectiveOnly, setObjectiveOnly] = useState(true);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string | boolean>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(45 * 60);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [resultRecord, setResultRecord] = useState<MockExamRecord | null>(null);
  const [onlyWrongReview, setOnlyWrongReview] = useState(false);

  const startExam = () => {
    const qs = sampleQuestions(objectiveOnly);
    setExamQuestions(qs);
    setUserAnswers({});
    setFlaggedIds(new Set());
    setCurrentIdx(0);
    setRemainingSec(durationMin * 60);
    setConfirmSubmit(false);
    setResultRecord(null);
    setPhase('running');
  };

  const finishExam = () => {
    let correctCount = 0;
    const breakdown: Record<string, { total: number; correct: number }> = {};

    for (const q of examQuestions) {
      if (!breakdown[q.category]) {
        breakdown[q.category] = { total: 0, correct: 0 };
      }
      breakdown[q.category].total += 1;

      const ua = userAnswers[q.id];
      if (ua === undefined) continue;

      let ok = false;
      if (q.type === 'boolean') {
        ok = ua === q.answer;
      } else if (q.type === 'fill') {
        const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase();
        const candidates = [String(q.answer), ...(q.aliases || [])];
        ok = candidates.some((c) => norm(c) === norm(String(ua)));
      } else {
        ok = String(ua).trim().toUpperCase() === String(q.answer).trim().toUpperCase();
      }

      if (ok) {
        correctCount += 1;
        breakdown[q.category].correct += 1;
      }
    }

    const usedSec = Math.max(1, durationMin * 60 - remainingSec);
    const record: MockExamRecord = {
      id: `exam-${Date.now()}`,
      date: Date.now(),
      totalQuestions: examQuestions.length,
      correctCount,
      score: Math.round((correctCount / examQuestions.length) * 100),
      durationSec: usedSec,
      categoryBreakdown: breakdown,
      questionIds: examQuestions.map((q) => q.id),
      userAnswers,
    };
    onSaveExam(record, examQuestions);
    setResultRecord(record);
    setPhase('result');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = setInterval(() => {
      setRemainingSec((s) => {
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && remainingSec === 0) {
      finishExam();
    }
  }, [remainingSec, phase]);

  const unansweredCount = useMemo(
    () => examQuestions.filter((q) => userAnswers[q.id] === undefined).length,
    [examQuestions, userAnswers]
  );

  // Setup Phase
  if (phase === 'setup') {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="font-semibold text-lg text-[var(--text-primary)]">标准模拟考试（50 题）</h2>
        </div>

        <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[var(--text-primary)]">
                全真按模块比例随机组卷
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                每场 50 题 · 每题 2 分 · 满分 100 分 · 60 分及格
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">考试时长</div>
              <div className="grid grid-cols-3 gap-2">
                {[30, 45, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDurationMin(m)}
                    className={`py-2.5 rounded-xl border text-xs font-medium ${
                      durationMin === m
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {m} 分钟
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">题型范围</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setObjectiveOnly(true)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium ${
                    objectiveOnly
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  纯客观题（单选+判断）
                </button>
                <button
                  type="button"
                  onClick={() => setObjectiveOnly(false)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium ${
                    !objectiveOnly
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  全题型（含填空题）
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={startExam}
            className="w-full py-3.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm hover:opacity-95 transition-opacity"
          >
            立即开始模拟考试
          </button>
        </div>

        {/* History */}
        <div className="card-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-sm text-[var(--text-primary)]">
            <History className="w-4 h-4 text-[var(--accent)]" />
            <span>历次模考成绩记录</span>
          </div>
          {state.examHistory.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-4 text-center">
              暂无模考记录，点击上方按钮开始你的第一次模考吧！
            </p>
          ) : (
            <div className="space-y-2">
              {state.examHistory.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-muted)]/70 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {ex.score} 分{' '}
                      <span
                        className={
                          ex.score >= 60 ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                        }
                      >
                        ({ex.score >= 60 ? '及格' : '未及格'})
                      </span>
                    </div>
                    <div className="text-[var(--text-muted)] mt-0.5">
                      {new Date(ex.date).toLocaleString()} · 用时 {formatTime(ex.durationSec)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const qs = ex.questionIds
                        .map((id) => ALL_QUESTIONS.find((q) => q.id === id))
                        .filter(Boolean) as Question[];
                      setExamQuestions(qs);
                      setUserAnswers(ex.userAnswers);
                      setResultRecord(ex);
                      setPhase('result');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                  >
                    查看解析
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Running Phase
  if (phase === 'running') {
    const currQ = examQuestions[currentIdx];
    return (
      <div className="pb-24">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Clock className={`w-4 h-4 ${remainingSec < 300 ? 'text-[var(--danger)]' : 'text-[var(--accent)]'}`} />
            <span
              className={`font-mono font-bold text-base ${
                remainingSec < 300 ? 'text-[var(--danger)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {formatTime(remainingSec)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--success)] text-white text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5" />
            <span>交卷</span>
          </button>
        </div>

        {currQ && (
          <QuestionCard
            question={currQ}
            index={currentIdx}
            total={examQuestions.length}
            userAnswer={userAnswers[currQ.id]}
            isFavorite={state.favorites.includes(currQ.id)}
            examMode
            isFlagged={flaggedIds.has(currQ.id)}
            onAnswer={(val) => setUserAnswers((prev) => ({ ...prev, [currQ.id]: val }))}
            onToggleFavorite={() => onToggleFavorite(currQ.id)}
            onSaveNote={() => {}}
            onToggleFlag={() => {
              setFlaggedIds((prev) => {
                const next = new Set(prev);
                if (next.has(currQ.id)) next.delete(currQ.id);
                else next.add(currQ.id);
                return next;
              });
            }}
          />
        )}

        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-color)] bg-[var(--bg-card)]/95 backdrop-blur-md safe-bottom">
          <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-sm disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一题</span>
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-muted)] text-xs font-medium"
            >
              <Grid className="w-4 h-4" />
              <span>
                答题卡 ({examQuestions.length - unansweredCount}/{examQuestions.length})
              </span>
            </button>
            <button
              type="button"
              disabled={currentIdx >= examQuestions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm disabled:opacity-40"
            >
              <span>下一题</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnswerSheetDrawer
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          questions={examQuestions}
          currentIndex={currentIdx}
          onSelect={(i) => setCurrentIdx(i)}
          flaggedIds={flaggedIds}
          getStatus={(q) => (userAnswers[q.id] !== undefined ? 'answered' : 'unanswered')}
        />

        {confirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] p-5 space-y-4 shadow-2xl">
              <h3 className="font-semibold text-base text-[var(--text-primary)]">确认交卷？</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {unansweredCount > 0
                  ? `你还有 ${unansweredCount} 道题未作答，确定现在交卷吗？`
                  : '全部 50 道题已作答完毕，确定提交并查看成绩报告吗？'}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-sm"
                >
                  继续答题
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmSubmit(false);
                    finishExam();
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--success)] text-white text-sm font-semibold"
                >
                  确认交卷
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Result Phase
  const reviewList = onlyWrongReview
    ? examQuestions.filter((q) => {
        const ua = userAnswers[q.id];
        if (ua === undefined) return true;
        if (q.type === 'boolean') return ua !== q.answer;
        if (q.type === 'fill') {
          const norm = (s: string) =>
            s
              .replace(/[\uFF01-\uFF5E]/g, (c) =>
                String.fromCharCode(c.charCodeAt(0) - 0xfee0)
              )
              .replace(/\s+/g, '')
              .toLowerCase()
              .trim();
          const candidates = [String(q.answer), ...(q.aliases || [])];
          return !candidates.some((c) => norm(c) === norm(String(ua)));
        }
        return String(ua).trim().toLowerCase() !== String(q.answer).trim().toLowerCase();
      })
    : examQuestions;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回模考中心</span>
        </button>
        <button
          type="button"
          onClick={startExam}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-medium"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>再考一次</span>
        </button>
      </div>

      {resultRecord && (
        <div className="card-surface rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[var(--text-muted)]">本次模拟考试成绩</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span
                  className={`text-4xl font-extrabold ${
                    resultRecord.score >= 60 ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {resultRecord.score}
                </span>
                <span className="text-sm text-[var(--text-muted)]">/ 100 分</span>
                <span
                  className={`ml-2 text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                    resultRecord.score >= 60
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  }`}
                >
                  {resultRecord.score >= 60 ? '恭喜及格' : '仍需加强'}
                </span>
              </div>
            </div>
            <div className="text-right text-xs text-[var(--text-secondary)] space-y-1">
              <div>
                答对 {resultRecord.correctCount} / {resultRecord.totalQuestions} 题
              </div>
              <div>实际用时 {formatTime(resultRecord.durationSec)}</div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[var(--border-color)]">
            <div className="text-xs font-semibold text-[var(--text-primary)]">各知识模块得分率</div>
            {Object.entries(resultRecord.categoryBreakdown).map(([cat, st]) => {
              const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">{cat}</span>
                    <span className="font-mono text-[var(--text-primary)]">
                      {st.correct}/{st.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 60 ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base text-[var(--text-primary)]">
          试卷解析 ({reviewList.length} 题)
        </h3>
        <button
          type="button"
          onClick={() => setOnlyWrongReview((v) => !v)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-medium ${
            onlyWrongReview
              ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
              : 'border-[var(--border-color)] text-[var(--text-secondary)]'
          }`}
        >
          {onlyWrongReview ? '仅看错题（已开启）' : '只看错题'}
        </button>
      </div>

      <div className="space-y-4">
        {reviewList.map((q, idx) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={idx}
            total={reviewList.length}
            userAnswer={userAnswers[q.id] ?? '未作答'}
            isFavorite={state.favorites.includes(q.id)}
            note={state.notes[q.id]}
            onAnswer={() => {}}
            onToggleFavorite={() => onToggleFavorite(q.id)}
            onSaveNote={(txt) => onSaveNote(q.id, txt)}
          />
        ))}
      </div>
    </div>
  );
};
