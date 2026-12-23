import React, { useMemo, useState } from 'react';
import { BookOpen, Calculator, Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { OPERATION_GUIDES } from '../../data/excel/guides';
import { FORMULA_GUIDES } from '../../data/excel/formulas';
import type { ExcelSkillCategory } from '../../types/excel';

const OP_CAT_LABELS: Record<ExcelSkillCategory | 'all', string> = {
  all: '全部操作',
  format: '格式与验证',
  formula: '公式计算',
  data: '排序筛选汇总',
  chart: '透视与图表',
};

const FN_CAT_LABELS = ['全部', '统计', '逻辑', '查找引用', '文本日期', '数学排名'] as const;

export const KnowledgeHub: React.FC = () => {
  const [tab, setTab] = useState<'ops' | 'formulas'>('formulas');
  const [query, setQuery] = useState('');
  const [opCat, setOpCat] = useState<ExcelSkillCategory | 'all'>('all');
  const [fnCat, setFnCat] = useState<string>('全部');

  const filteredOps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPERATION_GUIDES.filter((g) => {
      if (opCat !== 'all' && g.category !== opCat) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.menuPath.toLowerCase().includes(q) ||
        g.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, opCat]);

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULA_GUIDES.filter((f) => {
      if (fnCat !== '全部' && f.category !== fnCat) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.syntax.toLowerCase().includes(q) ||
        f.scenarios.some((s) => s.toLowerCase().includes(q)) ||
        f.example.explain.toLowerCase().includes(q)
      );
    });
  }, [query, fnCat]);

  return (
    <div className="space-y-4">
      {/* Sub-tab & Search */}
      <div className="card-surface rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setTab('formulas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tab === 'formulas'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>公式使用情景 ({FORMULA_GUIDES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('ops')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tab === 'ops'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>操作说明卡片 ({OPERATION_GUIDES.length})</span>
            </button>
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === 'formulas' ? '搜函数名或情景，如 VLOOKUP、排名、身份证...' : '搜操作名或路径，如 分类汇总、条件格式...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {tab === 'formulas'
            ? FN_CAT_LABELS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFnCat(c)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    fnCat === c
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {c}
                </button>
              ))
            : (Object.keys(OP_CAT_LABELS) as (ExcelSkillCategory | 'all')[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setOpCat(k)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    opCat === k
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {OP_CAT_LABELS[k]}
                </button>
              ))}
        </div>
      </div>

      {/* Cards Grid */}
      {tab === 'formulas' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredFormulas.map((fn) => (
            <div key={fn.id} className="card-surface rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-base text-[var(--text-primary)]">{fn.name}</h4>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent-text)]">
                  {fn.category}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[var(--bg-muted)] font-mono text-xs text-[var(--text-primary)] break-all">
                {fn.syntax}
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">什么时候用（典型情景）：</div>
                <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                  {fn.scenarios.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">参数拆解：</div>
                {fn.params.map((p, i) => (
                  <div key={i} className="text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--text-primary)]">{p.name}</span>：{p.desc}
                  </div>
                ))}
              </div>
              <div className="p-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
                <div className="flex items-center gap-1 text-[11px] font-bold text-[var(--success)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>真题写法</span>
                </div>
                <div className="font-mono text-xs text-[var(--text-primary)] break-all">{fn.example.formula}</div>
                <div className="text-xs text-[var(--text-muted)]">{fn.example.explain}</div>
              </div>
              {fn.pitfalls.length > 0 && (
                <div className="p-2.5 rounded-xl bg-[var(--warning-soft)] text-xs text-[var(--warning)] space-y-0.5">
                  <div className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>常见报错与避坑</span>
                  </div>
                  {fn.pitfalls.map((p, i) => (
                    <div key={i}>• {p}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredOps.map((g) => (
            <div key={g.id} className="card-surface rounded-2xl p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-sm text-[var(--text-primary)]">{g.title}</h4>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent-text)] shrink-0">
                  {OP_CAT_LABELS[g.category]}
                </span>
              </div>
              <div className="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--bg-muted)] text-[var(--accent-text)] font-medium">
                {g.menuPath}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{g.summary}</p>
              <ol className="list-decimal pl-4 text-xs text-[var(--text-primary)] space-y-1">
                {g.steps.map((s, i) => (
                  <li key={i} className="leading-relaxed">
                    {s}
                  </li>
                ))}
              </ol>
              {g.pitfalls.length > 0 && (
                <div className="p-2.5 rounded-xl bg-[var(--danger-soft)] text-xs text-[var(--danger)] space-y-0.5">
                  <div className="font-bold">高频踩坑提醒：</div>
                  {g.pitfalls.map((p, i) => (
                    <div key={i}>• {p}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
