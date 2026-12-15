import React from 'react';
import { X, BookMarked, Keyboard, AlertTriangle, Calculator } from 'lucide-react';
import type { ExcelTask } from '../../types/excel';

interface ExcelCheatsheetModalProps {
  open: boolean;
  onClose: () => void;
  tasks: ExcelTask[];
}

export const ExcelCheatsheetModal: React.FC<ExcelCheatsheetModalProps> = ({
  open,
  onClose,
  tasks,
}) => {
  if (!open) return null;

  const formulaTasks = tasks.filter((t) => t.formula.trim().length > 0);
  const shortcutTasks = tasks.filter((t) => t.shortcut.trim().length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-[var(--accent)]" />
            <h3 className="font-bold text-base text-[var(--text-primary)]">
              考前 5 分钟速查表（公式 · 快捷键 · 高频坑点）
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[var(--bg-muted)] text-[var(--text-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-6 text-sm">
          {/* Formulas */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
              <Calculator className="w-4 h-4 text-[var(--accent)]" />
              <span>必考公式与函数汇总（{formulaTasks.length} 项）</span>
            </div>
            <div className="space-y-2">
              {formulaTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--accent-text)]">
                      {t.id} · {t.experiment} / {t.sheet}
                    </span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-[var(--text-primary)] break-all bg-[var(--bg-card)] px-2.5 py-1.5 rounded-lg border border-[var(--border-color)]">
                    {t.formula}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Shortcuts */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
              <Keyboard className="w-4 h-4 text-purple-500" />
              <span>常用快捷键</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {shortcutTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-col gap-1"
                >
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {t.id} · {t.sheet}
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {t.shortcut}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Top Pitfalls */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-[var(--danger)]">
              <AlertTriangle className="w-4 h-4" />
              <span>考场最易丢分 TOP 提醒</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-5">
              <li>
                <strong>实验二 B9 身份证号陷阱</strong>：原表 <code>B9</code> 开头多了中文全角单引号 <code>‘</code>，不删掉会导致性别提错且 VLOOKUP 报 <code>#N/A</code>。
              </li>
              <li>
                <strong>VLOOKUP 区域首列 + 绝对引用</strong>：查找区域必须从身份证号列开始 <code>$B$2:$K$9</code>，按 <code>F4</code> 锁定。
              </li>
              <li>
                <strong>数据验证下拉列表</strong>：来源必须用英文半角逗号 <code>男,女</code>、<code>True,False</code>。
              </li>
              <li>
                <strong>分类汇总前先排序</strong>：必须先按分类字段（如性别）排序，再点“数据 → 分类汇总”。
              </li>
              <li>
                <strong>高级筛选逻辑</strong>：同行表示“与(AND)”，不同行表示“或(OR)”；跨表输出必须先切到目标工作表再点“高级”。
              </li>
              <li>
                <strong>跨列居中 vs 合并居中</strong>：<code>Ctrl+1 → 对齐 → 水平对齐 → 跨列居中</code> 不破坏独立单元格结构。
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
