import React from 'react';
import { Play, Sparkles, Target, Layers, CheckCircle2, Clock } from 'lucide-react';
import { EXCEL_DATASETS } from '../../data/excel/datasets';
import { EXCEL_QUESTIONS } from '../../data/excel/questions';
import type { ExcelStoreState } from '../../types/excel';
import type { ComposeExamOptions } from '../../utils/excel/examComposer';

interface ExcelHomeProps {
  state: ExcelStoreState;
  onStartExam: (opts: ComposeExamOptions) => void;
  onOpenComposer: () => void;
  onOpenKnowledge: () => void;
}

export const ExcelHome: React.FC<ExcelHomeProps> = ({
  state,
  onStartExam,
  onOpenComposer,
  onOpenKnowledge,
}) => {
  const classicDatasets = EXCEL_DATASETS.filter((d) => d.source === 'classic');
  const originalDatasets = EXCEL_DATASETS.filter((d) => d.source === 'original');
  const weakCount = state.weakQuestionIds.length;
  const lastExam = state.examHistory[0];

  const getDatasetStats = (dsId: string) => {
    const qs = EXCEL_QUESTIONS.filter((q) => q.datasetId === dsId);
    const pts = qs.reduce((s, q) => s + q.points, 0);
    return { count: qs.length, pts };
  };

  return (
    <div className="space-y-5">
      {/* 顶部 Hero：一键进入随机仿真全真卷 */}
      <div className="card-surface rounded-2xl p-5 border-l-4 border-l-[var(--accent)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>仿真机考 · 自动判分 · 标准成品对照</span>
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Excel 电脑实操仿真考场
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xl">
              自由组合或随机抽取实验一/二/三及原创业务表格，下载 `.xlsx` 在本地 Excel / WPS 实操完成后直接上传交卷，秒级自动判分并指出扣分原因与操作卡片。
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartExam({ mode: 'random', title: '随机仿真全真模考卷' })}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-bold shadow-md hover:opacity-95 active:scale-[0.99] transition-all shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>一键进入考试</span>
          </button>
        </div>

        {/* 快捷统计与辅入口 */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-color)] text-xs">
          <div className="flex flex-wrap items-center gap-4 text-[var(--text-secondary)]">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" />
              已考 <strong className="text-[var(--text-primary)]">{state.examHistory.length}</strong> 次
            </span>
            {lastExam && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                上次得分 <strong className="text-[var(--text-primary)]">{lastExam.earnedPoints}/{lastExam.totalPoints}</strong>（{lastExam.percentage}%）
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenComposer}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] font-semibold hover:bg-[var(--bg-muted)]"
            >
              自由组合出题
            </button>
            <button
              type="button"
              onClick={onOpenKnowledge}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] font-semibold hover:bg-[var(--bg-muted)]"
            >
              查操作与公式手册
            </button>
          </div>
        </div>
      </div>

      {/* 专攻薄弱项 · 一键进入考试 */}
      <div className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 bg-[var(--warning-soft)]/50">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--warning-soft)] text-[var(--warning)] flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              专攻薄弱项重考
              {weakCount > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-md text-[11px] bg-[var(--danger-soft)] text-[var(--danger)]">
                  待攻克 {weakCount} 个失分考点
                </span>
              )}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {weakCount > 0
                ? '系统已自动汇集你历次扣过分的考点，点击直接生成专属复测卷。'
                : '当前暂无历史错题记录，点击将智能抽取高频易错考点进行强化训练。'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onStartExam({
              mode: 'weakness',
              weakQuestionIds: state.weakQuestionIds,
              title: '薄弱考点专项复测卷',
            })
          }
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold shadow-xs hover:opacity-95 shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>一键进入考试</span>
        </button>
      </div>

      {/* 经典三实验派生专项 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[var(--accent)]" />
            <span>经典三实验派生专练（覆盖实验一/二/三全考点）</span>
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {classicDatasets.map((ds) => {
            const st = getDatasetStats(ds.id);
            return (
              <div key={ds.id} className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent-text)]">
                      经典实验派生
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {st.count} 题 · {st.pts} 分
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[var(--text-primary)] leading-snug">{ds.name}</h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ds.description}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {ds.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md text-[10px] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onStartExam({
                      mode: 'dataset',
                      datasetIds: [ds.id],
                      title: `${ds.name} · 专项机考`,
                    })
                  }
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>一键进入考试</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 原创业务场景拓展专项 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <span>原创拓展实战表（全新真实场景 · 防死记硬背）</span>
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {originalDatasets.map((ds) => {
            const st = getDatasetStats(ds.id);
            return (
              <div key={ds.id} className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--success-soft)] text-[var(--success)]">
                      原创拓展新表
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {st.count} 题 · {st.pts} 分
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[var(--text-primary)]">{ds.name}</h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ds.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {ds.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md text-[10px] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onStartExam({
                      mode: 'dataset',
                      datasetIds: [ds.id],
                      title: `${ds.name} · 专项机考`,
                    })
                  }
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>一键进入考试</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
