import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Monitor,
  Clock,
  Pause,
  Play,
  Download,
  Upload,
  Columns,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Flag,
  History,
  Image as ImageIcon,
} from 'lucide-react';
import type {
  ExcelPracticeState,
  ExcelQuizItem,
  ExcelTask,
  QuickExamRecord,
  RealExamRating,
  RealExamRecord,
} from '../../types/excel';
import { ExcelQuizWidget } from './ExcelQuizWidget';
import {
  evaluateWorkbookForTasks,
  type AutoCheckResult,
} from '../../utils/xlsxChecker';
import excelRefImages from '../../data/excel-ref-images.json';
import excelTemplatesB64 from '../../data/excel-templates-b64.json';

const REF_IMAGES = excelRefImages as Record<string, string>;
const TEMPLATES_B64 = excelTemplatesB64 as Record<string, string>;

function downloadBase64Xlsx(filename: string) {
  const b64 = TEMPLATES_B64[filename];
  if (!b64) return;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface ExcelExamProps {
  tasks: ExcelTask[];
  state: ExcelPracticeState;
  initialSubTab?: 'quick' | 'real';
  splitScreen: boolean;
  onToggleSplitScreen: () => void;
  onSaveQuickExam: (record: QuickExamRecord, wrongTaskIds: string[]) => void;
  onSaveRealExam: (record: RealExamRecord) => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export const ExcelExam: React.FC<ExcelExamProps> = ({
  tasks,
  state,
  initialSubTab = 'real',
  splitScreen,
  onToggleSplitScreen,
  onSaveQuickExam,
  onSaveRealExam,
}) => {
  const [subTab, setSubTab] = useState<'quick' | 'real'>(initialSubTab);

  // ---------------- Quick Exam State ----------------
  const [quickCount, setQuickCount] = useState<number>(20);
  const [quickPhase, setQuickPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [quickItems, setQuickItems] = useState<Array<{ task: ExcelTask; quiz: ExcelQuizItem }>>([]);
  const [quickIdx, setQuickIdx] = useState(0);
  const [quickResults, setQuickResults] = useState<Record<string, boolean>>({});
  const [quickSecLeft, setQuickSecLeft] = useState(15 * 60);
  const [quickStartTs, setQuickStartTs] = useState(0);

  // ---------------- Real PC Exam State ----------------
  const [realMode, setRealMode] = useState<'mixed' | 'sheets'>('mixed');
  const [realCount, setRealCount] = useState<number>(10);
  const [realSheetCount, setRealSheetCount] = useState<number>(2);
  const [realMinutes, setRealMinutes] = useState<number>(30);
  const [realPhase, setRealPhase] = useState<'setup' | 'running' | 'grading' | 'result'>('setup');
  const [realTasks, setRealTasks] = useState<ExcelTask[]>([]);
  const [realSecLeft, setRealSecLeft] = useState(30 * 60);
  const [realPaused, setRealPaused] = useState(false);
  const [realStartTs, setRealStartTs] = useState(0);
  const [doneFlags, setDoneFlags] = useState<Record<string, boolean>>({});
  const [doubtFlags, setDoubtFlags] = useState<Record<string, boolean>>({});
  const [ratings, setRatings] = useState<Record<string, RealExamRating>>({});
  const [autoChecks, setAutoChecks] = useState<Record<string, AutoCheckResult>>({});
  const [checkMsg, setCheckMsg] = useState<string | null>(null);
  const [lastRealRecord, setLastRealRecord] = useState<RealExamRecord | null>(null);
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Quick Exam Countdown
  useEffect(() => {
    if (quickPhase !== 'running') return;
    const id = window.setInterval(() => {
      setQuickSecLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishQuickExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickPhase, quickItems, quickResults]);

  // Real Exam Countdown
  useEffect(() => {
    if (realPhase !== 'running' || realPaused) return;
    const id = window.setInterval(() => {
      setRealSecLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRealPhase('grading');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [realPhase, realPaused]);

  const startQuickExam = () => {
    const count = quickCount >= tasks.length ? tasks.length : quickCount;
    const picked = pickRandom(tasks, count).map((task) => {
      const autoQs = task.quiz.filter((q) => q.kind !== 'selfcheck');
      const quiz =
        autoQs.length > 0
          ? autoQs[Math.floor(Math.random() * autoQs.length)]
          : task.quiz[0];
      return { task, quiz };
    });
    setQuickItems(picked);
    setQuickIdx(0);
    setQuickResults({});
    setQuickSecLeft(15 * 60);
    setQuickStartTs(Date.now());
    setQuickPhase('running');
  };

  const finishQuickExam = () => {
    const total = quickItems.length;
    let correct = 0;
    const wrongIds: string[] = [];
    for (const item of quickItems) {
      if (quickResults[item.task.id]) {
        correct += 1;
      } else {
        wrongIds.push(item.task.id);
      }
    }
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - quickStartTs) / 1000));
    onSaveQuickExam(
      {
        id: `q-${Date.now()}`,
        date: Date.now(),
        total,
        correct,
        score,
        durationSec,
      },
      wrongIds
    );
    setQuickPhase('result');
  };

  const startRealExam = () => {
    let selected: ExcelTask[] = [];
    if (realMode === 'mixed') {
      selected = pickRandom(tasks, realCount);
    } else {
      // Group by experiment+sheet (excluding Sheet1 rename instruction)
      const sheetKeys = Array.from(
        new Set(
          tasks
            .filter((t) => t.sheet !== 'Sheet1')
            .map((t) => `${t.experiment}::${t.sheet}`)
        )
      );
      const chosenKeys = new Set(pickRandom(sheetKeys, realSheetCount));
      selected = tasks.filter((t) =>
        chosenKeys.has(`${t.experiment}::${t.sheet}`)
      );
    }

    // Sort by original task order so user can work cleanly in Excel
    const orderMap = new Map(tasks.map((t, i) => [t.id, i]));
    selected.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));

    setRealTasks(selected);
    setRealSecLeft(realMinutes * 60);
    setRealPaused(false);
    setRealStartTs(Date.now());
    setDoneFlags({});
    setDoubtFlags({});
    setRatings({});
    setAutoChecks({});
    setCheckMsg(null);
    setLastRealRecord(null);
    setRealPhase('running');
  };

  const handleXlsxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCheckMsg('正在离线解析 .xlsx 工作簿...');
    try {
      const res = await evaluateWorkbookForTasks(file, realTasks);
      setAutoChecks(res);
      const passCnt = Object.values(res).filter((r) => r.status === 'pass').length;
      const failCnt = Object.values(res).filter((r) => r.status === 'fail').length;
      setCheckMsg(
        `已完成「${file.name}」本地机检：通过 ${passCnt} 项，未检测到 ${failCnt} 项（视觉排版题请结合下方步骤自评）。`
      );
    } catch (err) {
      setCheckMsg(
        err instanceof Error ? `机检失败：${err.message}` : '解析 .xlsx 失败'
      );
    }
  };

  const submitRealGrading = () => {
    const maxScore = realTasks.length * 10;
    let totalPts = 0;
    const autoCheckSummary: Record<string, 'pass' | 'fail' | 'manual'> = {};
    for (const t of realTasks) {
      const r = ratings[t.id] ?? 'miss';
      if (r === 'full') totalPts += 10;
      else if (r === 'partial') totalPts += 5;
      if (autoChecks[t.id]) {
        autoCheckSummary[t.id] = autoChecks[t.id].status;
      }
    }
    const score = maxScore > 0 ? Math.round((totalPts / maxScore) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - realStartTs) / 1000));
    const record: RealExamRecord = {
      id: `real-${Date.now()}`,
      date: Date.now(),
      mode: realMode,
      taskIds: realTasks.map((t) => t.id),
      durationSec,
      score,
      maxScore: 100,
      ratings,
      autoCheckSummary,
    };
    onSaveRealExam(record);
    setLastRealRecord(record);
    setRealPhase('result');
  };

  const realByExpSummary = useMemo(() => {
    if (!lastRealRecord) return [];
    const exps = ['实验一', '实验二', '实验三'] as const;
    return exps
      .map((exp) => {
        const sub = realTasks.filter((t) => t.experiment === exp);
        if (!sub.length) return null;
        const fullCnt = sub.filter(
          (t) => lastRealRecord.ratings[t.id] === 'full'
        ).length;
        return { exp, total: sub.length, fullCnt };
      })
      .filter(Boolean) as Array<{ exp: string; total: number; fullCnt: number }>;
  }, [lastRealRecord, realTasks]);

  return (
    <div className="space-y-4 pb-6">
      {/* Sub-tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[var(--bg-muted)]">
        <button
          type="button"
          onClick={() => setSubTab('real')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
            subTab === 'real'
              ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Monitor className="w-4 h-4" />
          <span>电脑真机实操模考</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('quick')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
            subTab === 'quick'
              ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>快速刷题模考</span>
        </button>
      </div>

      {/* ==================== TAB 1: REAL PC EXAM ==================== */}
      {subTab === 'real' && (
        <div className="space-y-4">
          {/* Split-screen toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs text-[var(--text-muted)]">
              建议用 Win + ← / → 将真实 Excel 与本页左右分屏
            </span>
            <button
              type="button"
              onClick={onToggleSplitScreen}
              className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                splitScreen
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-color)] text-[var(--text-secondary)]'
              }`}
            >
              <Columns className="w-4 h-4" />
              <span>{splitScreen ? '退出窄栏分屏' : '分屏窄栏模式'}</span>
            </button>
          </div>

          {realPhase === 'setup' && (
            <div className="space-y-4">
              {/* Template Downloads */}
              <div className="card-surface rounded-2xl p-4 space-y-2.5">
                <div className="font-bold text-sm text-[var(--text-primary)]">
                  第一步：下载空白实验工作簿副本（防覆盖原题）
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { file: '电子表格_实验一.xlsx', label: '下载 实验一.xlsx' },
                    { file: '电子表格_实验二.xlsx', label: '下载 实验二.xlsx' },
                    { file: '电子表格_实验三.xlsx', label: '下载 实验三.xlsx' },
                  ].map((tpl) => (
                    <button
                      key={tpl.file}
                      type="button"
                      onClick={() => downloadBase64Xlsx(tpl.file)}
                      className="min-h-[44px] px-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs font-semibold flex items-center gap-1.5 hover:border-[var(--accent)]"
                    >
                      <Download className="w-4 h-4 text-[var(--accent)]" />
                      <span>{tpl.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Config */}
              <div className="card-surface rounded-2xl p-4 space-y-4">
                <div className="font-bold text-sm text-[var(--text-primary)]">
                  第二步：组卷与计时设置
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    抽题方式
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRealMode('mixed')}
                      className={`min-h-[46px] px-3 rounded-xl border text-xs font-semibold ${
                        realMode === 'mixed'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                      }`}
                    >
                      跨实验随机抽题
                    </button>
                    <button
                      type="button"
                      onClick={() => setRealMode('sheets')}
                      className={`min-h-[46px] px-3 rounded-xl border text-xs font-semibold ${
                        realMode === 'sheets'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                      }`}
                    >
                      随机整表抽考
                    </button>
                  </div>
                </div>

                {realMode === 'mixed' ? (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      抽取任务数量
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[8, 10, 12, 16].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRealCount(n)}
                          className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold ${
                            realCount === n
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {n} 题
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      抽取工作表数量
                    </div>
                    <div className="flex gap-2">
                      {[2, 3].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRealSheetCount(n)}
                          className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold ${
                            realSheetCount === n
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                          }`}
                        >
                          随机 {n} 张表
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    考试限时
                  </div>
                  <div className="flex gap-2">
                    {[15, 30, 45].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setRealMinutes(m)}
                        className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold ${
                          realMinutes === m
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {m} 分钟
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startRealExam}
                  className="w-full min-h-[50px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm"
                >
                  开始闭卷真机模考（隐藏所有操作步骤）
                </button>
              </div>

              {/* History */}
              {state.realExamHistory.length > 0 && (
                <div className="card-surface rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
                    <History className="w-4 h-4 text-[var(--accent)]" />
                    <span>最近真机模考记录</span>
                  </div>
                  <div className="space-y-2">
                    {state.realExamHistory.slice(0, 5).map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--bg-muted)]/60"
                      >
                        <span>
                          {new Date(rec.date).toLocaleString()} · {rec.taskIds.length}题 (
                          {rec.mode === 'mixed' ? '混抽' : '整表'})
                        </span>
                        <span className="font-bold text-[var(--accent-text)]">
                          {rec.score} 分 · {Math.round(rec.durationSec / 60)}分钟
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {realPhase === 'running' && (
            <div className="space-y-3">
              {/* Sticky Timer Bar */}
              <div className="sticky top-14 z-20 card-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 border-[var(--accent)]">
                <div className="flex items-center gap-2 font-mono font-bold text-base text-[var(--danger)]">
                  <Clock className="w-4 h-4" />
                  <span>{formatTimer(realSecLeft)}</span>
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    已做 {Object.values(doneFlags).filter(Boolean).length}/{realTasks.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRealPaused((p) => !p)}
                    className="min-h-[44px] px-3 rounded-xl border border-[var(--border-color)] text-xs font-semibold flex items-center gap-1"
                  >
                    {realPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{realPaused ? '继续' : '暂停'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRealPhase('grading')}
                    className="min-h-[44px] px-3.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
                  >
                    结束并交卷评分
                  </button>
                </div>
              </div>

              {/* Closed-book task list */}
              <div className="space-y-3">
                {realTasks.map((t, idx) => {
                  const isDone = !!doneFlags[t.id];
                  const isDoubt = !!doubtFlags[t.id];
                  return (
                    <div
                      key={t.id}
                      className={`card-surface rounded-2xl p-4 space-y-2.5 ${
                        isDone ? 'border-[var(--success)]/50' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="font-mono font-bold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)]">
                            #{idx + 1} · {t.id}
                          </span>
                          <span className="font-semibold text-[var(--text-secondary)]">
                            {t.experiment} / {t.sheet}
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDoneFlags((prev) => ({ ...prev, [t.id]: !isDone }))
                            }
                            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1 ${
                              isDone
                                ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]'
                                : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isDone ? '已完成' : '标为完成'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDoubtFlags((prev) => ({ ...prev, [t.id]: !isDoubt }))
                            }
                            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1 ${
                              isDoubt
                                ? 'border-amber-500 bg-[var(--warning-soft)] text-[var(--warning)]'
                                : 'border-[var(--border-color)] text-[var(--text-muted)]'
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5" />
                            <span>存疑</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm font-semibold text-[var(--text-primary)] leading-relaxed">
                        {t.requirement}
                      </p>

                      {t.imageRefs && t.imageRefs.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {t.imageRefs.map((src) => (
                            <button
                              key={src}
                              type="button"
                              onClick={() => setZoomImg(REF_IMAGES[src] ?? `./${src}`)}
                              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-muted)] text-xs font-semibold flex items-center gap-1.5"
                            >
                              <ImageIcon className="w-4 h-4 text-[var(--accent)]" />
                              <span>查看参考效果图</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {realPhase === 'grading' && (
            <div className="space-y-4">
              {/* Optional Offline Auto-check */}
              <div className="card-surface rounded-2xl p-4 space-y-2.5 border-[var(--accent)]/40">
                <div className="font-bold text-sm text-[var(--text-primary)]">
                  轨道 A（可选）：上传你做完的 .xlsx 进行本地离线机检
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  纯浏览器本地解析（零上传、离线可用），自动核验工作表名、公式函数、合并单元格、批注、数据验证、条件格式、透视表与图表。
                </p>
                <label className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>选择刚做完的 .xlsx 文件机检</span>
                  <input
                    type="file"
                    accept=".xlsx"
                    onChange={handleXlsxUpload}
                    className="hidden"
                  />
                </label>
                {checkMsg && (
                  <div className="text-xs font-medium text-[var(--accent-text)] bg-[var(--bg-muted)]/60 rounded-xl p-2.5">
                    {checkMsg}
                  </div>
                )}
              </div>

              {/* Per-task Self Grading */}
              <div className="space-y-3">
                <div className="font-bold text-sm text-[var(--text-primary)] px-1">
                  轨道 B：逐题对照标准步骤自评（默认未评按“不会做”计分，失分题自动进错题本）
                </div>

                {realTasks.map((t, idx) => {
                  const ac = autoChecks[t.id];
                  const curRating = ratings[t.id];
                  return (
                    <div key={t.id} className="card-surface rounded-2xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-xs text-[var(--accent-text)]">
                          #{idx + 1} · {t.id} · {t.source}
                        </span>
                        {ac && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              ac.status === 'pass'
                                ? 'bg-[var(--success-soft)] text-[var(--success)]'
                                : ac.status === 'fail'
                                  ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                                  : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
                            }`}
                          >
                            {ac.status === 'pass'
                              ? '机检通过'
                              : ac.status === 'fail'
                                ? '机检未检测到'
                                : '需人工目测'}
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {t.requirement}
                      </p>

                      {ac && ac.details.length > 0 && (
                        <div className="text-[11px] text-[var(--text-secondary)] bg-[var(--bg-muted)]/50 rounded-lg px-2.5 py-1.5">
                          机检详情：{ac.details.join('；')}
                        </div>
                      )}

                      {/* Standard Reference */}
                      <div className="rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-3 text-xs space-y-1.5">
                        <div>
                          <span className="font-bold text-[var(--text-muted)]">路径：</span>
                          {t.path.join(' → ')}
                        </div>
                        {t.formula && (
                          <div className="font-mono text-[var(--accent-text)] break-all">
                            公式：{t.formula}
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-[var(--text-muted)]">步骤：</span>
                          {t.steps.join('；')}
                        </div>
                        <div className="text-[var(--success)]">
                          <span className="font-bold">验收：</span>
                          {t.verify}
                        </div>
                      </div>

                      {/* Rating buttons */}
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'full' as const, label: '完全做对 (10分)', cls: 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]' },
                          { id: 'partial' as const, label: '部分偏差 (5分)', cls: 'border-amber-500 bg-[var(--warning-soft)] text-[var(--warning)]' },
                          { id: 'miss' as const, label: '不会做 (0分)', cls: 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setRatings((prev) => ({ ...prev, [t.id]: opt.id }))
                            }
                            className={`min-h-[44px] px-2 rounded-xl border text-xs font-bold transition-all ${
                              curRating === opt.id
                                ? opt.cls
                                : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={submitRealGrading}
                className="w-full min-h-[50px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm"
              >
                提交自评并生成真机模考报告
              </button>
            </div>
          )}

          {realPhase === 'result' && lastRealRecord && (
            <div className="card-surface rounded-2xl p-5 space-y-4">
              <div className="text-center space-y-1">
                <div className="text-xs text-[var(--text-muted)]">本次真机实操模考成绩</div>
                <div className="text-4xl font-extrabold text-[var(--accent-text)]">
                  {lastRealRecord.score} <span className="text-base font-normal">分</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  用时 {Math.floor(lastRealRecord.durationSec / 60)} 分{' '}
                  {lastRealRecord.durationSec % 60} 秒 · 失分题已自动加入错题本
                </div>
              </div>

              <div className="space-y-2">
                {realByExpSummary.map((row) => (
                  <div
                    key={row.exp}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--bg-muted)]/60"
                  >
                    <span className="font-semibold">{row.exp}</span>
                    <span>
                      完全做对 {row.fullCnt} / {row.total} 题
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setRealPhase('setup')}
                className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm"
              >
                返回真机模考设置
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: QUICK QUIZ EXAM ==================== */}
      {subTab === 'quick' && (
        <div className="space-y-4">
          {quickPhase === 'setup' && (
            <div className="card-surface rounded-2xl p-5 space-y-4">
              <div className="font-bold text-base text-[var(--text-primary)]">
                快速刷题模考（混合三大实验）
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                限时 15 分钟，交卷后自动算分并将错题写入错题本。
              </p>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  抽题数量
                </div>
                <div className="flex flex-wrap gap-2">
                  {[10, 20, 30, tasks.length].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQuickCount(n)}
                      className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold ${
                        quickCount === n
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {n === tasks.length ? `全部 (${n}题)` : `${n} 题`}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={startQuickExam}
                className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm"
              >
                开始快速模考（15 分钟）
              </button>
            </div>
          )}

          {quickPhase === 'running' && quickItems[quickIdx] && (
            <div className="space-y-3">
              <div className="card-surface rounded-2xl p-3 flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-secondary)]">
                  第 {quickIdx + 1} / {quickItems.length} 题
                </span>
                <span className="font-mono font-bold text-sm text-[var(--danger)] flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatTimer(quickSecLeft)}
                </span>
                <button
                  type="button"
                  onClick={finishQuickExam}
                  className="min-h-[44px] px-3 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
                >
                  交卷
                </button>
              </div>

              <div className="card-surface rounded-2xl p-4 sm:p-5 space-y-4">
                <ExcelQuizWidget
                  key={`qe-${quickIdx}-${quickItems[quickIdx].task.id}`}
                  task={quickItems[quickIdx].task}
                  quizItem={quickItems[quickIdx].quiz}
                  onSubmitted={(ok) =>
                    setQuickResults((prev) => ({
                      ...prev,
                      [quickItems[quickIdx].task.id]: ok,
                    }))
                  }
                />

                <div className="flex justify-between gap-2 pt-2">
                  <button
                    type="button"
                    disabled={quickIdx === 0}
                    onClick={() => setQuickIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] px-4 rounded-xl border border-[var(--border-color)] text-xs font-semibold disabled:opacity-40"
                  >
                    上一题
                  </button>
                  {quickIdx < quickItems.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setQuickIdx((i) => i + 1)}
                      className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
                    >
                      下一题
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={finishQuickExam}
                      className="min-h-[44px] px-5 rounded-xl bg-[var(--success)] text-white text-xs font-bold"
                    >
                      完成交卷
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {quickPhase === 'result' && (
            <div className="card-surface rounded-2xl p-5 space-y-4">
              <div className="text-center space-y-1">
                <div className="text-xs text-[var(--text-muted)]">快速刷题模考结果</div>
                <div className="text-4xl font-extrabold text-[var(--accent-text)]">
                  {quickItems.length > 0
                    ? Math.round(
                        (quickItems.filter((it) => quickResults[it.task.id]).length /
                          quickItems.length) *
                          100
                      )
                    : 0}{' '}
                  <span className="text-base font-normal">分</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  答对 {quickItems.filter((it) => quickResults[it.task.id]).length} /{' '}
                  {quickItems.length} 题 · 错题已写入错题本
                </div>
              </div>

              <div className="space-y-2">
                {quickItems
                  .filter((it) => !quickResults[it.task.id])
                  .map((it) => (
                    <div
                      key={it.task.id}
                      className="p-3 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)]/40 text-xs space-y-1"
                    >
                      <div className="font-bold text-[var(--danger)] flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>
                          {it.task.id} · {it.task.sheet}
                        </span>
                      </div>
                      <div className="text-[var(--text-primary)]">{it.task.requirement}</div>
                      <div className="text-[var(--text-secondary)]">
                        路径：{it.task.path.join(' → ')}
                      </div>
                      {it.task.formula && (
                        <div className="font-mono text-[var(--accent-text)] break-all">
                          公式：{it.task.formula}
                        </div>
                      )}
                    </div>
                  ))}
              </div>

              <button
                type="button"
                onClick={() => setQuickPhase('setup')}
                className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-white font-bold text-sm"
              >
                再来一套快速模考
              </button>
            </div>
          )}
        </div>
      )}

      {/* Zoom Image Modal */}
      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="max-w-3xl w-full bg-white rounded-2xl p-3 space-y-2">
            <img src={zoomImg} alt="参考效果图" className="w-full max-h-[80vh] object-contain" />
            <div className="text-center text-xs text-zinc-500 flex items-center justify-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>点击任意位置关闭放大预览</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
