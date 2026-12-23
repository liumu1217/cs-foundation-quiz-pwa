import React from 'react';
import { X, BookOpen, Calculator, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { OPERATION_GUIDES } from '../../data/excel/guides';
import { FORMULA_GUIDES } from '../../data/excel/formulas';

interface ReferenceDrawerProps {
  open: boolean;
  onClose: () => void;
  guideIds: string[];
  formulaIds: string[];
  title?: string;
}

export const ReferenceDrawer: React.FC<ReferenceDrawerProps> = ({
  open,
  onClose,
  guideIds,
  formulaIds,
  title = '关联操作说明与公式手册',
}) => {
  if (!open) return null;

  const guides = OPERATION_GUIDES.filter((g) => guideIds.includes(g.id));
  const formulas = FORMULA_GUIDES.filter((f) => formulaIds.includes(f.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="w-full max-w-md h-full bg-[var(--bg-card)] border-l border-[var(--border-color)] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <h3 className="font-bold text-sm text-[var(--text-primary)] truncate">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--text-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-sm">
          {formulas.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] uppercase tracking-wider">
                <Calculator className="w-4 h-4" />
                <span>对应公式与函数用法（{formulas.length}）</span>
              </div>
              {formulas.map((fn) => (
                <div
                  key={fn.id}
                  className="p-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-base text-[var(--text-primary)]">{fn.name}</span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--accent-soft)] text-[var(--accent-text)]">
                      {fn.category}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--bg-muted)] font-mono text-xs text-[var(--text-primary)] break-all">
                    {fn.syntax}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">适用情景：</div>
                    <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                      {fn.scenarios.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] space-y-1">
                    <div className="text-[11px] font-semibold text-[var(--success)] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>真题写法示例</span>
                    </div>
                    <div className="font-mono text-xs text-[var(--text-primary)] break-all">{fn.example.formula}</div>
                    <div className="text-xs text-[var(--text-muted)]">{fn.example.explain}</div>
                  </div>
                  {fn.pitfalls.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-[var(--warning-soft)] text-xs text-[var(--warning)] space-y-1">
                      <div className="font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>考场避坑</span>
                      </div>
                      {fn.pitfalls.map((p, i) => (
                        <div key={i}>• {p}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {guides.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>对应操作步骤卡片（{guides.length}）</span>
              </div>
              {guides.map((g) => (
                <div
                  key={g.id}
                  className="p-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2.5"
                >
                  <div className="font-bold text-sm text-[var(--text-primary)]">{g.title}</div>
                  <div className="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)] font-medium">
                    路径：{g.menuPath}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{g.summary}</p>
                  <ol className="list-decimal pl-4 text-xs text-[var(--text-primary)] space-y-1">
                    {g.steps.map((st, i) => (
                      <li key={i} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                  {g.pitfalls.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-[var(--danger-soft)] text-xs text-[var(--danger)] space-y-1">
                      <div className="font-semibold">高频失分提醒：</div>
                      {g.pitfalls.map((p, i) => (
                        <div key={i}>• {p}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {guides.length === 0 && formulas.length === 0 && (
            <div className="text-center py-10 text-xs text-[var(--text-muted)]">
              该题暂无绑定的专项卡片，你可以前往「操作与公式手册」查看全部攻略。
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
