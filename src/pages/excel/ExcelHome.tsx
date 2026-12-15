import React from 'react';
import {
  Play,
  AlertCircle,
  Award,
  Monitor,
  BookMarked,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import type {
  ExcelPracticeState,
  ExcelTask,
  ExperimentId,
} from '../../types/excel';
import { getTaskProgress, isTaskDueToday } from '../../store/useExcelStore';

export type ExcelTab = 'home' | 'learn' | 'practice' | 'wrong' | 'exam';

interface ExcelHomeProps {
  tasks: ExcelTask[];
  state: ExcelPracticeState;
  onNavigate: (tab: ExcelTab, subExamTab?: 'quick' | 'real') => void;
  onOpenCheatsheet: () => void;
}

const EXPERIMENTS: ExperimentId[] = ['实验一', '实验二', '实验三'];

export const ExcelHome: React.FC<ExcelHomeProps> = ({
  tasks,
  state,
  onNavigate,
  onOpenCheatsheet,
}) => {
  const now = Date.now();
  const totalTasks = tasks.length;
  const dueCount = tasks.filter((t) => {
    const p = getTaskProgress(state, t.id);
    return p.lastAnsweredAt === null || isTaskDueToday(p, now);
  }).length;
  const masteredCount = tasks.filter(
    (t) => getTaskProgress(state, t.id).mastered
  ).length;
  const practicedCount = tasks.filter(
    (t) => getTaskProgress(state, t.id).practiced
  ).length;
  const wrongCount = tasks.filter(
    (t) => getTaskProgress(state, t.id).inWrongBook
  ).length;

  return (
    <div className="space-y-5 pb-4">
      {/* Top Overview */}
      <div className="card-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              三大实验 · 期末实操覆盖
            </p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mt-0.5">
              {masteredCount}{' '}
              <span className="text-sm font-normal text-[var(--text-muted)]">
                / {totalTasks} 任务已掌握
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold">
            <Clock className="w-3.5 h-3.5" />
            <span>今日待复习 {dueCount} 题</span>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
            style={{
              width: `${totalTasks > 0 ? Math.round((masteredCount / totalTasks) * 100) : 0}%`,
            }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-[var(--bg-muted)]/70 p-2.5">
            <div className="text-lg font-bold text-[var(--text-primary)]">
              {practicedCount}/{totalTasks}
            </div>
            <div className="text-xs text-[var(--text-muted)]">真机已实操</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-muted)]/70 p-2.5">
            <div className="text-lg font-bold text-[var(--danger)]">{wrongCount}</div>
            <div className="text-xs text-[var(--text-muted)]">错题本</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-muted)]/70 p-2.5">
            <div className="text-lg font-bold text-[var(--success)]">
              {state.realExamHistory.length}
            </div>
            <div className="text-xs text-[var(--text-muted)]">真机模考次</div>
          </div>
        </div>
      </div>

      {/* Primary Action Grid */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="col-span-2 min-h-[56px] flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[var(--accent)] text-white shadow-sm hover:opacity-95 active:scale-[0.99] transition-all"
        >
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Play className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="font-bold text-sm">开始间隔复习练习</div>
              <div className="text-xs text-white/85">
                今日待复习 {dueCount} 项 · 错题优先出题
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">
            去练习 →
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exam', 'real')}
          className="card-surface min-h-[88px] rounded-2xl p-4 text-left hover:border-[var(--accent)] active:scale-[0.98] transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center mb-2">
            <Monitor className="w-5 h-5" />
          </div>
          <div className="font-bold text-sm text-[var(--text-primary)]">电脑真机模考</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">
            闭卷抽题 · 分屏倒计时
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exam', 'quick')}
          className="card-surface min-h-[88px] rounded-2xl p-4 text-left hover:border-[var(--accent)] active:scale-[0.98] transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/12 text-purple-500 flex items-center justify-center mb-2">
            <Award className="w-5 h-5" />
          </div>
          <div className="font-bold text-sm text-[var(--text-primary)]">快速刷题模考</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">
            20 题混合 · 限时 15 分钟
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('wrong')}
          className="card-surface min-h-[78px] rounded-2xl p-4 text-left hover:border-[var(--danger)] active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <AlertCircle className="w-4 h-4 text-[var(--danger)]" />
            <span className="font-bold text-sm text-[var(--text-primary)]">错题本</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {wrongCount} 题待攻克（连对3次移出）
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenCheatsheet}
          className="card-surface min-h-[78px] rounded-2xl p-4 text-left hover:border-amber-500 active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <BookMarked className="w-4 h-4 text-amber-500" />
            <span className="font-bold text-sm text-[var(--text-primary)]">考前速查表</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            公式 · 快捷键 · 高频坑点
          </div>
        </button>
      </div>

      {/* Per-Experiment Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[var(--text-secondary)]" />
            <h3 className="font-bold text-sm text-[var(--text-primary)]">
              各实验掌握情况
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-xs text-[var(--accent-text)] font-medium min-h-[44px] px-2 flex items-center"
          >
            浏览全部任务卡 →
          </button>
        </div>

        <div className="space-y-2.5">
          {EXPERIMENTS.map((exp) => {
            const list = tasks.filter((t) => t.experiment === exp);
            const expMastered = list.filter(
              (t) => getTaskProgress(state, t.id).mastered
            ).length;
            const expDue = list.filter((t) => {
              const p = getTaskProgress(state, t.id);
              return p.lastAnsweredAt === null || isTaskDueToday(p, now);
            }).length;
            const expWrong = list.filter(
              (t) => getTaskProgress(state, t.id).inWrongBook
            ).length;
            const expPracticed = list.filter(
              (t) => getTaskProgress(state, t.id).practiced
            ).length;
            const pct = list.length > 0 ? Math.round((expMastered / list.length) * 100) : 0;

            return (
              <div
                key={exp}
                className="card-surface rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[var(--text-primary)]">
                    {exp}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    共 {list.length} 项 · 掌握 {pct}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] pt-0.5">
                  <div className="rounded-lg bg-[var(--bg-muted)]/60 py-1.5">
                    <div className="font-bold text-[var(--success)]">{expMastered}</div>
                    <div className="text-[var(--text-muted)]">已掌握</div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-muted)]/60 py-1.5">
                    <div className="font-bold text-[var(--accent-text)]">{expDue}</div>
                    <div className="text-[var(--text-muted)]">待复习</div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-muted)]/60 py-1.5">
                    <div className="font-bold text-[var(--danger)]">{expWrong}</div>
                    <div className="text-[var(--text-muted)]">错题</div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-muted)]/60 py-1.5">
                    <div className="font-bold text-[var(--text-primary)] flex items-center justify-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3 text-[var(--success)]" />
                      {expPracticed}
                    </div>
                    <div className="text-[var(--text-muted)]">已实操</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
