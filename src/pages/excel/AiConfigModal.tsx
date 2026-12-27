import React, { useEffect, useState } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import type { AiProviderId, AiTeacherConfig } from '../../types/excel';
import { AI_PROVIDER_PRESETS } from '../../utils/excel/aiTeacher';

interface AiConfigModalProps {
  open: boolean;
  onClose: () => void;
  config: AiTeacherConfig;
  onSave: (cfg: AiTeacherConfig) => void;
}

export const AiConfigModal: React.FC<AiConfigModalProps> = ({ open, onClose, config, onSave }) => {
  const [draft, setDraft] = useState<AiTeacherConfig>(config);

  useEffect(() => {
    if (open) {
      setDraft(config);
    }
  }, [open, config]);

  if (!open) return null;

  const handleProviderChange = (provider: AiProviderId) => {
    const preset = AI_PROVIDER_PRESETS[provider];
    setDraft((prev) => ({
      ...prev,
      provider,
      baseUrl: preset.defaultBaseUrl,
      model: preset.defaultModel,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-bold text-sm text-[var(--text-primary)]">AI 老师深度点评接口设置（可选）</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--text-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] leading-relaxed">
            不配置任何 Key 也可以 100% 正常使用本地自动判分、扣分原因诊断与标准成品下载；配置后可在考后一键生成 AI 老师通俗错因点评。Key 仅保存在你自己的浏览器本地。
          </div>

          <div>
            <label className="block font-semibold text-[var(--text-primary)] mb-1.5">选择模型通道</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(AI_PROVIDER_PRESETS) as AiProviderId[]).map((pid) => {
                const active = draft.provider === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => handleProviderChange(pid)}
                    className={`px-3 py-2 rounded-xl border text-left font-medium transition-all ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {AI_PROVIDER_PRESETS[pid].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[var(--text-primary)] mb-1">API Base URL</label>
            <input
              type="text"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[var(--text-primary)] mb-1">模型名称（Model）</label>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
            />
            {draft.provider === 'gemini' && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  { id: 'gemini-2.5-pro', label: 'gemini-2.5-pro (推荐·强推理)' },
                  { id: 'gemini-3.1-pro-preview', label: 'gemini-3.1-pro-preview (旗舰)' },
                  { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash (极速)' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, model: m.id })}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                      draft.model === m.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-color)] text-[var(--text-muted)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block font-semibold text-[var(--text-primary)] mb-1">API Key</label>
            <input
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder={AI_PROVIDER_PRESETS[draft.provider].placeholderKey}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] font-medium"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-bold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>保存设置</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
