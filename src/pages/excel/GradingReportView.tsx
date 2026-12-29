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
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from 'lucide-react';
import type { AiTeacherConfig, ExcelQuestionSpec, GeneratedExamPaper, GradingReport, ItemGradeResult } from '../../types/excel';
import { EXCEL_QUESTIONS } from '../../data/excel/questions';
import { generateSolutionWorkbook } from '../../utils/excel/workbookGenerator';
import { buildAiTeacherPrompt, requestAiTeacherFeedback } from '../../utils/excel/aiTeacher';

const QUESTION_MAP = new Map<string, ExcelQuestionSpec>(
  EXCEL_QUESTIONS.map((q) => [q.id, q])
);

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

interface ItemSolutionSectionProps {
  item: ItemGradeResult;
}

const ItemSolutionSection: React.FC<ItemSolutionSectionProps> = ({ item }) => {
  const isFull = item.status === 'full';
  const [expanded, setExpanded] = useState(!isFull);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const latestQ = QUESTION_MAP.get(item.questionId);
  const steps = latestQ?.solutionSteps ?? item.solutionSteps;
  const fallbackSummary = latestQ?.solutionSummary ?? item.solutionSummary;
  const hasSteps = Boolean(steps && steps.length > 0);

  const handleCopyFormula = async (formula: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(formula);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = formula;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 2000);
  };

  if (!hasSteps && isFull) {
    return null;
  }

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)]/70 text-[var(--accent-text)] text-xs font-bold hover:opacity-90 cursor-pointer"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{expanded ? '收起标准写法' : '查看标准写法'}</span>
        </button>
      </div>

      {expanded &&
        (hasSteps && steps ? (
          <div className="space-y-2">
            {steps.map((step, si) => (
              <div
                key={si}
                className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono font-bold text-[11px]">
                    {step.target}
                  </span>
                  {step.menuPath && (
                    <span className="px-2 py-0.5 rounded-md bg-[var(--bg-muted)] text-[var(--text-secondary)] text-[11px]">
                      {step.menuPath}
                    </span>
                  )}
                </div>

                {step.formula && (
                  <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)]">
                    <code className="font-mono text-[11px] text-[var(--text-primary)] break-all select-all">
                      {step.formula}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyFormula(step.formula!, si)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                        copiedIdx === si
                          ? 'bg-[var(--success)] text-white'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {copiedIdx === si ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedIdx === si ? '已复制' : '复制'}</span>
                    </button>
                  </div>
                )}

                <div className="text-[var(--text-secondary)] leading-relaxed">{step.explain}</div>

                {step.tip && (
                  <div className="flex items-start gap-1.5 p-2 rounded-lg bg-[var(--warning-soft)]/70 text-[var(--warning)] text-[11px] leading-relaxed">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{step.tip}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-[var(--accent-soft)]/50 text-xs text-[var(--text-primary)]">
            <strong>标准操作/公式要点：</strong>
            {fallbackSummary}
          </div>
        ))}
    </div>
  );
};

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
  const [solError, setSolError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const wrongIds = report.items.filter((i) => i.status !== 'full').map((i) => i.questionId);

  const handleDownloadSolution = async () => {
    if (!paper) return;
    try {
      setDownloadingSol(true);
      setSolError(null);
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
    } catch (err) {
      setSolError(err instanceof Error ? err.message : '生成标准成品工作簿失败');
    } finally {
      setDownloadingSol(false);
    }
  };

  const handleCopyForChat = async () => {
    const text = buildAiTeacherPrompt(report);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 3000);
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
        {solError && (
          <div className="p-2.5 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-xs">
            {solError}
          </div>
        )}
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
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyForChat}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                copiedPrompt
                  ? 'bg-[var(--success)] text-white'
                  : 'bg-[var(--accent)] text-white hover:opacity-95'
              }`}
            >
              {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedPrompt ? '已复制！切回聊天框 Ctrl+V 发送' : '一键复制错题诊断发给哈基米（免 API Key）'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAiConfig}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{aiConfig.apiKey ? `${aiConfig.provider.toUpperCase()} 已配置` : '可选：配置 Key'}</span>
            </button>

            {aiConfig.apiKey && (
              <button
                type="button"
                onClick={handleAskAiTeacher}
                disabled={aiLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold hover:opacity-90 cursor-pointer"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{report.aiFeedback ? '重新网页直连点评' : '网页直连点评'}</span>
              </button>
            )}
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
            无需配置任何 API Key：点击上方「一键复制错题诊断发给哈基米」，切回对话窗口按 <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-muted)] border border-[var(--border-color)] font-mono">Ctrl + V</kbd> 发送即可获得逐题错因剖析与提分建议。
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

            {/* 考后标准写法卡片 / 兜底摘要 */}
            <ItemSolutionSection item={item} />
          </div>
        ))}
      </div>
    </div>
  );
};
