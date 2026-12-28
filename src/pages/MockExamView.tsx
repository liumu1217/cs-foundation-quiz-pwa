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
import { ALL_QUESTIONS, CATEGORIES, EXAM_2026_CATEGORIES } from '../data';
export { EXAM_2026_CATEGORIES };
import type { Category, MockExamRecord, Question } from '../types/quiz';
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

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prioritizeAndShuffle(
  items: Question[],
  seenCount: Map<string, number>,
  lastSeenIndex: Map<string, number>
): Question[] {
  // Shuffle first so items within the same (seenCount, lastSeenIndex) tier are unbiased
  return shuffle(items).sort((a, b) => {
    const countA = seenCount.get(a.id) ?? 0;
    const countB = seenCount.get(b.id) ?? 0;
    if (countA !== countB) return countA - countB;

    const lastA = lastSeenIndex.get(a.id) ?? Infinity;
    const lastB = lastSeenIndex.get(b.id) ?? Infinity;
    return lastB - lastA;
  });
}

function pickBalancedByType(
  pool: Question[],
  targetCount: number,
  cats: readonly Category[],
  seenCount: Map<string, number>,
  lastSeenIndex: Map<string, number>
): Question[] {
  const total = pool.length;
  if (total === 0) return [];
  const selected: Question[] = [];
  const used = new Set<string>();

  for (const cat of cats) {
    const catPool = pool.filter((q) => q.category === cat);
    if (catPool.length === 0) continue;
    const quota = Math.max(1, Math.round((catPool.length / total) * targetCount));
    const ordered = prioritizeAndShuffle(catPool, seenCount, lastSeenIndex);
    for (const q of ordered.slice(0, quota)) {
      if (selected.length < targetCount && !used.has(q.id)) {
        selected.push(q);
        used.add(q.id);
      }
    }
  }

  if (selected.length < targetCount) {
    const rest = prioritizeAndShuffle(
      pool.filter((q) => !used.has(q.id)),
      seenCount,
      lastSeenIndex
    );
    for (const q of rest) {
      if (selected.length >= targetCount) break;
      selected.push(q);
      used.add(q.id);
    }
  }
  return selected.slice(0, targetCount);
}

export function sampleQuestions(
  scopeMode: 'exam2026' | 'all',
  examHistory: MockExamRecord[] = []
): Question[] {
  const cats = scopeMode === 'exam2026' ? EXAM_2026_CATEGORIES : CATEGORIES;
  const catSet = new Set<string>(cats);
  const scoped = ALL_QUESTIONS.filter((q) => catSet.has(q.category));

  const seenCount = new Map<string, number>();
  const lastSeenIndex = new Map<string, number>();
  examHistory.forEach((record, idx) => {
    for (const qid of record.questionIds ?? []) {
      seenCount.set(qid, (seenCount.get(qid) ?? 0) + 1);
      if (!lastSeenIndex.has(qid)) {
        lastSeenIndex.set(qid, idx);
      }
    }
  });

  const singlePool = scoped.filter((q) => q.type === 'single');
  const boolPool = scoped.filter((q) => q.type === 'boolean');

  // 严格按照 2026 级考试须知：单选 30 道 + 判断 20 道 = 50 道（每题 1 分，共 50 分）
  const singles = pickBalancedByType(singlePool, 30, cats, seenCount, lastSeenIndex);
  const booleans = pickBalancedByType(boolPool, 20, cats, seenCount, lastSeenIndex);
  return [...singles, ...booleans];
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
  const [durationMin, setDurationMin] = useState(35);
  const [scopeMode, setScopeMode] = useState<'exam2026' | 'all'>('exam2026');
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string | boolean>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(35 * 60);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [resultRecord, setResultRecord] = useState<MockExamRecord | null>(null);
  const [onlyWrongReview, setOnlyWrongReview] = useState(false);

  const startExam = () => {
    const qs = sampleQuestions(scopeMode, state.examHistory);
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
      // 按 2026 级考试须知：单选 30 + 判断 20，每题 1 分，理论满分 50 分
      score: correctCount,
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

  const unseenStats = useMemo(() => {
    const cats = scopeMode === 'exam2026' ? EXAM_2026_CATEGORIES : CATEGORIES;
    const catSet = new Set<string>(cats);
    const scopedPool = ALL_QUESTIONS.filter(
      (q) => catSet.has(q.category) && (q.type === 'single' || q.type === 'boolean')
    );
    const seenIds = new Set<string>();
    for (const ex of state.examHistory) {
      for (const qid of ex.questionIds ?? []) {
        seenIds.add(qid);
      }
    }
    const unseen = scopedPool.filter((q) => !seenIds.has(q.id)).length;
    return { unseen, total: scopedPool.length };
  }, [scopeMode, state.examHistory]);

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
          <h2 className="font-semibold text-lg text-[var(--text-primary)]">仿真模拟考试（单选30 + 判断20）</h2>
        </div>

        <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[var(--text-primary)]">
                对齐《2026 级考试须知（1210版）》组卷
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                单选 30 道（1分/题）+ 判断 20 道（1分/题）= 理论满分 50 分（30 分及格，另含 WPS 电子表格实操 50 分）
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">建议用时（理论部分）</div>
              <div className="grid grid-cols-4 gap-2">
                {[30, 35, 45, 80].map((m) => (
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
              <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">抽题范围</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScopeMode('exam2026')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium text-left ${
                    scopeMode === 'exam2026'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  2026 级考纲（第1/3.2/4章 + 5.4病毒 + AI通识）
                </button>
                <button
                  type="button"
                  onClick={() => setScopeMode('all')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium text-left ${
                    scopeMode === 'all'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  全七大模块（含非考纲 Win / Word / PPT）
                </button>
              </div>
            </div>
          </div>

          <div className="text-xs text-[var(--text-muted)] bg-[var(--bg-muted)] rounded-xl px-3 py-2">
            未抽考题数：{unseenStats.unseen} / {unseenStats.total} 题（优先抽取未考题，大幅降低重复率）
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
                      <span className="text-[var(--text-muted)] font-normal">
                        / {ex.score > 50 ? 100 : 50}
                      </span>{' '}
                      <span
                        className={
                          (ex.score > 50 ? ex.score >= 60 : ex.score >= 30)
                            ? 'text-[var(--success)]'
                            : 'text-[var(--danger)]'
                        }
                      >
                        ({(ex.score > 50 ? ex.score >= 60 : ex.score >= 30) ? '及格' : '未及格'})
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

      {resultRecord && (() => {
        const isOldScale = resultRecord.score > 50;
        const maxScore = isOldScale ? 100 : 50;
        const passScore = isOldScale ? 60 : 30;
        const passed = resultRecord.score >= passScore;
        const singleTotal = examQuestions.filter((q) => q.type === 'single').length;
        const singleCorrect = examQuestions.filter(
          (q) =>
            q.type === 'single' &&
            String(userAnswers[q.id] ?? '').trim().toUpperCase() ===
              String(q.answer).trim().toUpperCase()
        ).length;
        const boolTotal = examQuestions.filter((q) => q.type === 'boolean').length;
        const boolCorrect = examQuestions.filter(
          (q) => q.type === 'boolean' && userAnswers[q.id] === q.answer
        ).length;

        return (
        <div className="card-surface rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[var(--text-muted)]">本次理论模拟考试成绩</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span
                  className={`text-4xl font-extrabold ${
                    passed ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {resultRecord.score}
                </span>
                <span className="text-sm text-[var(--text-muted)]">/ {maxScore} 分</span>
                <span
                  className={`ml-2 text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                    passed
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  }`}
                >
                  {passed ? '达到及格线' : '仍需加强'}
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

          {!isOldScale && (
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-[var(--bg-muted)]/70 p-3">
                <div className="text-base font-bold text-[var(--text-primary)]">
                  {singleCorrect} / {singleTotal}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">单选题得分</div>
              </div>
              <div className="rounded-xl bg-[var(--bg-muted)]/70 p-3">
                <div className="text-base font-bold text-[var(--text-primary)]">
                  {boolCorrect} / {boolTotal}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">判断题得分</div>
              </div>
              <div className="rounded-xl bg-[var(--bg-muted)]/70 p-3">
                <div className="text-base font-bold text-[var(--accent-text)]">
                  {resultRecord.score} / 50
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">理论总分</div>
              </div>
            </div>
          )}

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
        );
      })()}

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
