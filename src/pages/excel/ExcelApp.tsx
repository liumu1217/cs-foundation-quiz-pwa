import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  Zap,
  AlertCircle,
  Award,
  BookMarked,
  AlertTriangle,
} from 'lucide-react';
import excelTasksJson from '../../data/excel-tasks.json';
import type {
  ExcelPracticeState,
  ExcelTask,
  QuickExamRecord,
  RealExamRecord,
} from '../../types/excel';
import { ExcelHome, type ExcelTab } from './ExcelHome';
import { ExcelLearn } from './ExcelLearn';
import { ExcelPractice } from './ExcelPractice';
import { ExcelWrongBook } from './ExcelWrongBook';
import { ExcelExam } from './ExcelExam';
import { ExcelCheatsheetModal } from './ExcelCheatsheetModal';

const EXCEL_TASKS = excelTasksJson as ExcelTask[];

interface ExcelAppProps {
  state: ExcelPracticeState;
  storageAvailable: boolean;
  splitScreen: boolean;
  onToggleSplitScreen: () => void;
  onOpenSettings: () => void;
  onRecordResult: (taskId: string, isCorrect: boolean) => void;
  onTogglePracticed: (taskId: string) => void;
  onRemoveWrong: (taskId: string) => void;
  onSaveQuickExam: (record: QuickExamRecord, wrongTaskIds: string[]) => void;
  onSaveRealExam: (record: RealExamRecord) => void;
}

export const ExcelApp: React.FC<ExcelAppProps> = ({
  state,
  storageAvailable,
  splitScreen,
  onToggleSplitScreen,
  onOpenSettings,
  onRecordResult,
  onTogglePracticed,
  onRemoveWrong,
  onSaveQuickExam,
  onSaveRealExam,
}) => {
  const [tab, setTab] = useState<ExcelTab>('home');
  const [examSubTab, setExamSubTab] = useState<'quick' | 'real'>('real');
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false);

  const wrongCount = Object.values(state.progress).filter(
    (p) => p.inWrongBook
  ).length;

  const handleNavigate = (nextTab: ExcelTab, sub?: 'quick' | 'real') => {
    setTab(nextTab);
    if (sub) setExamSubTab(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-24">
      {/* Storage Warning */}
      {!storageAvailable && (
        <div className="mb-4 rounded-2xl border border-[var(--danger)] bg-[var(--danger-soft)] p-3.5 text-xs text-[var(--danger)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              当前浏览器禁用了 localStorage，刷新后进度可能丢失，请及时点击右上角设置导出备份。
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[36px] px-3 rounded-lg bg-[var(--danger)] text-white font-semibold"
          >
            去导出
          </button>
        </div>
      )}

      {/* Sub-header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="font-extrabold text-lg text-[var(--text-primary)]">
            Excel 操作练习
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            共 {EXCEL_TASKS.length} 项实操考题 · 间隔记忆 + 真机模考
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCheatsheetOpen(true)}
          className="min-h-[44px] px-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5"
        >
          <BookMarked className="w-4 h-4" />
          <span>考前速查表</span>
        </button>
      </div>

      {/* Views */}
      {tab === 'home' && (
        <ExcelHome
          tasks={EXCEL_TASKS}
          state={state}
          onNavigate={handleNavigate}
          onOpenCheatsheet={() => setCheatsheetOpen(true)}
        />
      )}

      {tab === 'learn' && (
        <ExcelLearn
          tasks={EXCEL_TASKS}
          state={state}
          onTogglePracticed={onTogglePracticed}
        />
      )}

      {tab === 'practice' && (
        <ExcelPractice
          tasks={EXCEL_TASKS}
          state={state}
          onRecordResult={onRecordResult}
        />
      )}

      {tab === 'wrong' && (
        <ExcelWrongBook
          tasks={EXCEL_TASKS}
          state={state}
          onRecordResult={onRecordResult}
          onRemoveWrong={onRemoveWrong}
        />
      )}

      {tab === 'exam' && (
        <ExcelExam
          tasks={EXCEL_TASKS}
          state={state}
          initialSubTab={examSubTab}
          splitScreen={splitScreen}
          onToggleSplitScreen={onToggleSplitScreen}
          onSaveQuickExam={onSaveQuickExam}
          onSaveRealExam={onSaveRealExam}
        />
      )}

      {/* Fixed Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-color)] bg-[var(--bg-card)]/95 backdrop-blur-md safe-bottom">
        <div className="max-w-[720px] mx-auto grid grid-cols-5 px-1 py-1">
          {[
            { id: 'home' as const, label: '首页', icon: Home },
            { id: 'learn' as const, label: '学习', icon: BookOpen },
            { id: 'practice' as const, label: '练习', icon: Zap },
            {
              id: 'wrong' as const,
              label: wrongCount > 0 ? `错题(${wrongCount})` : '错题',
              icon: AlertCircle,
            },
            { id: 'exam' as const, label: '模考', icon: Award },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-[var(--accent-text)] bg-[var(--accent-soft)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ExcelCheatsheetModal
        open={cheatsheetOpen}
        onClose={() => setCheatsheetOpen(false)}
        tasks={EXCEL_TASKS}
      />
    </div>
  );
};
