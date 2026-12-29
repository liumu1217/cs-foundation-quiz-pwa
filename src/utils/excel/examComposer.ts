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

const QUESTION_DEPENDENCIES: Record<string, string[]> = {
  'q-e2-vlookup': ['q-e2-tenure-base'],
  'q-e2-tax': ['q-e2-tenure-base', 'q-e2-vlookup'],
  'q-ec-sumif': ['q-ec-sales-share'],
  'q-ec-cond-chart': ['q-ec-sumif'],
  'q-sch-countifs-sort': ['q-sch-weighted-if'],
  'q-lib-sumifs-chart': ['q-lib-left-if'],
};

function expandQuestionDependencies(selected: ExcelQuestionSpec[]): ExcelQuestionSpec[] {
  const qMap = new Map(EXCEL_QUESTIONS.map((q) => [q.id, q]));
  const resultMap = new Map<string, ExcelQuestionSpec>(selected.map((q) => [q.id, q]));
  const queue = [...selected];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const deps = QUESTION_DEPENDENCIES[cur.id] || [];
    for (const depId of deps) {
      if (!resultMap.has(depId)) {
        const depQ = qMap.get(depId);
        if (depQ) {
          resultMap.set(depId, depQ);
          queue.push(depQ);
        }
      }
    }
  }

  return Array.from(resultMap.values());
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

  if (opts.questionIds && opts.questionIds.length > 0) {
    selected = pool;
  } else if (opts.mode === 'weakness' && opts.weakQuestionIds && opts.weakQuestionIds.length > 0) {
    const weakSet = new Set(opts.weakQuestionIds);
    const weakPool = pool.filter((q) => weakSet.has(q.id));
    selected = weakPool.length > 0 ? shuffle(weakPool).slice(0, opts.maxQuestions ?? 6) : shuffle(pool).slice(0, 6);
  } else if (opts.mode === 'random') {
    // 随机仿真整卷：融合经典+原创数据集，均衡覆盖 格式排版 / 函数公式 / 数据处理 / 图表制作 四大考点
    const limit = opts.maxQuestions ?? 7;
    const dsMap = new Map(EXCEL_DATASETS.map((d) => [d.id, d]));
    const candidateDsIds = Array.from(new Set(pool.map((q) => q.datasetId)));
    const classicDsIds = shuffle(candidateDsIds.filter((id) => dsMap.get(id)?.source === 'classic'));
    const origDsIds = shuffle(candidateDsIds.filter((id) => dsMap.get(id)?.source === 'original'));

    const chosenDsIds: string[] = [];
    if (classicDsIds.length > 0 && origDsIds.length > 0) {
      chosenDsIds.push(classicDsIds[0], origDsIds[0]);
      const remaining = shuffle([...classicDsIds.slice(1), ...origDsIds.slice(1)]);
      if (remaining.length > 0) chosenDsIds.push(remaining[0]);
    } else {
      chosenDsIds.push(...shuffle(candidateDsIds).slice(0, 3));
    }

    const dsSet = new Set(chosenDsIds);
    const localPool = pool.filter((q) => dsSet.has(q.datasetId));
    const pickedMap = new Map<string, ExcelQuestionSpec>();

    const takeFromCat = (cat: ExcelSkillCategory, count: number) => {
      const fromLocal = shuffle(localPool.filter((q) => q.category === cat && !pickedMap.has(q.id)));
      for (const q of fromLocal) {
        if (pickedMap.size >= limit || count <= 0) break;
        pickedMap.set(q.id, q);
        count--;
      }
      if (count > 0) {
        const fromGlobal = shuffle(pool.filter((q) => q.category === cat && !pickedMap.has(q.id)));
        for (const q of fromGlobal) {
          if (pickedMap.size >= limit || count <= 0) break;
          pickedMap.set(q.id, q);
          count--;
        }
      }
    };

    takeFromCat('format', 2);
    takeFromCat('data', 1);
    takeFromCat('chart', 1);
    takeFromCat('formula', Math.max(1, limit - pickedMap.size));

    if (pickedMap.size < limit) {
      const rest = shuffle([...localPool, ...pool].filter((q) => !pickedMap.has(q.id)));
      for (const q of rest) {
        if (pickedMap.size >= limit) break;
        pickedMap.set(q.id, q);
      }
    }

    selected = Array.from(pickedMap.values());
  } else if (opts.mode === 'dataset') {
    selected = pool;
  } else {
    const limit = opts.maxQuestions ?? 8;
    selected = shuffle(pool).slice(0, limit);
  }

  if (selected.length === 0) {
    selected = EXCEL_QUESTIONS.slice(0, 5);
  }

  // 自动补齐前置依赖题，避免下游题目因缺前置列而无法求解或判分
  selected = expandQuestionDependencies(selected);

  // 按数据集分组排序，同数据集内保持题库原始顺序，确保前置题在前
  const datasetOrder = new Map(EXCEL_DATASETS.map((d, i) => [d.id, i]));
  const questionOrder = new Map(EXCEL_QUESTIONS.map((q, i) => [q.id, i]));
  selected.sort((a, b) => {
    const dDiff = (datasetOrder.get(a.datasetId) ?? 0) - (datasetOrder.get(b.datasetId) ?? 0);
    if (dDiff !== 0) return dDiff;
    return (questionOrder.get(a.id) ?? 0) - (questionOrder.get(b.id) ?? 0);
  });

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
  const qMap = new Map(EXCEL_QUESTIONS.map((q) => [q.id, q]));

  let questions = meta.questionIds
    .map((id) => qMap.get(id))
    .filter((q): q is ExcelQuestionSpec => Boolean(q));

  if (questions.length === 0) return null;

  questions = expandQuestionDependencies(questions);

  const datasetOrder = new Map(EXCEL_DATASETS.map((d, i) => [d.id, i]));
  const questionOrder = new Map(EXCEL_QUESTIONS.map((q, i) => [q.id, i]));
  questions.sort((a, b) => {
    const dDiff = (datasetOrder.get(a.datasetId) ?? 0) - (datasetOrder.get(b.datasetId) ?? 0);
    if (dDiff !== 0) return dDiff;
    return (questionOrder.get(a.id) ?? 0) - (questionOrder.get(b.id) ?? 0);
  });

  const usedDsIds = new Set(questions.map((q) => q.datasetId));
  const datasets = EXCEL_DATASETS.filter((d) => usedDsIds.has(d.id));
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

  return {
    id: meta.id,
    title: meta.title,
    mode: meta.mode,
    createdAt: meta.createdAt,
    durationMinutes: meta.durationMinutes,
    totalPoints,
    datasets,
    questions,
  };
}
