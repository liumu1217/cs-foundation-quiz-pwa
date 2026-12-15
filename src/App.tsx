import React, { useState } from 'react';
import { Settings, Sun, Moon, GraduationCap } from 'lucide-react';
import { useQuizStore } from './store/useQuizStore';
import { Dashboard, type NavTarget } from './pages/Dashboard';
import { PracticeView } from './pages/PracticeView';
import { MockExamView } from './pages/MockExamView';
import { WrongBookView } from './pages/WrongBookView';
import { FavoritesView } from './pages/FavoritesView';
import { SearchView } from './pages/SearchView';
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

  const [nav, setNav] = useState<NavTarget>({ view: 'dashboard' });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const fontScaleClass =
    state.preferences.fontSize === 'sm'
      ? 'font-scale-sm'
      : state.preferences.fontSize === 'lg'
        ? 'font-scale-lg'
        : 'font-scale-md';

  const isDark = state.preferences.theme === 'dark' || state.preferences.theme === 'slate';

  return (
    <div className={`min-h-screen flex flex-col ${fontScaleClass}`}>
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setNav({ view: 'dashboard' })}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base text-[var(--text-primary)] leading-tight">
                大学计算机基础
              </h1>
              <p className="text-[11px] text-[var(--text-muted)] leading-none">
                智能刷题系统 · 离线可用
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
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
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-5">
        {nav.view === 'dashboard' && <Dashboard state={state} onNavigate={setNav} />}

        {nav.view === 'practice' && (
          <PracticeView
            state={state}
            initialCategory={nav.category}
            random={nav.random}
            startId={nav.startId}
            onlyIds={nav.onlyIds}
            customTitle={nav.title}
            initialOnlyKeyFocus={nav.onlyKeyFocus}
            initialSourceTag={nav.sourceTag}
            onBack={() => setNav({ view: 'dashboard' })}
            onRecordAnswer={recordAnswer}
            onToggleFavorite={toggleFavorite}
            onSaveNote={saveNote}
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
              setNav({ view: 'practice', category: '全部', startId: qid })
            }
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
        onExport={exportData}
        onImport={importData}
        onReset={resetAll}
      />
    </div>
  );
}

export default App;
