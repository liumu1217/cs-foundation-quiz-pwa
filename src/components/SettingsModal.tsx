import React, { useState } from 'react';
import { X, Download, Upload, Trash2, Check, Info } from 'lucide-react';
import type { FontSizeId, ThemeId, UserPreferences } from '../types/quiz';
import { BANK_STATS } from '../data';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onSetTheme: (t: ThemeId) => void;
  onSetFontSize: (f: FontSizeId) => void;
  onSetPref: <K extends keyof UserPreferences>(k: K, v: UserPreferences[K]) => void;
  onExport: () => string;
  onImport: (json: string) => boolean;
  onReset: () => void;
  onResetExcel?: () => void;
}

const THEMES: { id: ThemeId; name: string; preview: string }[] = [
  { id: 'ivory', name: '极简象牙白', preview: '#FAF9F6' },
  { id: 'warm', name: '暖纸护眼', preview: '#F5EFE6' },
  { id: 'dark', name: '深邃暗夜', preview: '#09090B' },
  { id: 'slate', name: '静谧学院蓝', preview: '#0F172A' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  preferences,
  onSetTheme,
  onSetFontSize,
  onSetPref,
  onExport,
  onImport,
  onReset,
  onResetExcel,
}) => {
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleDownload = () => {
    const content = onExport();
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cs-quiz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('已导出进度备份文件！');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImport(String(reader.result || ''));
      setMsg(ok ? '导入恢复成功！' : '备份文件格式无效，请检查。');
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    const ok = onImport(importText);
    setMsg(ok ? '已从文本恢复学习进度！' : 'JSON 格式有误，导入失败。');
    if (ok) setImportText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-color)]">
          <h3 className="font-semibold text-base text-[var(--text-primary)]">外观设置与数据管理</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--text-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6 text-sm">
          {/* Theme */}
          <div>
            <div className="font-medium text-[var(--text-primary)] mb-2.5">主题皮肤</div>
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((t) => {
                const active = preferences.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSetTheme(t.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-color)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-zinc-400/40 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: t.preview }}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[var(--accent)]" />}
                    </span>
                    <span className="font-medium text-xs text-[var(--text-primary)]">{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="font-medium text-[var(--text-primary)] mb-2.5">正文字号</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'sm' as FontSizeId, label: '标准' },
                { id: 'md' as FontSizeId, label: '偏大' },
                { id: 'lg' as FontSizeId, label: '超大' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSetFontSize(f.id)}
                  className={`py-2 rounded-xl border text-xs font-medium transition-colors ${
                    preferences.fontSize === f.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[var(--text-primary)]">答对后自动跳转下一题</span>
              <input
                type="checkbox"
                checked={preferences.autoNextOnCorrect}
                onChange={(e) => onSetPref('autoNextOnCorrect', e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[var(--text-primary)]">错题连续答对 2 次自动移出错题集</span>
              <input
                type="checkbox"
                checked={preferences.autoRemoveWrongAfterTwo}
                onChange={(e) => onSetPref('autoRemoveWrongAfterTwo', e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)]"
              />
            </label>
          </div>

          {/* Data Backup */}
          <div className="pt-4 border-t border-[var(--border-color)] space-y-3">
            <div className="font-medium text-[var(--text-primary)]">跨设备进度同步与备份</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出进度 JSON</span>
              </button>
              <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-medium cursor-pointer hover:bg-[var(--bg-muted)]">
                <Upload className="w-3.5 h-3.5" />
                <span>选择文件恢复</span>
                <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="或粘贴备份 JSON 文本恢复..."
                className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs"
              />
              <button
                type="button"
                onClick={handlePasteImport}
                className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs hover:bg-[var(--bg-muted)]"
              >
                恢复
              </button>
            </div>

            {msg && <div className="text-xs text-[var(--success)] font-medium">{msg}</div>}

            <div className="pt-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 text-xs text-[var(--danger)] hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空全部刷题进度与错题记录</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[var(--danger)]">确定清空？不可恢复：</span>
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setConfirmReset(false);
                      setMsg('已重置计算机基础进度。');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--danger)] text-white font-semibold"
                  >
                    仅重置计算机基础
                  </button>
                  {onResetExcel && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetExcel();
                        setConfirmReset(false);
                        setMsg('已重置 Excel 实操进度。');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
                    >
                      仅重置 Excel 实操
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      onResetExcel?.();
                      setConfirmReset(false);
                      setMsg('已重置全部两科进度。');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-red-800 text-white font-semibold"
                  >
                    全部重置
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--border-color)]"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bank Info */}
          <div className="pt-4 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)] space-y-1">
            <div className="flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
              <Info className="w-3.5 h-3.5" />
              <span>题库校对审计摘要</span>
            </div>
            <p>
              原始提取 {BANK_STATS.totalRaw} 题 → 语义去重 {BANK_STATS.dedupRemoved} 题 → 最终收录{' '}
              <strong className="text-[var(--text-primary)]">{BANK_STATS.totalFinal}</strong> 题
            </p>
            <p>
              已补全无答案题 {BANK_STATS.filledAnswerCount} 题 · 已校对修正原卷错标{' '}
              {BANK_STATS.correctedCount} 题 · 全计算题经 Python 验算通过
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
