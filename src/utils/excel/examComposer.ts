import { EXCEL_DATASETS } from '../../data/excel/datasets';
import { EXCEL_QUESTIONS } from '../../data/excel/questions';
import type {
  DatasetSource,
  ExcelSkillCategory,
  GeneratedExamPaper,
  ExcelQuestionSpec,
  PersistedActiveExam,
} from '../../types/excel';

export interface ComposeExamOptions {
  mode: 'random' | 'custom' | 'dataset' | 'weakness';
  title?: string;
  categories?: ExcelSkillCategory[];
  sourceFilter?: DatasetSource | 'all';
  datasetIds?: string[];
  questionIds?: string[];
  maxQuestions?: number;
  weakQuestionIds?: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 动态组合一套实操仿真试卷，并仅打包本次考题涉及的数据集工作表
 */
export function composeExamPaper(opts: ComposeExamOptions): GeneratedExamPaper {
  let pool: ExcelQuestionSpec[] = [...EXCEL_QUESTIONS];

  if (opts.questionIds && opts.questionIds.length > 0) {
    const idSet = new Set(opts.questionIds);
    pool = pool.filter((q) => idSet.has(q.id));
  } else {
    if (opts.sourceFilter && opts.sourceFilter !== 'all') {
      pool = pool.filter((q) => q.source === opts.sourceFilter);
    }
    if (opts.categories && opts.categories.length > 0) {
      const catSet = new Set(opts.categories);
      pool = pool.filter((q) => catSet.has(q.category));
    }
    if (opts.datasetIds && opts.datasetIds.length > 0) {
      const dsSet = new Set(opts.datasetIds);
      pool = pool.filter((q) => dsSet.has(q.datasetId));
    }
  }

  let selected: ExcelQuestionSpec[] = [];

  if (opts.mode === 'weakness' && opts.weakQuestionIds && opts.weakQuestionIds.length > 0) {
    const weakSet = new Set(opts.weakQuestionIds);
    const weakPool = pool.filter((q) => weakSet.has(q.id));
    selected = weakPool.length > 0 ? shuffle(weakPool).slice(0, opts.maxQuestions ?? 6) : shuffle(pool).slice(0, 6);
  } else if (opts.mode === 'random') {
    // 随机仿真整卷：优先挑选 2~3 个数据集的题目，保证工作簿干净不过载且覆盖全考点
    const dsIds = shuffle(EXCEL_DATASETS.map((d) => d.id)).slice(0, 3);
    const picked: ExcelQuestionSpec[] = [];
    for (const dsId of dsIds) {
      const dsQs = pool.filter((q) => q.datasetId === dsId);
      picked.push(...dsQs);
    }
    const limit = opts.maxQuestions ?? 7;
    selected = picked.slice(0, limit);
  } else if (opts.mode === 'dataset') {
    selected = pool;
  } else {
    const limit = opts.maxQuestions ?? 8;
    selected = shuffle(pool).slice(0, limit);
  }

  if (selected.length === 0) {
    selected = EXCEL_QUESTIONS.slice(0, 5);
  }

  // 按数据集分组排序，方便考生按工作表顺序作答
  const datasetOrder = new Map(EXCEL_DATASETS.map((d, i) => [d.id, i]));
  selected.sort((a, b) => (datasetOrder.get(a.datasetId) ?? 0) - (datasetOrder.get(b.datasetId) ?? 0));

  const usedDatasetIds = new Set(selected.map((q) => q.datasetId));
  const datasets = EXCEL_DATASETS.filter((d) => usedDatasetIds.has(d.id));
  const totalPoints = selected.reduce((sum, q) => sum + q.points, 0);
  // 统一固定 45 分钟实操考试时长
  const durationMinutes = 45;

  const defaultTitle =
    opts.mode === 'random'
      ? '随机仿真全真模考卷'
      : opts.mode === 'weakness'
        ? '薄弱考点专项复测卷'
        : opts.mode === 'dataset' && datasets.length === 1
          ? `${datasets[0].name} · 专项考卷`
          : '自由组合定制考卷';

  return {
    id: `paper-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: opts.title || defaultTitle,
    mode: opts.mode,
    createdAt: Date.now(),
    durationMinutes,
    totalPoints,
    datasets,
    questions: selected,
  };
}

/**
 * 从持久化元数据完整水合出 GeneratedExamPaper，确保 solutionOps.formulaFn 等函数完整恢复
 */
export function hydrateExamPaper(meta: PersistedActiveExam): GeneratedExamPaper | null {
  const dsMap = new Map(EXCEL_DATASETS.map((d) => [d.id, d]));
  const qMap = new Map(EXCEL_QUESTIONS.map((q) => [q.id, q]));

  const questions = meta.questionIds
    .map((id) => qMap.get(id))
    .filter((q): q is ExcelQuestionSpec => Boolean(q));

  if (questions.length === 0) return null;

  const usedDsIds = new Set(meta.datasetIds);
  const datasets = Array.from(usedDsIds)
    .map((id) => dsMap.get(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return {
    id: meta.id,
    title: meta.title,
    mode: meta.mode,
    createdAt: meta.createdAt,
    durationMinutes: meta.durationMinutes,
    totalPoints: meta.totalPoints,
    datasets,
    questions,
  };
}
