import React from 'react';

const ICON_LABELS: Record<string, string> = {
  save: '保存',
  print: '打印',
  'print-preview': '打印预览',
  'spell-check': '拼写和语法',
  cut: '剪切',
  copy: '复制',
  paste: '粘贴',
  'format-painter': '格式刷',
  undo: '撤消',
  'draw-table': '表格和边框',
  'insert-table': '插入表格',
  'insert-excel': '插入 Excel 工作表',
  'text-direction': '更改文字方向',
  columns: '分栏',
  'doc-map': '文档结构图',
  'show-hide': '显示/隐藏编辑标记',
  zoom: '显示比例',
  help: '帮助',
  bold: '加粗',
  underline: '下划线',
  italic: '倾斜',
  'char-border': '字符边框',
  'char-shading': '字符底纹',
  'char-scale': '字符缩放',
  'align-justify': '两端对齐',
  'align-center': '居中',
  'align-right': '右对齐',
  'align-distribute': '分散对齐',
  'list-number': '编号',
  'list-bullet': '项目符号',
  'indent-dec': '减少缩进量',
  'indent-inc': '增加缩进量',
  'font-color': '字体颜色',
  'new-doc': '新建空白文档',
  'open-doc': '打开',
};

function renderGlyph(iconKey: string): React.ReactNode {
  switch (iconKey) {
    case 'save':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4">
          <rect x="3" y="3" width="14" height="14" rx="1.5" fill="#2563EB" />
          <rect x="5" y="3" width="8" height="5" fill="#FFFFFF" />
          <rect x="6" y="10" width="8" height="6" fill="#E2E8F0" />
        </svg>
      );
    case 'print':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M5 7V3h10v4M4 7h12a1 1 0 011 1v5h-3v4H6v-4H3V8a1 1 0 011-1z" />
        </svg>
      );
    case 'print-preview':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="3" width="10" height="13" rx="1" />
          <circle cx="13" cy="13" r="3.5" fill="var(--bg-card)" stroke="#2563EB" />
          <path d="M15.5 15.5L18 18" stroke="#2563EB" strokeLinecap="round" />
        </svg>
      );
    case 'spell-check':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4">
          <text x="2" y="10" fontSize="8" fontWeight="bold" fill="currentColor">ABC</text>
          <path d="M4 14l3 3 8-6" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cut':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="6" cy="14" r="2.5" />
          <circle cx="14" cy="14" r="2.5" />
          <path d="M7.5 12L14 4M12.5 12L6 4" strokeLinecap="round" />
        </svg>
      );
    case 'copy':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="7" y="6" width="9" height="11" rx="1" fill="var(--bg-card)" />
          <path d="M4 13V4h8" />
        </svg>
      );
    case 'paste':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4" y="4" width="10" height="13" rx="1.5" fill="#D97706" stroke="#B45309" />
          <rect x="7" y="2.5" width="4" height="2.5" rx="0.5" fill="#94A3B8" />
          <rect x="8" y="8" width="8" height="9" rx="1" fill="var(--bg-card)" />
        </svg>
      );
    case 'format-painter':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4" y="3" width="11" height="5" rx="1" fill="#FBBF24" />
          <path d="M9.5 8v3.5l-1 5.5h2l-1-5.5" />
        </svg>
      );
    case 'undo':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="#2563EB" strokeWidth="1.8">
          <path d="M7 6L3 10l4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3 10h9a4 4 0 010 8h-2" strokeLinecap="round" />
        </svg>
      );
    case 'draw-table':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="3" y="5" width="11" height="11" />
          <path d="M3 10h11M8.5 5v11" />
          <path d="M12 12l5-7 1.5 1.5-5 7z" fill="#F59E0B" stroke="#B45309" />
        </svg>
      );
    case 'insert-table':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="3" y="3" width="14" height="4" fill="#2563EB" stroke="#2563EB" />
          <rect x="3" y="7" width="14" height="10" />
          <path d="M8 7v10M12.5 7v10M3 12h14" />
        </svg>
      );
    case 'insert-excel':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4">
          <rect x="3" y="3" width="14" height="14" rx="1.5" fill="#16A34A" />
          <text x="5.5" y="14" fontSize="11" fontWeight="bold" fill="#FFFFFF">X</text>
        </svg>
      );
    case 'text-direction':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <text x="3" y="13" fontSize="9" fontWeight="bold" fill="currentColor" stroke="none">A</text>
          <path d="M14 4v11m0 0l-2.5-2.5M14 15l2.5-2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'doc-map':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="14" height="14" rx="1" />
          <path d="M8 3v14M4.5 7h2M4.5 10h2M4.5 13h2" />
        </svg>
      );
    case 'show-hide':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4">
          <text x="6" y="15" fontSize="14" fontWeight="bold" fill="currentColor">¶</text>
        </svg>
      );
    case 'zoom':
      return <span className="text-[11px] font-semibold px-0.5">100%</span>;
    case 'help':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4">
          <circle cx="10" cy="10" r="8" fill="#2563EB" />
          <text x="7.2" y="14.5" fontSize="12" fontWeight="bold" fill="#FFFFFF">?</text>
        </svg>
      );
    case 'bold':
      return <span className="font-black text-sm leading-none px-0.5">B</span>;
    case 'italic':
      return <span className="italic font-serif font-bold text-sm leading-none px-1">I</span>;
    case 'underline':
      return <span className="underline font-bold text-sm leading-none px-0.5">U</span>;
    case 'char-border':
      return (
        <span className="border border-current px-1 text-xs font-bold leading-tight">A</span>
      );
    case 'char-shading':
      return (
        <span className="bg-zinc-400/40 px-1 text-xs font-bold leading-tight rounded-xs">A</span>
      );
    case 'char-scale':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4">
          <text x="6" y="11" fontSize="9" fontWeight="bold" fill="currentColor">A</text>
          <path d="M3 15h14M5 13l-2 2 2 2M15 13l2 2-2 2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'align-justify':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 5h14M3 9h14M3 13h14M3 17h14" />
        </svg>
      );
    case 'align-center':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 5h14M6 9h8M4 13h12M7 17h6" />
        </svg>
      );
    case 'align-right':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 5h14M7 9h10M4 13h13M9 17h8" />
        </svg>
      );
    case 'align-distribute':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 5h14M3 9h14M3 13h14M3 17h14" strokeDasharray="14 0" />
          <path d="M3 17h14" stroke="#2563EB" />
        </svg>
      );
    case 'list-number':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor">
          <text x="2" y="7" fontSize="6">1</text>
          <text x="2" y="13" fontSize="6">2</text>
          <text x="2" y="18" fontSize="6">3</text>
          <path d="M7 5h10M7 11h10M7 16h10" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'list-bullet':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor">
          <circle cx="4" cy="5.5" r="1.4" />
          <circle cx="4" cy="10.5" r="1.4" />
          <circle cx="4" cy="15.5" r="1.4" />
          <path d="M8 5.5h9M8 10.5h9M8 15.5h9" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'indent-dec':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M9 5h8M9 10h8M9 15h8M6 7l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'indent-inc':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M9 5h8M9 10h8M9 15h8M3 7l3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'font-color':
      return (
        <span className="inline-flex flex-col items-center leading-none px-0.5">
          <span className="text-xs font-bold">A</span>
          <span className="w-3.5 h-1 bg-red-600 rounded-xs mt-0.5" />
        </span>
      );
    case 'new-doc':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M5 3h7l4 4v10H5V3z" fill="var(--bg-card)" />
          <path d="M12 3v4h4" />
        </svg>
      );
    case 'open-doc':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="#D97706" strokeWidth="1.5">
          <path d="M3 5h5l2 2h7v9H3V5z" fill="#FDE68A" />
        </svg>
      );
    default:
      return <span className="text-xs font-mono">{iconKey}</span>;
  }
}

export const WordIcon: React.FC<{ iconKey: string }> = ({ iconKey }) => {
  const label = ICON_LABELS[iconKey] || iconKey;
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center align-middle mx-1 px-1.5 py-0.5 rounded border border-[var(--border-color)] bg-[var(--bg-muted)] text-[var(--text-primary)] shadow-2xs select-none"
    >
      {renderGlyph(iconKey)}
    </span>
  );
};
