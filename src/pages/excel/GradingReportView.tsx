import React, { useState } from 'react';
import {
  Award,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  BookOpen,
  Sparkles,
  Play,
  Settings,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import type { AiTeacherConfig, GeneratedExamPaper, GradingReport } from '../../types/excel';
import { generateSolutionWorkbook } from '../../utils/excel/workbookGenerator';
import { requestAiTeacherFeedback } from '../../utils/excel/aiTeacher';

interface GradingReportViewProps {
  report: GradingReport;
  paper: GeneratedExamPaper | null;
  aiConfig: AiTeacherConfig;
  onOpenAiConfig: () => void;
  onUpdateAiFeedback: (reportId: string, feedback: string) => void;
  onOpenReference: (guideIds: string[], formulaIds: string[], title: string) => void;
  onRetakeWrong: (wrongIds: string[]) => void;
  onBackHome: () => void;
}

export const GradingReportView: React.FC<GradingReportViewProps> = ({
  report,
  paper,
  aiConfig,
  onOpenAiConfig,
  onUpdateAiFeedback,
  onOpenReference,
  onRetakeWrong,
  onBackHome,
}) => {
  const [downloadingSol, setDownloadingSol] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const wrongIds = report.items.filter((i) => i.status !== 'full').map((i) => i.questionId);

  const handleDownloadSolution = async () => {
    if (!paper) return;
    try {
      setDownloadingSol(true);
      const bytes = await generateSolutionWorkbook(paper);
      const blob = new Blob([bytes.buffer as ArrayBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${paper.title.replace(/[\\/:*?"<>|]/g, '_')}_标准成品答案.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingSol(false);
    }
  };

  const handleAskAiTeacher = async () => {
    if (!aiConfig.apiKey.trim()) {
      onOpenAiConfig();
      return;
    }
    try {
      setAiLoading(true);
      setAiError(null);
      const feedback = await requestAiTeacherFeedback(aiConfig, report);
      onUpdateAiFeedback(report.id, feedback);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : String(err));
    } finally {
      setAiLoading(false);
    }
  };

  const scoreColor =
    report.percentage >= 85
      ? 'text-[var(--success)]'
      : report.percentage >= 60
        ? 'text-[var(--warning)]'
        : 'text-[var(--danger)]';

  return (
    <div className="space-y-4">
      {/* 成绩总览卡 */}
      <div className="card-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)] text-[var(--text-secondary)]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="font-bold text-base text-[var(--text-primary)]">{report.paperTitle} · 判分报告</h2>
              <div className="text-xs text-[var(--text-muted)]">
                提交文件：{report.fileName} · 用时 {Math.floor(report.elapsedSeconds / 60)} 分 {report.elapsedSeconds % 60} 秒
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className={`text-2xl font-black ${scoreColor}`}>
                {report.earnedPoints} <span className="text-sm font-semibold text-[var(--text-muted)]">/ {report.totalPoints} 分</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-secondary)]">得分率 {report.percentage}%</div>
            </div>
            <Award className={`w-9 h-9 ${scoreColor}`} />
          </div>
        </div>

        {/* 快捷操作按钮组 */}
        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--border-color)]">
          {paper && (
            <button
              type="button"
              onClick={handleDownloadSolution}
              disabled={downloadingSol}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              {downloadingSol ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>下载本次试卷标准成品 .xlsx（并排对照）</span>
            </button>
          )}

          {wrongIds.length > 0 && (
            <button
              type="button"
              onClick={() => onRetakeWrong(wrongIds)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold shadow-xs hover:opacity-95 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>错题重考 · 一键进入考试（{wrongIds.length} 题）</span>
            </button>
          )}
        </div>
      </div>

      {/* 机考高频 5 大冤枉分红色警示区 */}
      {report.traps.length > 0 && (
        <div className="card-surface rounded-2xl p-4 border-l-4 border-l-[var(--danger)] bg-[var(--danger-soft)]/60 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--danger)]">
            <AlertOctagon className="w-5 h-5 shrink-0" />
            <span>触发机考高频冤枉分警示（{report.traps.length} 项）</span>
          </div>
          <div className="space-y-2">
            {report.traps.map((t, i) => (
              <div key={i} className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--danger)]/30 text-xs space-y-1">
                <div className="font-bold text-[var(--danger)]">
                  [{t.questionTitle}] {t.title}
                </div>
                <div className="text-[var(--text-secondary)] leading-relaxed">{t.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI 老师深度点评面板 */}
      <div className="card-surface rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-bold text-sm text-[var(--text-primary)]">AI 老师深度点评与提分建议</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAiConfig}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{aiConfig.apiKey ? `${aiConfig.provider.toUpperCase()} 已配置` : '配置 Gemini / AI 接口'}</span>
            </button>
            <button
              type="button"
              onClick={handleAskAiTeacher}
              disabled={aiLoading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
            >
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{report.aiFeedback ? '重新生成点评' : 'AI 老师深度点评'}</span>
            </button>
          </div>
        </div>

        {aiError && (
          <div className="p-3 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-xs">{aiError}</div>
        )}

        {report.aiFeedback ? (
          <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
            {report.aiFeedback}
          </div>
        ) : (
          <div className="text-xs text-[var(--text-muted)]">
            {aiConfig.apiKey
              ? '点击右侧「AI 老师深度点评」，将根据本次扣分项生成通俗易懂的错因讲解与公式修正建议。'
              : '提示：纯本地规则引擎已完成全量自动判分；如需 AI 老师语音/文字口吻的额外点评，可点击右上角填入 Gemini 或 OpenAI Key。'}
          </div>
        )}
      </div>

      {/* 逐题得分与扣分原因明细 */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">逐题判分与扣分诊断明细</h3>
        {report.items.map((item, idx) => (
          <div key={item.questionId} className="card-surface rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {item.status === 'full' ? (
                  <CheckCircle2 className="w-5 h-5 text-[var(--success)] shrink-0" />
                ) : item.status === 'partial' ? (
                  <AlertTriangle className="w-5 h-5 text-[var(--warning)] shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-[var(--danger)] shrink-0" />
                )}
                <span className="font-bold text-sm text-[var(--text-primary)]">
                  {idx + 1}. {item.questionTitle}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[11px] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                  {item.sheetName}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                    item.status === 'full'
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : item.status === 'partial'
                        ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                        : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  }`}
                >
                  {item.earnedPoints} / {item.maxPoints} 分
                </span>

                {(item.relatedGuideIds.length > 0 || item.relatedFormulaIds.length > 0) && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenReference(item.relatedGuideIds, item.relatedFormulaIds, `${item.questionTitle} · 操作与公式指南`)
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold hover:opacity-90 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>看操作/公式卡片</span>
                  </button>
                )}
              </div>
            </div>

            {/* 检查点明细 */}
            <div className="space-y-2">
              {item.details.map((d, di) => (
                <div
                  key={di}
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    d.passed
                      ? 'border-[var(--border-color)] bg-[var(--bg-primary)]'
                      : 'border-[var(--danger)]/40 bg-[var(--danger-soft)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span className={d.passed ? 'text-[var(--success)]' : 'text-[var(--danger)]'}>
                      {d.passed ? '✓ ' : '✗ '}
                      {d.ruleDesc}
                    </span>
                  </div>
                  {!d.passed && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px]">
                      <div className="text-[var(--text-secondary)]">
                        <strong>题目期望：</strong>
                        {d.expected}
                      </div>
                      <div className="text-[var(--danger)]">
                        <strong>实际检测：</strong>
                        {d.actual}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 考后标准写法摘要 */}
            {item.status !== 'full' && (
              <div className="p-3 rounded-xl bg-[var(--accent-soft)]/50 text-xs text-[var(--text-primary)]">
                <strong>标准操作/公式要点：</strong>
                {item.solutionSummary}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
