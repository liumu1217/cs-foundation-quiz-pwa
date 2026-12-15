import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search as SearchIcon } from 'lucide-react';
import { ALL_QUESTIONS } from '../data';
import { RichQuestionText } from '../components/RichQuestionText';

interface SearchViewProps {
  onBack: () => void;
  onJumpToQuestion: (qid: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onBack, onJumpToQuestion }) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_QUESTIONS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.knowledgePoint.toLowerCase().includes(q) ||
        (item.sourceTag && item.sourceTag.toLowerCase().includes(q)) ||
        (item.options && item.options.some((o) => o.toLowerCase().includes(q)))
    ).slice(0, 50);
  }, [query]);

  return (
    <div className="space-y-4 pb-10">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)]"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="relative flex-1">
          <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入题干关键词、考点、快捷键（如：补码、格式刷、TCP）..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {!query.trim() ? (
        <div className="card-surface rounded-2xl p-8 text-center text-xs text-[var(--text-muted)]">
          支持实时模糊搜索全部 {ALL_QUESTIONS.length} 道题的题干、选项、考点和解析。
        </div>
      ) : results.length === 0 ? (
        <div className="card-surface rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          未找到与“{query}”相关的题目。
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-[var(--text-muted)] px-1">
            匹配到 {results.length} 条结果{results.length === 50 ? '（显示前 50 条）' : ''}
          </div>
          {results.map((item) => (
            <div key={item.id} className="card-surface rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                    {item.category} · {item.knowledgePoint}
                  </span>
                  {item.isKeyFocus && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-semibold border border-amber-500/30">
                      ⭐ 重点 · {item.sourceTag || '26级新题'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToQuestion(item.id)}
                  className="text-[var(--accent-text)] font-medium hover:underline"
                >
                  去刷此题 →
                </button>
              </div>
              <div className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                <RichQuestionText text={item.question} />
              </div>
              {item.options && (
                <div className="text-xs text-[var(--text-muted)] space-y-0.5 pl-2">
                  {item.options.map((opt, idx) => (
                    <div key={idx}>
                      {String.fromCharCode(65 + idx)}. <RichQuestionText text={opt} />
                    </div>
                  ))}
                </div>
              )}
              <div className="text-xs text-[var(--success)] font-semibold">
                答案：
                {item.type === 'boolean'
                  ? item.answer
                    ? '正确'
                    : '错误'
                  : String(item.answer)}
              </div>
              <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-muted)]/70 rounded-xl p-2.5">
                {item.explanation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
