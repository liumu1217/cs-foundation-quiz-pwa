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
} from 'lucide-react';
import { ALL_QUESTIONS, BANK_STATS, CATEGORIES, KEY_FOCUS_GROUPS } from '../data';
import type { Category } from '../types/quiz';
import type { QuizState } from '../store/useQuizStore';
import { calcStreak } from '../store/useQuizStore';

export type NavTarget =
  | { view: 'dashboard' }
  | {
      view: 'practice';
      category?: Category | '全部';
      random?: boolean;
      startId?: string;
      onlyIds?: string[];
      title?: string;
      onlyKeyFocus?: boolean;
      sourceTag?: string;
    }
  | { view: 'exam' }
  | { view: 'wrong' }
  | { view: 'favorites' }
  | { view: 'search' };

interface DashboardProps {
  state: QuizState;
  onNavigate: (target: NavTarget) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate }) => {
  const totalCount = ALL_QUESTIONS.length;
  const answeredList = Object.values(state.answers);
  const answeredCount = answeredList.length;
  const correctCount = answeredList.filter((a) => a.isCorrect).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progressPct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;
  const wrongCount = Object.keys(state.wrongBook).length;
  const favCount = state.favorites.length;
  const streak = calcStreak(state.studyDates);
  const keyFocusQs = ALL_QUESTIONS.filter((q) => q.isKeyFocus);
  const keyFocusDone = keyFocusQs.filter((q) => state.answers[q.id]).length;
  const keyFocusRight = keyFocusQs.filter((q) => state.answers[q.id]?.isCorrect).length;
  const keyFocusPct = keyFocusQs.length > 0 ? Math.round((keyFocusDone / keyFocusQs.length) * 100) : 0;
  const keyFocusAcc = keyFocusDone > 0 ? Math.round((keyFocusRight / keyFocusDone) * 100) : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Progress Card */}
      <div className="card-surface rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              学习进度概览
            </p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mt-0.5">
              {answeredCount}{' '}
              <span className="text-sm font-normal text-[var(--text-muted)]">/ {totalCount} 题</span>
            </h2>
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
                category: (state.lastPractice?.category as Category | '全部') || '全部',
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
          onClick={() => onNavigate({ view: 'practice', category: '全部' })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center mb-2.5">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">顺序刷题</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">全库 {totalCount} 题精练</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'practice', category: '全部', random: true })}
          className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/12 text-purple-500 flex items-center justify-center mb-2.5">
            <Shuffle className="w-5 h-5" />
          </div>
          <div className="font-semibold text-sm text-[var(--text-primary)]">随机乱序</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">打破记忆惯性</div>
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
          <div className="text-xs text-[var(--text-muted)] mt-0.5">50 题标准组卷</div>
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
      </div>

      {/* Key Focus 26 Special Section */}
      {keyFocusQs.length > 0 && (
        <div className="card-surface rounded-2xl p-4 sm:p-5 border-amber-500/40 bg-amber-500/[0.03] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                  ⭐ 考前重点突击
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  共 {keyFocusQs.length} 题 · 已刷 {keyFocusDone} 题{keyFocusDone > 0 ? ` · 正确率 ${keyFocusAcc}%` : ''}
                </span>
              </div>
              <h3 className="font-bold text-base text-[var(--text-primary)] mt-1.5">
                26级重点新题专项（4 组全套）
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  view: 'practice',
                  category: '全部',
                  onlyKeyFocus: true,
                  title: '⭐ 26级重点新题专项',
                })
              }
              className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 transition-colors active:scale-[0.98]"
            >
              全部重点开刷 →
            </button>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${keyFocusPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
            {KEY_FOCUS_GROUPS.map((tag) => {
              const gQs = keyFocusQs.filter((q) => q.sourceTag === tag);
              const gDone = gQs.filter((q) => state.answers[q.id]).length;
              const shortLabel = tag.replace('26级新题·', '');
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      view: 'practice',
                      category: '全部',
                      onlyKeyFocus: true,
                      sourceTag: tag,
                      title: `⭐ ${tag}`,
                    })
                  }
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-left hover:border-amber-500 transition-colors active:scale-[0.98]"
                >
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {shortLabel}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">
                    {gDone}/{gQs.length} 题
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Modules */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-semibold text-base text-[var(--text-primary)]">六大知识模块专项</h3>
          <span className="text-xs text-[var(--text-muted)]">点击进入模块刷题</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => {
            const catQs = ALL_QUESTIONS.filter((q) => q.category === cat);
            const catDone = catQs.filter((q) => state.answers[q.id]).length;
            const catRight = catQs.filter((q) => state.answers[q.id]?.isCorrect).length;
            const pct = catQs.length > 0 ? Math.round((catDone / catQs.length) * 100) : 0;
            const acc = catDone > 0 ? Math.round((catRight / catDone) * 100) : 0;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => onNavigate({ view: 'practice', category: cat })}
                className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent)] transition-all active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-semibold text-sm text-[var(--text-primary)]">{cat}</span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {catDone}/{catQs.length}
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
