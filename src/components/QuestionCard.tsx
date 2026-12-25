import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Star,
  AlertTriangle,
  StickyNote,
  Eye,
  Flag,
} from 'lucide-react';
import type { Category, Question } from '../types/quiz';
import { RichQuestionText } from './RichQuestionText';

const TYPE_LABELS: Record<Question['type'], string> = {
  single: '单选题',
  boolean: '判断题',
  fill: '填空题',
  essay: '简答题',
};

function normalizeFill(s: string): string {
  return s
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim();
}

export interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  userAnswer?: string | boolean;
  isFavorite: boolean;
  note?: string;
  reciteMode?: boolean;
  examMode?: boolean;
  isFlagged?: boolean;
  onAnswer: (userAnswer: string | boolean, isCorrect: boolean) => void;
  onToggleFavorite: () => void;
  onSaveNote: (text: string) => void;
  onToggleFlag?: () => void;
  onOpenHandbook?: (cat: Category) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  total,
  userAnswer,
  isFavorite,
  note = '',
  reciteMode = false,
  examMode = false,
  isFlagged = false,
  onAnswer,
  onToggleFavorite,
  onSaveNote,
  onToggleFlag,
  onOpenHandbook,
}) => {
  const [fillInput, setFillInput] = useState('');
  const [essayDraft, setEssayDraft] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [noteDraft, setNoteDraft] = useState(note);

  useEffect(() => {
    setFillInput(typeof userAnswer === 'string' ? userAnswer : '');
    setEssayDraft('');
    setRevealed(false);
    setShowNoteEditor(false);
    setNoteDraft(note);
  }, [question.id, note]);

  const hasAnswered = userAnswer !== undefined;
  const showSolution = reciteMode || (!examMode && (hasAnswered || revealed));

  const checkFillCorrect = (val: string): boolean => {
    const norm = normalizeFill(val);
    if (!norm) return false;
    const candidates = [String(question.answer), ...(question.aliases || [])];
    return candidates.some((c) => normalizeFill(c) === norm);
  };

  const handleFillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fillInput.trim()) return;
    const ok = checkFillCorrect(fillInput);
    onAnswer(fillInput.trim(), ok);
  };

  return (
    <div className="card-surface rounded-2xl p-4 sm:p-6 transition-all">
      {/* Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)]">
            {TYPE_LABELS[question.type]}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-muted)] text-[var(--text-secondary)]">
            {question.category}
          </span>
          <span className="text-xs text-[var(--text-muted)] font-mono">
            {index + 1} / {total}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {examMode && onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              className={`p-2 rounded-xl border transition-colors ${
                isFlagged
                  ? 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]'
                  : 'border-[var(--border-color)] text-[var(--text-muted)] hover:bg-[var(--bg-muted)]'
              }`}
              title="标记疑问题"
            >
              <Flag className="w-4 h-4" />
            </button>
          )}
          {!examMode && (
            <button
              type="button"
              onClick={() => setShowNoteEditor((v) => !v)}
              className={`p-2 rounded-xl border transition-colors ${
                note
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-color)] text-[var(--text-muted)] hover:bg-[var(--bg-muted)]'
              }`}
              title="个人助记笔记"
            >
              <StickyNote className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleFavorite}
            className={`p-2 rounded-xl border transition-colors ${
              isFavorite
                ? 'border-amber-400 bg-amber-500/10 text-amber-500'
                : 'border-[var(--border-color)] text-[var(--text-muted)] hover:bg-[var(--bg-muted)]'
            }`}
            title={isFavorite ? '取消收藏' : '收藏题目'}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Correction Notice if any */}
      {!examMode && question.correctionNote && (
        <div className="mb-3 flex items-start gap-2 rounded-xl px-3 py-2 text-xs bg-[var(--warning-soft)] text-[var(--warning)] border border-[var(--warning)]/25">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>已校对修正原卷错标：{question.correctionNote}</span>
        </div>
      )}

      {/* Question Stem */}
      <div className="text-[1.05em] leading-relaxed font-medium text-[var(--text-primary)] mb-5">
        <RichQuestionText text={question.question} />
      </div>

      {/* Single Choice Options */}
      {question.type === 'single' && question.options && (
        <div className="space-y-2.5">
          {question.options.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = userAnswer === letter;
            const isRightOption = question.answer === letter;

            let cardCls =
              'border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)]';
            let badgeCls =
              'border-[var(--border-color)] bg-[var(--bg-muted)] text-[var(--text-secondary)]';

            if (examMode) {
              if (isSelected) {
                cardCls = 'border-[var(--accent)] bg-[var(--accent-soft)]';
                badgeCls = 'border-[var(--accent)] bg-[var(--accent)] text-white';
              }
            } else if (showSolution) {
              if (isRightOption) {
                cardCls = 'border-[var(--success)] bg-[var(--success-soft)]';
                badgeCls = 'border-[var(--success)] bg-[var(--success)] text-white';
              } else if (isSelected && !isRightOption) {
                cardCls = 'border-[var(--danger)] bg-[var(--danger-soft)]';
                badgeCls = 'border-[var(--danger)] bg-[var(--danger)] text-white';
              }
            }

            return (
              <button
                key={letter}
                type="button"
                disabled={!examMode && hasAnswered}
                onClick={() => onAnswer(letter, letter === question.answer)}
                className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-all active:scale-[0.99] ${cardCls}`}
              >
                <span
                  className={`w-7 h-7 rounded-lg border text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${badgeCls}`}
                >
                  {letter}
                </span>
                <span className="flex-1 leading-relaxed text-[var(--text-primary)]">
                  <RichQuestionText text={opt} />
                </span>
                {!examMode && showSolution && isRightOption && (
                  <CheckCircle2 className="w-5 h-5 text-[var(--success)] shrink-0 mt-0.5" />
                )}
                {!examMode && showSolution && isSelected && !isRightOption && (
                  <XCircle className="w-5 h-5 text-[var(--danger)] shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Boolean Options */}
      {question.type === 'boolean' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { val: true, label: '正确 (√)' },
            { val: false, label: '错误 (×)' },
          ].map(({ val, label }) => {
            const isSelected = userAnswer === val;
            const isRightOption = question.answer === val;

            let cls =
              'border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)] text-[var(--text-primary)]';
            if (examMode) {
              if (isSelected) {
                cls =
                  'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold';
              }
            } else if (showSolution) {
              if (isRightOption) {
                cls =
                  'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)] font-semibold';
              } else if (isSelected && !isRightOption) {
                cls =
                  'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)] font-semibold';
              }
            }

            return (
              <button
                key={String(val)}
                type="button"
                disabled={!examMode && hasAnswered}
                onClick={() => onAnswer(val, val === question.answer)}
                className={`py-4 px-4 rounded-xl border text-center transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${cls}`}
              >
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fill-in-the-blank */}
      {question.type === 'fill' && (
        <div className="space-y-3">
          <form onSubmit={handleFillSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={fillInput}
              onChange={(e) => {
                setFillInput(e.target.value);
                if (examMode) {
                  onAnswer(e.target.value, checkFillCorrect(e.target.value));
                }
              }}
              disabled={!examMode && (hasAnswered || reciteMode)}
              placeholder="请输入填空答案..."
              className="flex-1 px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            {!examMode && !hasAnswered && !reciteMode && (
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-[var(--accent)] text-white font-medium hover:opacity-90 transition-opacity"
                >
                  提交核对
                </button>
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="px-4 py-3 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  <span>看答案</span>
                </button>
              </div>
            )}
          </form>

          {!examMode && revealed && !hasAnswered && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-[var(--text-muted)]">自评结果：</span>
              <button
                type="button"
                onClick={() => onAnswer(String(question.answer), true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success)]/30"
              >
                我答对了
              </button>
              <button
                type="button"
                onClick={() => onAnswer(fillInput || '未作答', false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger)]/30"
              >
                记入错题集
              </button>
            </div>
          )}
        </div>
      )}

      {/* Essay */}
      {question.type === 'essay' && (
        <div className="space-y-3">
          <textarea
            rows={4}
            value={essayDraft}
            onChange={(e) => setEssayDraft(e.target.value)}
            placeholder="可在此草拟答题要点（不计入自动判分）..."
            className="w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] text-sm"
          />
          {!examMode && !hasAnswered && !reciteMode && (
            <div className="flex flex-wrap gap-2">
              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  <span>查看参考答案与得分点</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onAnswer('已掌握', true)}
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success)]/30"
                  >
                    已掌握
                  </button>
                  <button
                    type="button"
                    onClick={() => onAnswer('需巩固', false)}
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger)]/30"
                  >
                    记入错题集
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Personal Note Editor */}
      {!examMode && showNoteEditor && (
        <div className="mt-4 p-3.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] space-y-2">
          <div className="text-xs font-medium text-[var(--text-secondary)]">个人助记笔记</div>
          <textarea
            rows={2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="写下你的记忆口诀或易错提示..."
            className="w-full px-3 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNoteEditor(false)}
              className="px-3 py-1.5 text-xs rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveNote(noteDraft);
                setShowNoteEditor(false);
              }}
              className="px-3 py-1.5 text-xs rounded-lg bg-[var(--accent)] text-white font-medium"
            >
              保存笔记
            </button>
          </div>
        </div>
      )}

      {/* Solution & Explanation */}
      {showSolution && (
        <div className="mt-5 pt-4 border-t border-[var(--border-color)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="text-[var(--text-secondary)]">正确答案：</span>
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--success-soft)] text-[var(--success)]">
                {question.type === 'boolean'
                  ? question.answer
                    ? '正确 (√)'
                    : '错误 (×)'
                  : String(question.answer)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--text-muted)]">
                考点：{question.knowledgePoint}
              </span>
              {onOpenHandbook && (
                <button
                  type="button"
                  onClick={() => onOpenHandbook(question.category)}
                  className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
                >
                  查本模块知识卡 →
                </button>
              )}
            </div>
          </div>
          <div className="text-sm leading-relaxed text-[var(--text-secondary)] bg-[var(--bg-muted)]/70 rounded-xl p-3.5">
            <span className="font-semibold text-[var(--text-primary)]">解析：</span>
            {question.explanation}
          </div>
          {note && !showNoteEditor && (
            <div className="text-xs text-[var(--accent-text)] bg-[var(--accent-soft)] rounded-xl p-3">
              <span className="font-semibold">我的笔记：</span>
              {note}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
