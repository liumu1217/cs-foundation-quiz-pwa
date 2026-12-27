import React from 'react';
import {
  BookOpen,
  Shuffle,
  Award,
  AlertCircle,
  Star,
  Search,
  Play,
  Flame,
  ChevronRight,
  CheckCircle2,
  Library,
} from 'lucide-react';
import { ALL_QUESTIONS, BANK_STATS, EXAM_2026_CATEGORIES, NON_EXAM_CATEGORIES } from '../data';
import type { Category, QuestionType } from '../types/quiz';
import type { QuizState } from '../store/useQuizStore';
import { calcStreak } from '../store/useQuizStore';

export type NavTarget =
  | { view: 'dashboard' }
  | {
      view: 'practice';
      category?: Category | '考纲范围' | '全部';
      initialQType?: QuestionType | 'exam_types' | 'all';
      random?: boolean;
      startId?: string;
      onlyIds?: string[];
      title?: string;
    }
  | { view: 'exam' }
  | { view: 'wrong' }
  | { view: 'favorites' }
  | { view: 'search' }
  | { view: 'handbook'; initialCategory?: Category };

const CHAPTER_LABELS: Partial<Record<Category, string>> = {
  '计算机系统基础': '第1章 + 5.4病毒',
  'Excel 电子表格': '第3章 3.2节',
  '计算机网络与 Internet': '第4章',
  '人工智能通识': 'AI 通识',
  'Windows 操作系统': '第2章（非考纲）',
  'Word 文字处理': '3.1节（非考纲）',
  'PowerPoint 演示文稿': '3.3节（非考纲）',
};

interface DashboardProps {
  state: QuizState;
  onNavigate: (target: NavTarget) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate }) => {
  const examCatSet = new Set<Category>(EXAM_2026_CATEGORIES);
  const examScopeQs = ALL_QUESTIONS.filter(
    (q) => examCatSet.has(q.category) && (q.type === 'single' || q.type === 'boolean')
  );
  const examTotalCount = examScopeQs.length;
  const examDoneCount = examScopeQs.filter((q) => state.answers[q.id]).length;
  const examCorrectCount = examScopeQs.filter((q) => state.answers[q.id]?.isCorrect).length;
  const accuracy = examDoneCount > 0 ? Math.round((examCorrectCount / examDoneCount) * 100) : 0;
  const progressPct = examTotalCount > 0 ? Math.round((examDoneCount / examTotalCount) * 100) : 0;
  const wrongCount = Object.keys(state.wrongBook).length;
  const favCount = state.favorites.length;
  const streak = calcStreak(state.studyDates);

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Progress Card */}
      <div className="card-surface rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              2026 级考纲进度（单选 + 判断）
            </p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mt-0.5">
              {examDoneCount}{' '}
              <span className="text-sm font-normal text-[var(--text-muted)]">/ {examTotalCount} 题</span>
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              第1章·系统基础 / 3.2·WPS表格 / 第4章·网络 / 5.4·病毒防治 / AI通识
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--warning-soft)] text-[var(--warning)] text-xs font-semibold">
            <Flame className="w-4 h-4" />
            <span>连续打卡 {streak} 天</span>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[var(--bg-muted)] overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-[var(--bg-muted)]/70 p-3">
            <div className="text-lg font-bold text-[var(--text-primary)]">{accuracy}%</div>
            <div className="text-xs text-[var(--text-muted)]">总正确率</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-muted)]/70 p-3">
            <div className="text-lg font-bold text-[var(--danger)]">{wrongCount}</div>
            <div className="text-xs text-[var(--text-muted)]">待攻坚错题</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-muted)]/70 p-3">
            <div className="text-lg font-bold text-amber-500">{favCount}</div>
            <div className="text-xs text-[var(--text-muted)]">收藏题目</div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {state.lastPractice && (
          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'practice',
                category: (state.lastPractice?.category as Category | '考纲范围' | '全部') || '考纲范围',
                initialQType: 'all',
                startId: state.lastPractice?.questionId,
              })
            }
            className="col-span-2 sm:col-span-3 flex items-center justify-between p-4 rounded-2xl bg-[var(--accent)] text-white shadow-sm hover:opacity-95 transition-opacity active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Play className="w-5 h-5 fill-white" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">继续上次刷题</div>
                <div className="text-xs text-white/80">
                  断点续刷 · {state.lastPractice.category} ({state.lastPractice.questionId})
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate({ view: 'practice', category: '考纲范围', initialQType: 'exam_types' })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center mb-2.5">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">顺序刷题</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">考纲 {examTotalCount} 题（单选+判断）</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'practice', category: '考纲范围', initialQType: 'exam_types', random: true })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/12 text-purple-500 flex items-center justify-center mb-2.5">
            <Shuffle className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">随机乱序</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">考纲范围打乱抽刷</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'exam' })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center mb-2.5">
            <Award className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">模拟考试</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">单选30+判断20 · 满分50分</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'wrong' })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--danger)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center mb-2.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">错题集</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">{wrongCount} 题待攻克</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'favorites' })}
          className="card-surface rounded-2xl p-4 text-left hover:border-amber-500 transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/12 text-amber-500 flex items-center justify-center mb-2.5">
            <Star className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">收藏夹</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">{favCount} 题重点标注</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'search' })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--bg-muted)] text-[var(--text-secondary)] flex items-center justify-center mb-2.5">
            <Search className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">全局搜题</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">秒查答案与解析</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'handbook' })}
          className="col-span-2 sm:col-span-3 card-surface rounded-2xl p-4 text-left border-[var(--accent)]/40 bg-[var(--accent-soft)]/45 hover:border-[var(--accent)] transition-all active:scale-[0.99] flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
              <Library className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-[var(--text-primary)]">计算机基础知识速记手册</div>
              <div className="text-xs text-[var(--text-secondary)] truncate">
                考纲重点脉络 · 易混对比表 · 速记口诀 · 背诵遮罩自测
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[var(--accent)] shrink-0" />
        </button>
      </div>

      {/* Exam Scope Modules */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-semibold text-base text-[var(--text-primary)]">2026 级考纲必考模块（4 大块）</h3>
          <span className="text-xs text-[var(--text-muted)]">仅含单选与判断</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EXAM_2026_CATEGORIES.map((cat) => {
            const catQs = ALL_QUESTIONS.filter(
              (q) => q.category === cat && (q.type === 'single' || q.type === 'boolean')
            );
            const singleCnt = catQs.filter((q) => q.type === 'single').length;
            const boolCnt = catQs.filter((q) => q.type === 'boolean').length;
            const catDone = catQs.filter((q) => state.answers[q.id]).length;
            const catRight = catQs.filter((q) => state.answers[q.id]?.isCorrect).length;
            const pct = catQs.length > 0 ? Math.round((catDone / catQs.length) * 100) : 0;
            const acc = catDone > 0 ? Math.round((catRight / catDone) * 100) : 0;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => onNavigate({ view: 'practice', category: cat, initialQType: 'exam_types' })}
                className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-[var(--text-primary)]">{cat}</span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {catDone}/{catQs.length}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mb-2 text-[11px] text-[var(--accent-text)]">
                  <span>{CHAPTER_LABELS[cat]}</span>
                  <span className="text-[var(--text-muted)]">
                    单选 {singleCnt} · 判断 {boolCnt}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>进度 {pct}%</span>
                  <span>{catDone > 0 ? `正确率 ${acc}%` : '尚未开始'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Non-Exam Scope Modules */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-semibold text-sm text-[var(--text-secondary)]">非本次考纲模块（拓展备查）</h3>
          <span className="text-xs text-[var(--text-muted)]">第2章 Win / 3.1 Word / 3.3 PPT</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {NON_EXAM_CATEGORIES.map((cat) => {
            const catQs = ALL_QUESTIONS.filter((q) => q.category === cat);
            const catDone = catQs.filter((q) => state.answers[q.id]).length;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => onNavigate({ view: 'practice', category: cat, initialQType: 'all' })}
                className="card-surface rounded-xl p-3 text-left opacity-80 hover:opacity-100 hover:border-[var(--border-color)] transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-xs text-[var(--text-primary)] truncate">{cat}</span>
                  <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                    {catDone}/{catQs.length}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1">{CHAPTER_LABELS[cat]}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Audit Footer */}
      <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)] pt-2">
        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" />
        <span>
          已去重合并 {BANK_STATS.dedupRemoved} 题 · 补全 {BANK_STATS.filledAnswerCount} 题答案 · 校对修正{' '}
          {BANK_STATS.correctedCount} 题原卷错误
        </span>
      </div>
    </div>
  );
};
