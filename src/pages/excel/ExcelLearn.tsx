import React, { useState, useMemo } from 'react';
import {
  Eye,
  EyeOff,
  Search,
  CheckSquare,
  Square,
  ChevronRight,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import type {
  ExcelPracticeState,
  ExcelTask,
  ExperimentId,
} from '../../types/excel';
import { getTaskProgress } from '../../store/useExcelStore';
import excelRefImages from '../../data/excel-ref-images.json';

const REF_IMAGES = excelRefImages as Record<string, string>;

interface ExcelLearnProps {
  tasks: ExcelTask[];
  state: ExcelPracticeState;
  onTogglePracticed: (taskId: string) => void;
}

const EXPERIMENTS: Array<'全部' | ExperimentId> = ['全部', '实验一', '实验二', '实验三'];

export const ExcelLearn: React.FC<ExcelLearnProps> = ({
  tasks,
  state,
  onTogglePracticed,
}) => {
  const [expFilter, setExpFilter] = useState<'全部' | ExperimentId>('全部');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unmastered' | 'unpracticed'>('all');
  const [keyword, setKeyword] = useState('');
  const [globalReveal, setGlobalReveal] = useState(true);
  const [localReveal, setLocalReveal] = useState<Record<string, boolean>>({});
  const [openImages, setOpenImages] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return tasks.filter((t) => {
      if (expFilter !== '全部' && t.experiment !== expFilter) return false;
      const p = getTaskProgress(state, t.id);
      if (statusFilter === 'unmastered' && p.mastered) return false;
      if (statusFilter === 'unpracticed' && p.practiced) return false;
      if (q) {
        const hay = `${t.id} ${t.sheet} ${t.requirement} ${t.formula} ${t.path.join(' ')} ${t.steps.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, expFilter, statusFilter, keyword, state]);

  const isCardRevealed = (id: string) =>
    localReveal[id] !== undefined ? localReveal[id] : globalReveal;

  return (
    <div className="space-y-4 pb-6">
      {/* Controls */}
      <div className="card-surface rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜公式、表名、操作步骤..."
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !globalReveal;
              setGlobalReveal(next);
              setLocalReveal({});
            }}
            className="min-h-[44px] px-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 hover:bg-[var(--bg-muted)]"
          >
            {globalReveal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{globalReveal ? '全部隐藏答案' : '全部显示答案'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EXPERIMENTS.map((exp) => (
            <button
              key={exp}
              type="button"
              onClick={() => setExpFilter(exp)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                expFilter === exp
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-color)] text-[var(--text-secondary)]'
              }`}
            >
              {exp}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all' as const, label: `全部 (${tasks.length})` },
            { id: 'unmastered' as const, label: '仅看未掌握' },
            { id: 'unpracticed' as const, label: '仅看未实操' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-medium border ${
                statusFilter === f.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-color)] text-[var(--text-muted)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-[var(--text-muted)] px-1">
        当前显示 {filtered.length} 张任务卡
      </div>

      {/* Task Cards */}
      <div className="space-y-3">
        {filtered.map((task) => {
          const p = getTaskProgress(state, task.id);
          const revealed = isCardRevealed(task.id);
          const showImgs = !!openImages[task.id];

          return (
            <div
              key={task.id}
              className="card-surface rounded-2xl p-4 space-y-3"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono text-xs font-bold">
                      {task.id}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {task.source}
                    </span>
                    {p.mastered && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--success-soft)] text-[var(--success)] text-[11px] font-semibold">
                        已掌握
                      </span>
                    )}
                    {p.inWrongBook && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger)] text-[11px] font-semibold">
                        错题本
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug">
                    {task.requirement}
                  </p>
                </div>
              </div>

              {/* Action row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onTogglePracticed(task.id)}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    p.practiced
                      ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {p.practiced ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                  <span>{p.practiced ? '已在 Excel 实操' : '标记已在 Excel 实操'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setLocalReveal((prev) => ({ ...prev, [task.id]: !revealed }))
                  }
                  className="min-h-[44px] px-3.5 rounded-xl border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 hover:bg-[var(--bg-muted)]"
                >
                  {revealed ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>隐藏答案</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>显示答案</span>
                    </>
                  )}
                </button>
              </div>

              {/* Reference Images */}
              {task.imageRefs && task.imageRefs.length > 0 && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenImages((prev) => ({ ...prev, [task.id]: !showImgs }))
                    }
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <ImageIcon className="w-4 h-4 text-[var(--accent)]" />
                    <span>
                      {showImgs ? '收起原题参考效果图' : `查看原题参考效果图 (${task.imageRefs.length}张)`}
                    </span>
                  </button>
                  {showImgs && (
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5">
                      {task.imageRefs.map((src) => (
                        <img
                          key={src}
                          src={REF_IMAGES[src] ?? `./${src}`}
                          alt={task.sheet}
                          className="w-full rounded-xl border border-[var(--border-color)] bg-white object-contain max-h-80"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Answer Body */}
              {revealed && (
                <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5 text-xs sm:text-sm">
                  {/* Menu Path */}
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">
                      操作路径：
                    </span>
                    {task.path.map((seg, idx) => (
                      <React.Fragment key={`${task.id}-p-${idx}`}>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--bg-muted)] text-[var(--text-primary)] font-medium text-xs">
                          {seg}
                        </span>
                        {idx < task.path.length - 1 && (
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Steps */}
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      操作步骤：
                    </div>
                    <ol className="list-decimal pl-5 space-y-1 text-[var(--text-primary)]">
                      {task.steps.map((st, i) => (
                        <li key={i} className="leading-relaxed">
                          {st}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Formula */}
                  {task.formula && (
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[var(--text-muted)]">
                        核心公式 / 函数：
                      </div>
                      <div className="font-mono text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-2.5 text-[var(--accent-text)] break-all">
                        {task.formula}
                      </div>
                    </div>
                  )}

                  {/* Shortcut */}
                  {task.shortcut && (
                    <div className="text-xs text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-muted)]">
                        快捷键：
                      </span>
                      {task.shortcut}
                    </div>
                  )}

                  {/* Pitfalls */}
                  {task.pitfalls.length > 0 && (
                    <div className="rounded-xl bg-[var(--warning-soft)]/70 border border-amber-500/30 p-2.5 space-y-1">
                      <div className="flex items-center gap-1 text-xs font-bold text-[var(--warning)]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>易错点</span>
                      </div>
                      <ul className="list-disc pl-4 text-xs text-[var(--text-primary)] space-y-0.5">
                        {task.pitfalls.map((pit, i) => (
                          <li key={i}>{pit}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Verify */}
                  <div className="rounded-xl bg-[var(--success-soft)]/70 border border-emerald-500/25 p-2.5 flex items-start gap-2 text-xs text-[var(--text-primary)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[var(--success)]">验证点：</span>
                      {task.verify}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
