import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Download,
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  Send,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import type { GeneratedExamPaper, GradingReport } from '../../types/excel';
import { generateStarterWorkbook } from '../../utils/excel/workbookGenerator';
import { gradeSubmittedWorkbook } from '../../utils/excel/excelGrader';

interface ExamRunnerProps {
  paper: GeneratedExamPaper;
  startedAt: number;
  endAt: number;
  onExit: () => void;
  onTimeUp: () => void;
  onGraded: (report: GradingReport) => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamRunner: React.FC<ExamRunnerProps> = ({
  paper,
  startedAt,
  endAt,
  onExit,
  onTimeUp,
  onGraded,
}) => {
  const [remainingSec, setRemainingSec] = useState(() =>
    Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
  );
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
  );
  const [downloaded, setDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [grading, setGrading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const now = Date.now();
      setRemainingSec(Math.max(0, Math.ceil((endAt - now) / 1000)));
      setElapsedSec(Math.max(0, Math.floor((now - startedAt) / 1000)));
    };
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt, endAt]);

  const handleDownloadStarter = async () => {
    try {
      setDownloading(true);
      setErrorMsg(null);
      const bytes = await generateStarterWorkbook(paper);
      const blob = new Blob([bytes.buffer as ArrayBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${paper.title.replace(/[\\/:*?"<>|]/g, '_')}_原始考题.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloaded(true);
    } catch (err) {
      setErrorMsg(`生成初始考题失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setDownloading(false);
    }
  };

  const handleFilePick = (file: File | undefined | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      setErrorMsg('请上传 .xlsx 格式的电子表格文件（如是 .xls 请先在 Excel/WPS 中另存为 .xlsx）');
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
  };

  const handleSubmitExam = async () => {
    if (!selectedFile) {
      setErrorMsg('请先上传你做完并保存好的 .xlsx 文件，再点击交卷判分。');
      return;
    }
    try {
      setGrading(true);
      setErrorMsg(null);
      const buf = await selectedFile.arrayBuffer();
      const report = await gradeSubmittedWorkbook(paper, buf, selectedFile.name, elapsedSec);
      onGraded(report);
    } catch (err) {
      setErrorMsg(`解析判分失败，请确认文件未加密且已保存完整：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 考试顶部状态栏 */}
      <div className="card-surface rounded-2xl p-4 sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-secondary)] cursor-pointer shrink-0"
            title="暂离去查公式或手册，本场试题与 45 分钟倒计时保持不变"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>暂离查公式</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-bold text-sm text-[var(--text-primary)] truncate">{paper.title}</h2>
            <div className="text-xs text-[var(--text-muted)]">
              共 {paper.questions.length} 道大题 · 满分 {paper.totalPoints} 分 · 限时 45 分钟（暂离不会重置题目）
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold ${
              remainingSec < 300
                ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                : 'bg-[var(--bg-muted)] text-[var(--text-primary)]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(remainingSec)}</span>
          </div>

          <button
            type="button"
            onClick={handleDownloadStarter}
            disabled={downloading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
          >
            {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>{downloaded ? '重新下载考题 .xlsx' : '下载考题 .xlsx'}</span>
          </button>
        </div>
      </div>

      {/* 时间到提醒 */}
      {remainingSec === 0 && (
        <div className="card-surface rounded-2xl p-4 border-l-4 border-l-[var(--danger)] bg-[var(--danger-soft)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-[var(--danger)] font-bold">
            45 分钟考试时间已到！若已完成请立即上传文件交卷判分，或点击右侧结束本场考试。
          </div>
          <button
            type="button"
            onClick={onTimeUp}
            className="px-3.5 py-2 rounded-xl bg-[var(--danger)] text-white font-bold cursor-pointer shrink-0"
          >
            结束本场考试
          </button>
        </div>
      )}

      {/* 第一步：下载提示 */}
      <div className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 bg-[var(--accent-soft)]/50">
        <div className="flex items-center gap-2.5 text-xs text-[var(--text-primary)]">
          <FileSpreadsheet className="w-5 h-5 text-[var(--accent)] shrink-0" />
          <span>
            <strong>第 1 步：</strong>点击右上角「下载考题 .xlsx」，用电脑上的 <strong>Microsoft Excel 或 WPS</strong> 打开，严格按下方各工作表要求完成实操。
          </span>
        </div>
        {downloaded && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--success)]">
            <CheckCircle2 className="w-4 h-4" />
            考题文件已下载
          </span>
        )}
      </div>

      {/* 考试题干列表（纯正机考风，绝不泄题） */}
      <div className="space-y-3">
        {paper.questions.map((q, idx) => (
          <div key={q.id} className="card-surface rounded-2xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <h3 className="font-bold text-sm text-[var(--text-primary)]">{q.title}</h3>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                  工作表：{q.sheetName}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent-text)]">
                {q.points} 分
              </span>
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed pl-8">{q.prompt}</p>
          </div>
        ))}
      </div>

      {/* 第二步：保存防坑提醒 + 上传交卷区 */}
      <div className="card-surface rounded-2xl p-5 space-y-4">
        <div className="p-3 rounded-xl bg-[var(--warning-soft)] text-[var(--warning)] text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>交卷前保命提醒：</strong>请务必先在 Excel / WPS 中按 <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-color)] font-mono">Ctrl + S</kbd> 保存文件（建议关闭后再上传），避免只改了界面未写入磁盘导致公式缓存为空或交成空表！
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFilePick(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
              : selectedFile
                ? 'border-[var(--success)] bg-[var(--success-soft)]/50'
                : 'border-[var(--border-color)] hover:border-[var(--accent)] hover:bg-[var(--bg-muted)]/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
          <Upload className="w-7 h-7 mx-auto mb-2 text-[var(--accent)]" />
          {selectedFile ? (
            <div className="space-y-1">
              <div className="text-sm font-bold text-[var(--success)]">已选择：{selectedFile.name}</div>
              <div className="text-xs text-[var(--text-muted)]">
                {(selectedFile.size / 1024).toFixed(1)} KB · 点击或拖拽可更换文件
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                点击此处或将做好的 `.xlsx` 文件拖入这里
              </div>
              <div className="text-xs text-[var(--text-muted)]">支持 Microsoft Excel 与 WPS 保存的 .xlsx 文件</div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={grading || !selectedFile}
            onClick={handleSubmitExam}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-40 cursor-pointer"
          >
            {grading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{grading ? '正在深度解析并判分...' : '交卷并自动判分'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
