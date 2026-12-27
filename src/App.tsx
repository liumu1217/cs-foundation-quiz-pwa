import React, { useState } from 'react';
import { Settings, Sun, Moon, GraduationCap, FileSpreadsheet } from 'lucide-react';
import { useQuizStore } from './store/useQuizStore';
import { useExcelStore } from './store/useExcelStore';
import { Dashboard, type NavTarget } from './pages/Dashboard';
import { PracticeView } from './pages/PracticeView';
import { MockExamView } from './pages/MockExamView';
import { WrongBookView } from './pages/WrongBookView';
import { FavoritesView } from './pages/FavoritesView';
import { SearchView } from './pages/SearchView';
import { KnowledgeHandbookView } from './pages/KnowledgeHandbookView';
import { ExcelApp } from './pages/excel/ExcelApp';
import { SettingsModal } from './components/SettingsModal';

export function App() {
  const {
    state,
    recordAnswer,
    toggleFavorite,
    saveNote,
    removeWrong,
    saveMockExam,
    setPreference,
    setTheme,
    setFontSize,
    exportData,
    importData,
    resetAll,
  } = useQuizStore();

  const excelStore = useExcelStore();

  const [subject, setSubject] = useState<'cs' | 'excel'>('cs');
  const [nav, setNav] = useState<NavTarget>({ view: 'dashboard' });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const fontScaleClass =
    state.preferences.fontSize === 'sm'
      ? 'font-scale-sm'
      : state.preferences.fontSize === 'lg'
        ? 'font-scale-lg'
        : 'font-scale-md';

  const isDark = state.preferences.theme === 'dark' || state.preferences.theme === 'slate';

  const handleCombinedExport = () => {
    const csObj = JSON.parse(exportData());
    return JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        csQuiz: csObj,
        excelPractice: excelStore.exportExcelData(),
      },
      null,
      2
    );
  };

  const handleCombinedImport = (jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object') return false;
      if (parsed.version === 2 && (parsed.csQuiz || parsed.excelPractice)) {
        let ok = false;
        if (parsed.csQuiz) {
          ok = importData(JSON.stringify(parsed.csQuiz)) || ok;
        }
        if (parsed.excelPractice) {
          ok = excelStore.importExcelData(parsed.excelPractice) || ok;
        }
        return ok;
      }
      // Backward compatible with v1 csQuiz-only backup
      if (parsed.answers) {
        return importData(jsonText);
      }
      if (parsed.progress) {
        return excelStore.importExcelData(parsed);
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${fontScaleClass}`}>
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (subject === 'cs') setNav({ view: 'dashboard' });
            }}
            className="flex items-center gap-2 text-left min-w-0"
          >
            <div className="w-8 h-8 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shadow-xs shrink-0">
              {subject === 'cs' ? (
                <GraduationCap className="w-5 h-5" />
              ) : (
                <FileSpreadsheet className="w-5 h-5" />
              )}
            </div>
            <div className="hidden xs:block sm:block truncate">
              <h1 className="font-bold text-sm text-[var(--text-primary)] leading-tight truncate">
                期末复习助手
              </h1>
              <p className="text-[11px] text-[var(--text-muted)] leading-none truncate">
                {subject === 'cs' ? '大学计算机基础' : 'Excel 操作练习'}
              </p>
            </div>
          </button>

          {/* Subject Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setSubject('cs')}
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-bold transition-all ${
                subject === 'cs'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              计算机基础
            </button>
            <button
              type="button"
              onClick={() => setSubject('excel')}
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-bold transition-all ${
                subject === 'excel'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Excel 实操
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'ivory' : 'dark')}
              className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              title="快速切换亮/暗主题"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              title="外观设置与数据管理"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main
        className={`flex-1 w-full mx-auto px-3 sm:px-4 pt-5 transition-all ${
          subject === 'excel' ? 'max-w-5xl' : 'max-w-3xl'
        }`}
      >
        {subject === 'cs' ? (
          <>
            {nav.view === 'dashboard' && <Dashboard state={state} onNavigate={setNav} />}

            {nav.view === 'practice' && (
              <PracticeView
                state={state}
                initialCategory={nav.category}
                initialQType={nav.initialQType}
                random={nav.random}
                startId={nav.startId}
                onlyIds={nav.onlyIds}
                customTitle={nav.title}
                onBack={() => setNav({ view: 'dashboard' })}
                onRecordAnswer={recordAnswer}
                onToggleFavorite={toggleFavorite}
                onSaveNote={saveNote}
                onOpenHandbook={(cat) => setNav({ view: 'handbook', initialCategory: cat })}
              />
            )}

            {nav.view === 'exam' && (
              <MockExamView
                state={state}
                onBack={() => setNav({ view: 'dashboard' })}
                onSaveExam={saveMockExam}
                onToggleFavorite={toggleFavorite}
                onSaveNote={saveNote}
              />
            )}

            {nav.view === 'wrong' && (
              <WrongBookView
                state={state}
                onBack={() => setNav({ view: 'dashboard' })}
                onStartPractice={(ids, title) =>
                  setNav({ view: 'practice', onlyIds: ids, title })
                }
                onRemoveWrong={removeWrong}
              />
            )}

            {nav.view === 'favorites' && (
              <FavoritesView
                state={state}
                onBack={() => setNav({ view: 'dashboard' })}
                onStartPractice={(ids, title) =>
                  setNav({ view: 'practice', onlyIds: ids, title })
                }
                onToggleFavorite={toggleFavorite}
              />
            )}

            {nav.view === 'search' && (
              <SearchView
                onBack={() => setNav({ view: 'dashboard' })}
                onJumpToQuestion={(qid) =>
                  setNav({ view: 'practice', category: '全部', initialQType: 'all', startId: qid })
                }
              />
            )}

            {nav.view === 'handbook' && (
              <KnowledgeHandbookView
                state={state}
                initialCategory={nav.initialCategory}
                onBack={() => setNav({ view: 'dashboard' })}
                onPracticeCategory={(cat) => setNav({ view: 'practice', category: cat })}
              />
            )}
          </>
        ) : (
          <ExcelApp
            state={excelStore.state}
            storageAvailable={excelStore.storageAvailable}
            onStartActiveExam={excelStore.startActiveExam}
            onClearActiveExam={excelStore.clearActiveExam}
            onRecordReport={excelStore.recordExamReport}
            onUpdateReportAiFeedback={excelStore.updateReportAiFeedback}
            onUpdateAiConfig={excelStore.updateAiConfig}
            onClearHistory={excelStore.clearHistory}
          />
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={state.preferences}
        onSetTheme={setTheme}
        onSetFontSize={setFontSize}
        onSetPref={setPreference}
        onExport={handleCombinedExport}
        onImport={handleCombinedImport}
        onReset={resetAll}
        onResetExcel={excelStore.resetExcel}
      />
    </div>
  );
}

export default App;
