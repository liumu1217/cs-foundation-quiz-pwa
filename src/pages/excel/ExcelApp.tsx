import React, { useState } from 'react';
import { Home, SlidersHorizontal, BookOpen, History, Sparkles, Play, Trash2 } from 'lucide-react';
import type { AiTeacherConfig, ExcelStoreState, GeneratedExamPaper, GradingReport } from '../../types/excel';
import { composeExamPaper, type ComposeExamOptions } from '../../utils/excel/examComposer';
import { ExcelHome } from './ExcelHome';
import { ExamComposer } from './ExamComposer';
import { ExamRunner } from './ExamRunner';
import { GradingReportView } from './GradingReportView';
import { KnowledgeHub } from './KnowledgeHub';
import { ReferenceDrawer } from './ReferenceDrawer';
import { AiConfigModal } from './AiConfigModal';

interface ExcelAppProps {
  state: ExcelStoreState;
  storageAvailable: boolean;
  onRecordReport: (report: GradingReport) => void;
  onUpdateReportAiFeedback: (reportId: string, feedback: string) => void;
  onUpdateAiConfig: (cfg: AiTeacherConfig) => void;
  onClearHistory: () => void;
}

type ExcelTab = 'home' | 'composer' | 'knowledge' | 'history';

export const ExcelApp: React.FC<ExcelAppProps> = ({
  state,
  storageAvailable,
  onRecordReport,
  onUpdateReportAiFeedback,
  onUpdateAiConfig,
  onClearHistory,
}) => {
  const [tab, setTab] = useState<ExcelTab>('home');
  const [activePaper, setActivePaper] = useState<GeneratedExamPaper | null>(null);
  const [activeReport, setActiveReport] = useState<GradingReport | null>(null);
  const [phase, setPhase] = useState<'browse' | 'exam' | 'report'>('browse');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerGuides, setDrawerGuides] = useState<string[]>([]);
  const [drawerFormulas, setDrawerFormulas] = useState<string[]>([]);
  const [drawerTitle, setDrawerTitle] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);

  const handleStartExam = (opts: ComposeExamOptions) => {
    const paper = composeExamPaper(opts);
    setActivePaper(paper);
    setActiveReport(null);
    setPhase('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGraded = (report: GradingReport) => {
    onRecordReport(report);
    setActiveReport(report);
    setPhase('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReference = (guideIds: string[], formulaIds: string[], title: string) => {
    setDrawerGuides(guideIds);
    setDrawerFormulas(formulaIds);
    setDrawerTitle(title);
    setDrawerOpen(true);
  };

  if (phase === 'exam' && activePaper) {
    return (
      <div className="pb-12">
        <ExamRunner
          paper={activePaper}
          onExit={() => setPhase('browse')}
          onGraded={handleGraded}
        />
      </div>
    );
  }

  if (phase === 'report' && activeReport) {
    return (
      <div className="pb-12">
        <GradingReportView
          report={activeReport}
          paper={activePaper}
          aiConfig={state.aiConfig}
          onOpenAiConfig={() => setAiModalOpen(true)}
          onUpdateAiFeedback={onUpdateReportAiFeedback}
          onOpenReference={handleOpenReference}
          onRetakeWrong={(wrongIds) =>
            handleStartExam({
              mode: 'weakness',
              questionIds: wrongIds,
              title: '错题专项复测卷',
            })
          }
          onBackHome={() => {
            setPhase('browse');
            setTab('home');
          }}
        />
        <ReferenceDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          guideIds={drawerGuides}
          formulaIds={drawerFormulas}
          title={drawerTitle}
        />
        <AiConfigModal
          open={aiModalOpen}
          onClose={() => setAiModalOpen(false)}
          config={state.aiConfig}
          onSave={onUpdateAiConfig}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-12">
      {!storageAvailable && (
        <div className="p-3 rounded-xl bg-[var(--warning-soft)] text-[var(--warning)] text-xs">
          当前浏览器禁用了本地存储，考试记录仅在本次页面有效。
        </div>
      )}

      {/* 顶部二级导航栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 card-surface rounded-2xl p-2">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'home' as const, label: '实操考场', icon: Home },
            { id: 'composer' as const, label: '自由组卷', icon: SlidersHorizontal },
            { id: 'knowledge' as const, label: '操作与公式手册', icon: BookOpen },
            { id: 'history' as const, label: `历次成绩 (${state.examHistory.length})`, icon: History },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAiModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>{state.aiConfig.apiKey ? `AI 老师 (${state.aiConfig.provider})` : '配置 AI 老师'}</span>
        </button>
      </div>

      {tab === 'home' && (
        <ExcelHome
          state={state}
          onStartExam={handleStartExam}
          onOpenComposer={() => setTab('composer')}
          onOpenKnowledge={() => setTab('knowledge')}
        />
      )}

      {tab === 'composer' && <ExamComposer onStartExam={handleStartExam} />}

      {tab === 'knowledge' && <KnowledgeHub />}

      {tab === 'history' && (
        <div className="space-y-3">
          <div className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-[var(--text-primary)]">历次仿真模考记录</h3>
              <p className="text-xs text-[var(--text-muted)]">
                系统自动记录扣分考点，随时可点击下方按钮针对薄弱项一键重考
              </p>
            </div>
            <div className="flex items-center gap-2">
              {state.weakQuestionIds.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    handleStartExam({
                      mode: 'weakness',
                      weakQuestionIds: state.weakQuestionIds,
                      title: '薄弱考点专项复测卷',
                    })
                  }
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>一键进入薄弱项重考</span>
                </button>
              )}
              {state.examHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空记录</span>
                </button>
              )}
            </div>
          </div>

          {state.examHistory.length === 0 ? (
            <div className="card-surface rounded-2xl p-8 text-center space-y-3">
              <div className="text-sm text-[var(--text-muted)]">还没有参加过 Excel 实操模考</div>
              <button
                type="button"
                onClick={() => handleStartExam({ mode: 'random', title: '随机仿真全真模考卷' })}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>一键进入考试</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {state.examHistory.map((h) => (
                <div key={h.id} className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-[var(--text-primary)]">{h.paperTitle}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {new Date(h.submittedAt).toLocaleString('zh-CN')} · 失分题数 {h.weakQuestionIds.length}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-bold ${
                        h.percentage >= 85
                          ? 'bg-[var(--success-soft)] text-[var(--success)]'
                          : h.percentage >= 60
                            ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                            : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                      }`}
                    >
                      {h.earnedPoints} / {h.totalPoints} 分（{h.percentage}%）
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <AiConfigModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        config={state.aiConfig}
        onSave={onUpdateAiConfig}
      />
    </div>
  );
};
