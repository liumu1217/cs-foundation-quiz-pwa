import React, { useMemo, useState } from 'react';
import { Play, SlidersHorizontal, CheckSquare, Square } from 'lucide-react';
import { EXCEL_DATASETS } from '../../data/excel/datasets';
import { EXCEL_QUESTIONS } from '../../data/excel/questions';
import type { DatasetSource, ExcelSkillCategory } from '../../types/excel';
import type { ComposeExamOptions } from '../../utils/excel/examComposer';

interface ExamComposerProps {
  onStartExam: (opts: ComposeExamOptions) => void;
}

const CAT_ITEMS: { id: ExcelSkillCategory; label: string }[] = [
  { id: 'format', label: '格式与验证' },
  { id: 'formula', label: '公式与函数' },
  { id: 'data', label: '排序筛选汇总' },
  { id: 'chart', label: '透视与图表' },
];

export const ExamComposer: React.FC<ExamComposerProps> = ({ onStartExam }) => {
  const [sourceFilter, setSourceFilter] = useState<DatasetSource | 'all'>('all');
  const [selectedCats, setSelectedCats] = useState<ExcelSkillCategory[]>(['format', 'formula', 'data', 'chart']);
  const [selectedDsIds, setSelectedDsIds] = useState<string[]>(EXCEL_DATASETS.map((d) => d.id));
  const [maxQuestions, setMaxQuestions] = useState<number>(8);

  const toggleCat = (id: ExcelSkillCategory) => {
    setSelectedCats((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const toggleDs = (id: string) => {
    setSelectedDsIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const matchingQuestions = useMemo(() => {
    return EXCEL_QUESTIONS.filter((q) => {
      if (sourceFilter !== 'all' && q.source !== sourceFilter) return false;
      if (!selectedCats.includes(q.category)) return false;
      if (!selectedDsIds.includes(q.datasetId)) return false;
      return true;
    });
  }, [sourceFilter, selectedCats, selectedDsIds]);

  const effectiveCount = Math.min(maxQuestions, matchingQuestions.length);

  return (
    <div className="space-y-4">
      <div className="card-surface rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">自由组合出题工坊</h2>
              <p className="text-xs text-[var(--text-muted)]">
                任意勾选考点、数据表与题量，系统自动打包对应初始 `.xlsx` 工作簿
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={matchingQuestions.length === 0}
            onClick={() =>
              onStartExam({
                mode: 'custom',
                sourceFilter,
                categories: selectedCats,
                datasetIds: selectedDsIds,
                maxQuestions,
                title: '自由组合定制模考卷',
              })
            }
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>一键进入考试（{effectiveCount} 题）</span>
          </button>
        </div>

        {/* 1. 题目来源 */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--text-primary)]">1. 题目来源</div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all' as const, label: '混合全题库' },
              { id: 'classic' as const, label: '仅经典三实验派生' },
              { id: 'original' as const, label: '仅原创拓展新表' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSourceFilter(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  sourceFilter === s.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. 知识点模块 */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--text-primary)]">2. 考核知识点模块</div>
          <div className="flex flex-wrap gap-2">
            {CAT_ITEMS.map((c) => {
              const active = selectedCats.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCat(c.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  {active ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. 数据表选择 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-primary)]">3. 参与组卷的 Excel 数据表</span>
            <button
              type="button"
              onClick={() => setSelectedDsIds(EXCEL_DATASETS.map((d) => d.id))}
              className="text-[11px] text-[var(--accent-text)] hover:underline"
            >
              全选
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EXCEL_DATASETS.map((ds) => {
              const active = selectedDsIds.includes(ds.id);
              return (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => toggleDs(ds.id)}
                  className={`flex items-start gap-2 p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]/60'
                      : 'border-[var(--border-color)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {active ? (
                    <CheckSquare className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">{ds.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">{ds.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. 题量滑块 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--text-primary)]">4. 抽取题量</span>
            <span className="text-[var(--text-secondary)]">
              当前匹配题池 <strong>{matchingQuestions.length}</strong> 题，将抽取{' '}
              <strong className="text-[var(--accent-text)]">{effectiveCount}</strong> 题
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={Math.max(2, Math.min(18, matchingQuestions.length || 12))}
            value={maxQuestions}
            onChange={(e) => setMaxQuestions(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="pt-2 border-t border-[var(--border-color)] flex justify-end">
          <button
            type="button"
            disabled={matchingQuestions.length === 0}
            onClick={() =>
              onStartExam({
                mode: 'custom',
                sourceFilter,
                categories: selectedCats,
                datasetIds: selectedDsIds,
                maxQuestions,
                title: '自由组合定制模考卷',
              })
            }
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>一键进入考试</span>
          </button>
        </div>
      </div>
    </div>
  );
};
