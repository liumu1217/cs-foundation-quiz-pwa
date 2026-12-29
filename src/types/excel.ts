export type ExcelSkillCategory = 'format' | 'formula' | 'data' | 'chart';

export type DatasetSource = 'classic' | 'original';

export type TrapType =
  | 'HARDCODED_VALUE'
  | 'MISSING_ABS_REF'
  | 'SUBTOTAL_UNSORTED'
  | 'NAME_TYPO_OR_PUNCT'
  | 'CHART_MISMATCH';

export type CellScalar = string | number | boolean | null;

export interface SheetColumnDef {
  header: string;
  width?: number;
  numFmt?: string;
}

export interface SheetSpec {
  name: string;
  titleRow?: string; // 可选第1行大标题
  headers: string[];
  rows: CellScalar[][];
  colWidths?: number[];
  /** 需要预先设置的列格式，如身份证号文本 '@' 或日期 'yyyy-mm-dd' */
  colNumFmts?: Record<number, string>;
  /** 合并单元格区域，如 ['A1:H1'] */
  initialMerges?: string[];
  /** 冻结首行/标题行 */
  freezeRows?: number;
}

export interface ExcelDatasetSpec {
  id: string;
  name: string;
  source: DatasetSource;
  subtitle: string;
  description: string;
  tags: string[];
  sheets: SheetSpec[];
}

export type GradingRule =
  | {
      type: 'formula_range';
      sheet: string;
      /** 单元格范围，如 'E3:E10' 或单个 'B11' */
      range: string;
      /** 必须包含的任意一个函数名（支持 WPS/Excel 别名列表，如 ['RANK', 'RANK.EQ']） */
      acceptedFunctions: string[];
      /** 是否要求公式中必须包含绝对引用 $（如占总比/查表区域） */
      requireAbsRef?: boolean;
      /** 期望计算结果（逐格对应），允许数值误差 0.05 */
      expectedValues?: CellScalar[];
      /** 是否允许纯静态数值（默认 false，填死数将触发 HARDCODED_VALUE 冤枉分） */
      allowHardcoded?: boolean;
      desc: string;
    }
  | {
      type: 'cell_value';
      sheet: string;
      cell: string;
      expected: CellScalar | CellScalar[];
      desc: string;
    }
  | {
      type: 'merge_cells';
      sheet: string;
      range: string;
      desc: string;
    }
  | {
      type: 'style_check';
      sheet: string;
      range: string;
      checkBold?: boolean;
      checkItalic?: boolean;
      checkAlignCenter?: boolean;
      checkBorder?: boolean;
      checkFill?: boolean;
      desc: string;
    }
  | {
      type: 'num_fmt';
      sheet: string;
      range: string;
      /** 期望格式关键字：'percent' | 'currency' | 'decimal2' | 'decimal1' | 'date' */
      fmtKind: 'percent' | 'currency' | 'decimal2' | 'decimal1' | 'date';
      desc: string;
    }
  | {
      type: 'conditional_format';
      sheet: string;
      range?: string;
      desc: string;
    }
  | {
      type: 'data_validation';
      sheet: string;
      range?: string;
      expectedKeywords?: string[];
      desc: string;
    }
  | {
      type: 'comment';
      sheet: string;
      cell?: string;
      expectedText?: string;
      desc: string;
    }
  | {
      type: 'header_footer';
      sheet: string;
      checkHeader?: boolean;
      checkFooter?: boolean;
      desc: string;
    }
  | {
      type: 'sheet_exists';
      /** 期望工作表名（判分时同时检测多空格、中英文标点） */
      sheetName: string;
      minRows?: number;
      desc: string;
    }
  | {
      type: 'sort_order';
      sheet: string;
      /** 按哪一列（1-based）检查升序/降序 */
      colIndex: number;
      startRow: number;
      endRow: number;
      order: 'asc' | 'desc';
      desc: string;
    }
  | {
      type: 'auto_filter';
      sheet: string;
      desc: string;
    }
  | {
      type: 'subtotal';
      sheet: string;
      /** 分组列（1-based），用于检测是否先排序再汇总 */
      groupCol: number;
      desc: string;
    }
  | {
      type: 'pivot_table';
      sheetNameHint?: string;
      desc: string;
    }
  | {
      type: 'chart_check';
      sheetNameHint?: string;
      /** 期望图表类型关键词，如 'bar' | 'col' | 'pie' | 'line' */
      chartKind?: 'bar' | 'pie' | 'line';
      titleKeywords?: string[];
      desc: string;
    };

export type SolutionOp =
  | {
      op: 'set_formula_col';
      sheet: string;
      col: number; // 1-based
      startRow: number;
      endRow: number;
      /** 根据行号 r 生成公式（不含=）和对应缓存结果 */
      formulaFn: (row: number) => { formula: string; result: CellScalar };
    }
  | {
      op: 'set_cell';
      sheet: string;
      cell: string;
      value?: CellScalar;
      formula?: string;
      result?: CellScalar;
    }
  | {
      op: 'merge_and_title';
      sheet: string;
      range: string;
      text?: string;
      bold?: boolean;
      fontSize?: number;
      fillHex?: string;
      fontHex?: string;
    }
  | {
      op: 'style_range';
      sheet: string;
      range: string;
      bold?: boolean;
      italic?: boolean;
      alignCenter?: boolean;
      border?: boolean;
      fillHex?: string;
      numFmt?: string;
    }
  | {
      op: 'add_comment';
      sheet: string;
      cell: string;
      text: string;
    }
  | {
      op: 'add_validation_list';
      sheet: string;
      range: string;
      formulae: string[];
    }
  | {
      op: 'add_header_footer';
      sheet: string;
      oddHeader?: string;
      oddFooter?: string;
    }
  | {
      op: 'add_cond_format';
      sheet: string;
      ref: string;
      ruleDesc: string;
    }
  | {
      op: 'clone_sheet_sorted';
      sourceSheet: string;
      newSheetName: string;
      sortCol: number;
      order: 'asc' | 'desc';
      headerRows?: number;
    }
  | {
      op: 'add_auto_filter';
      sheet: string;
      range: string;
    }
  | {
      op: 'clone_sheet_filtered';
      sourceSheet: string;
      newSheetName: string;
      predicate: (row: CellScalar[]) => boolean;
    }
  | {
      op: 'clone_sheet_subtotal';
      sourceSheet: string;
      newSheetName: string;
      groupCol: number; // 1-based
      valueCol: number; // 1-based
      agg: 'AVERAGE' | 'MAX' | 'SUM';
      headerRows?: number;
      excludeLastRow?: boolean;
    }
  | {
      op: 'create_summary_sheet';
      newSheetName: string;
      headers: string[];
      rows: CellScalar[][];
      note?: string;
    };

export interface SolutionStepItem {
  target: string;
  formula?: string;
  menuPath?: string;
  explain: string;
  tip?: string;
}

export interface ExcelQuestionSpec {
  id: string;
  datasetId: string;
  sheetName: string;
  title: string;
  category: ExcelSkillCategory;
  source: DatasetSource;
  difficulty: '基础' | '进阶' | '综合';
  points: number;
  /** 完全仿真机考的题干指令（不含答案与操作步骤） */
  prompt: string;
  /** 判分规则列表 */
  rules: GradingRule[];
  /** 用于生成“标准参考成品 .xlsx”的操作指令 */
  solutionOps: SolutionOp[];
  /** 考后展示的标准做法摘要（公式写法/要点） */
  solutionSummary: string;
  /** 结构化分步操作与公式卡片 */
  solutionSteps?: SolutionStepItem[];
  /** 关联的操作说明卡片 ID */
  relatedGuideIds: string[];
  /** 关联的公式卡片 ID */
  relatedFormulaIds: string[];
}

export interface GeneratedExamPaper {
  id: string;
  title: string;
  mode: 'random' | 'custom' | 'dataset' | 'weakness';
  createdAt: number;
  durationMinutes: number;
  totalPoints: number;
  datasets: ExcelDatasetSpec[];
  questions: ExcelQuestionSpec[];
}

export interface RuleCheckDetail {
  ruleDesc: string;
  passed: boolean;
  partial?: boolean;
  expected: string;
  actual: string;
  isManualHint?: boolean;
}

export interface TrapAlert {
  type: TrapType;
  title: string;
  detail: string;
  questionId: string;
  questionTitle: string;
}

export interface ItemGradeResult {
  questionId: string;
  questionTitle: string;
  category: ExcelSkillCategory;
  sheetName: string;
  earnedPoints: number;
  maxPoints: number;
  status: 'full' | 'partial' | 'zero';
  details: RuleCheckDetail[];
  solutionSummary: string;
  solutionSteps?: SolutionStepItem[];
  relatedGuideIds: string[];
  relatedFormulaIds: string[];
}

export interface GradingReport {
  id: string;
  paperId: string;
  paperTitle: string;
  submittedAt: number;
  fileName: string;
  earnedPoints: number;
  totalPoints: number;
  percentage: number;
  elapsedSeconds: number;
  traps: TrapAlert[];
  items: ItemGradeResult[];
  aiFeedback?: string;
}

export interface OperationGuideCard {
  id: string;
  title: string;
  category: ExcelSkillCategory;
  menuPath: string;
  summary: string;
  steps: string[];
  pitfalls: string[];
}

export interface FormulaGuideCard {
  id: string;
  name: string;
  category: '统计' | '逻辑' | '查找引用' | '文本日期' | '数学排名';
  syntax: string;
  scenarios: string[];
  params: { name: string; desc: string }[];
  example: {
    formula: string;
    explain: string;
  };
  pitfalls: string[];
}

export type AiProviderId = 'gemini' | 'openai' | 'deepseek' | 'custom';

export interface AiTeacherConfig {
  provider: AiProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface ExcelExamHistoryItem {
  id: string;
  paperTitle: string;
  submittedAt: number;
  earnedPoints: number;
  totalPoints: number;
  percentage: number;
  weakQuestionIds: string[];
  weakCategories: ExcelSkillCategory[];
}

export interface PersistedActiveExam {
  id: string;
  title: string;
  mode: 'random' | 'custom' | 'dataset' | 'weakness';
  createdAt: number;
  durationMinutes: number;
  totalPoints: number;
  datasetIds: string[];
  questionIds: string[];
  startedAt: number;
  endAt: number;
}

export interface ExcelStoreState {
  examHistory: ExcelExamHistoryItem[];
  weakQuestionIds: string[];
  lastReport: GradingReport | null;
  activeExam: PersistedActiveExam | null;
  aiConfig: AiTeacherConfig;
}
