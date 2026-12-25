import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Search,
  CheckCircle2,
  Lightbulb,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCheck,
  X,
} from 'lucide-react';
import { CS_HANDBOOK, type HandbookTopicCard } from '../data/cs-handbook';
import type { Category } from '../types/quiz';
import type { QuizState } from '../store/useQuizStore';
import { ALL_QUESTIONS } from '../data';

interface KnowledgeHandbookViewProps {
  state: QuizState;
  initialCategory?: Category;
  onBack: () => void;
  onPracticeCategory: (cat: Category) => void;
}

const MASTERED_KEY = 'cs_handbook_mastered_v1';

function loadMastered(): string[] {
  try {
    const raw = localStorage.getItem(MASTERED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export const KnowledgeHandbookView: React.FC<KnowledgeHandbookViewProps> = ({
  state,
  initialCategory,
  onBack,
  onPracticeCategory,
}) => {
  const [activeCat, setActiveCat] = useState<Category>(
    initialCategory || CS_HANDBOOK[0].category
  );
  const [query, setQuery] = useState('');
  const [maskMode, setMaskMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [masteredIds, setMasteredIds] = useState<string[]>(loadMastered);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  useEffect(() => {
    if (initialCategory) setActiveCat(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    try {
      localStorage.setItem(MASTERED_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  // 统计每个模块当前的错题数，轻量提示薄弱章节
  const wrongByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    const qMap = new Map(ALL_QUESTIONS.map((q) => [q.id, q.category]));
    for (const qid of Object.keys(state.wrongBook)) {
      const cat = qMap.get(qid);
      if (cat) map[cat] = (map[cat] || 0) + 1;
    }
    return map;
  }, [state.wrongBook]);

  const totalCards = useMemo(
    () => CS_HANDBOOK.reduce((sum, m) => sum + m.cards.length, 0),
    []
  );

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const currentModule = CS_HANDBOOK.find((m) => m.category === activeCat) || CS_HANDBOOK[0];

  const displayedCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    // 有搜索关键词时跨全部分类搜索；无搜索时显示当前选中模块
    const pool: { card: HandbookTopicCard; cat: Category }[] = q
      ? CS_HANDBOOK.flatMap((m) => m.cards.map((c) => ({ card: c, cat: m.category })))
      : currentModule.cards.map((c) => ({ card: c, cat: currentModule.category }));

    return pool.filter(({ card }) => {
      if (onlyUnmastered && masteredIds.includes(card.id)) return false;
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.subtitle.toLowerCase().includes(q) ||
        card.points.some(
          (p) => p.label.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q)
        ) ||
        (card.mnemonic && card.mnemonic.toLowerCase().includes(q)) ||
        (card.compareTable &&
          card.compareTable.rows.some((r) => r.some((cell) => cell.toLowerCase().includes(q))))
      );
    });
  }, [query, currentModule, onlyUnmastered, masteredIds]);

  const renderDetailWithMask = (detail: string, maskTarget: string | undefined, keyId: string) => {
    if (!maskMode || !maskTarget) {
      return <span>{detail}</span>;
    }

    // 支持单串或以 / 、 → 逗号分隔的多关键词精准挖空
    const candidates = detail.includes(maskTarget)
      ? [maskTarget]
      : maskTarget
          .split(/\s*(?:\/|→|、)\s*/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && detail.includes(s));

    if (candidates.length === 0) {
      return <span>{detail}</span>;
    }

    // 在 detail 中按出现位置切分并替换为可点击遮罩胶囊
    const escaped = candidates.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'g');
    const parts = detail.split(regex);
    const candSet = new Set(candidates);

    return (
      <span>
        {parts.map((part, idx) => {
          if (!candSet.has(part)) return <React.Fragment key={idx}>{part}</React.Fragment>;
          const itemKey = `${keyId}-${idx}`;
          const isRevealed = Boolean(revealedKeys[itemKey]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleReveal(itemKey)}
              title={isRevealed ? '点击重新遮住' : '点击揭晓答案'}
              className={`inline-flex items-center justify-center min-w-[2.25rem] px-2 py-0.5 mx-0.5 rounded-md font-semibold text-xs transition-all cursor-pointer border ${
                isRevealed
                  ? 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/40'
                  : 'bg-[var(--accent)] text-transparent border-[var(--accent)] select-none shadow-xs'
              }`}
            >
              <span>{part}</span>
            </button>
          );
        })}
      </span>
    );
  };

  return (
    <div className="space-y-4 pb-12">
      {/* 顶部控制条 */}
      <div className="card-surface rounded-2xl p-4 space-y-3 sm:sticky sm:top-16 z-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-muted)] text-[var(--text-secondary)]"
              title="返回首页"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-base text-[var(--text-primary)] truncate">
                计算机基础知识速记手册
              </h2>
              <div className="text-xs text-[var(--text-muted)]">
                已记牢 {masteredIds.length} / {totalCards} 张卡片
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMaskMode((m) => !m);
                setRevealedKeys({});
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                maskMode
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs'
                  : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              {maskMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{maskMode ? '背诵遮罩已开启' : '背诵遮罩（挖空自测）'}</span>
            </button>

            {maskMode && (
              <button
                type="button"
                onClick={() => setRevealedKeys({})}
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[var(--border-color)] text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                title="全部重新遮住"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>全部重遮</span>
              </button>
            )}
          </div>
        </div>

        {/* 搜索 + 仅看未掌握 */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="全局速查：如 补码、端口号、Ctrl+E、#DIV/0!、127..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] absolute right-2 top-1/2 -translate-y-1/2"
                title="清空搜索"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyUnmastered}
              onChange={(e) => setOnlyUnmastered(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>仅看未记牢</span>
          </label>
        </div>

        {/* 六大模块胶囊栏 */}
        {!query.trim() && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CS_HANDBOOK.map((m) => {
              const active = m.category === activeCat;
              const wrongCnt = wrongByCategory[m.category] || 0;
              return (
                <button
                  key={m.category}
                  type="button"
                  onClick={() => setActiveCat(m.category)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <span>{m.shortTitle}</span>
                  {wrongCnt > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                        active
                          ? 'bg-white/25 text-white'
                          : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                      }`}
                    >
                      错{wrongCnt}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 当前模块头部概览 + 去刷本模块真题 */}
      {!query.trim() && (
        <div className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-[var(--text-primary)]">{currentModule.category}</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{currentModule.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => onPracticeCategory(currentModule.category)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>去刷本模块真题 →</span>
          </button>
        </div>
      )}

      {/* 知识卡片列表 */}
      {displayedCards.length === 0 ? (
        <div className="card-surface rounded-2xl p-8 text-center text-xs text-[var(--text-muted)]">
          当前筛选下暂无卡片，试试清空搜索词或取消“仅看未记牢”。
        </div>
      ) : (
        <div className="space-y-4">
          {displayedCards.map(({ card, cat }) => {
            const isMastered = masteredIds.includes(card.id);
            return (
              <div
                key={card.id}
                className={`card-surface rounded-2xl p-4 sm:p-5 space-y-3.5 transition-all ${
                  isMastered ? 'opacity-80 border-[var(--success)]/40' : ''
                }`}
              >
                {/* 卡片头 */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="font-bold text-base text-[var(--text-primary)]">{card.title}</h4>
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent-text)]"
                        >
                          {t}
                        </span>
                      ))}
                      {query.trim() && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-[var(--bg-muted)] text-[var(--text-muted)]">
                          {cat}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{card.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMastered(card.id)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isMastered
                        ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]'
                        : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {isMastered ? <CheckCheck className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{isMastered ? '已记牢' : '标为已记牢'}</span>
                  </button>
                </div>

                {/* 精炼要点 */}
                <div className="space-y-2">
                  {card.points.map((pt, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs leading-relaxed"
                    >
                      <span className="font-bold text-[var(--text-primary)]">{pt.label}：</span>
                      <span className="text-[var(--text-secondary)]">
                        {renderDetailWithMask(pt.detail, pt.maskTarget, `${card.id}-${pIdx}`)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 对比表格 */}
                {card.compareTable && (
                  <div className="overflow-x-auto rounded-xl border border-[var(--border-color)]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--bg-muted)]">
                          {card.compareTable.headers.map((h, hi) => (
                            <th
                              key={hi}
                              className="px-3 py-2 font-bold text-[var(--text-primary)] border-b border-[var(--border-color)] whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {card.compareTable.rows.map((row, ri) => (
                          <tr key={ri} className="border-b last:border-b-0 border-[var(--border-color)]">
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`px-3 py-2 ${
                                  ci === 0
                                    ? 'font-semibold text-[var(--text-primary)] whitespace-nowrap'
                                    : 'text-[var(--text-secondary)]'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* 速记口诀 */}
                {card.mnemonic && (
                  <div className="p-3 rounded-xl bg-[var(--accent-soft)] text-xs text-[var(--accent-text)] flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="font-medium leading-relaxed">{card.mnemonic}</span>
                  </div>
                )}

                {/* 高频避坑 */}
                {card.pitfalls && card.pitfalls.length > 0 && (
                  <div className="p-3 rounded-xl bg-[var(--warning-soft)] text-xs text-[var(--warning)] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>考场易错避坑</span>
                    </div>
                    {card.pitfalls.map((pf, pfi) => (
                      <div key={pfi} className="leading-relaxed">
                        • {pf}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
