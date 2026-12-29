import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import type {
  CellScalar,
  GeneratedExamPaper,
  GradingReport,
  GradingRule,
  ItemGradeResult,
  RuleCheckDetail,
  TrapAlert,
} from '../../types/excel';
import { parseCellRef, parseRangeRef } from './workbookGenerator';

interface ZipWorkbookMeta {
  sheetOrderNames: string[];
  sheetXmlMap: Map<string, string>; // sheetName -> sheetN.xml content
  sheetHasChart: Map<string, boolean>;
  sheetHasPivot: Map<string, boolean>;
  sheetHasComments: Map<string, boolean>;
  allChartsXml: { xml: string; sheetName?: string }[];
  pivotCount: number;
}

function normalizeNameLoose(name: string): string {
  return name
    .replace(/\s+/g, '')
    .replace(/[，、。．]/g, '.')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .toLowerCase();
}

function normalizeFormula(raw: string): string {
  return raw
    .trim()
    .replace(/^=/, '')
    .replace(/_xlfn\./gi, '')
    .replace(/RANK\.EQ\b/gi, 'RANK')
    .replace(/RANK\.AVG\b/gi, 'RANK')
    .replace(/['‘’]/g, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

function normalizeFormulaResult(res: unknown): CellScalar {
  if (res === null || res === undefined) return null;
  if (res instanceof Date) return res.toISOString().slice(0, 10);
  if (typeof res === 'object' && 'error' in res) return String((res as { error?: unknown }).error);
  return (res as CellScalar) ?? null;
}

function extractCellFormulaAndValue(cell: ExcelJS.Cell): {
  formula: string | null;
  value: CellScalar;
} {
  const v = cell.value;
  if (v === null || v === undefined) {
    return { formula: null, value: null };
  }
  if (typeof v === 'object') {
    if ('formula' in v || 'sharedFormula' in v) {
      const res = 'result' in v ? normalizeFormulaResult((v as { result?: unknown }).result) : null;
      let formulaText = typeof cell.formula === 'string' && cell.formula.trim() ? cell.formula.trim() : '';
      if (!formulaText && 'formula' in v && typeof v.formula === 'string') {
        formulaText = v.formula.trim();
      }
      if (!formulaText && 'sharedFormula' in v && typeof v.sharedFormula === 'string') {
        const masterCell = cell.worksheet?.getCell(v.sharedFormula);
        if (masterCell) {
          if (typeof masterCell.formula === 'string' && masterCell.formula.trim()) {
            formulaText = masterCell.formula.trim();
          } else if (
            masterCell.value &&
            typeof masterCell.value === 'object' &&
            'formula' in masterCell.value &&
            typeof masterCell.value.formula === 'string'
          ) {
            formulaText = masterCell.value.formula.trim();
          }
        }
      }
      return { formula: formulaText || null, value: res };
    }
    if ('richText' in v && Array.isArray(v.richText)) {
      return {
        formula: null,
        value: v.richText.map((r) => r.text).join(''),
      };
    }
    if (v instanceof Date) {
      return { formula: null, value: v.toISOString().slice(0, 10) };
    }
  }
  return { formula: null, value: v as CellScalar };
}

function valuesMatch(actual: CellScalar, expected: CellScalar): boolean {
  if (expected === null || expected === undefined) return true;
  if (actual === null || actual === undefined) return false;
  if (typeof expected === 'number') {
    const num = typeof actual === 'number' ? actual : Number(String(actual).replace(/[,¥%]/g, ''));
    if (Number.isNaN(num)) return false;
    return Math.abs(num - expected) <= Math.max(0.05, Math.abs(expected) * 0.005);
  }
  const aStr = String(actual).trim();
  const eStr = String(expected).trim();
  if (aStr === eStr) return true;
  // 日期兼容 1981/09/10 或 1981-9-10
  if (/^\d{4}-\d{2}-\d{2}$/.test(eStr)) {
    const normA = aStr.replace(/\//g, '-').replace(/-(\d)(?=-|$)/g, '-0$1');
    if (normA === eStr) return true;
  }
  return aStr.toLowerCase() === eStr.toLowerCase();
}

function resolveZipTarget(target: string, baseDir = 'xl/'): string {
  const cleaned = target.replace(/\\/g, '/').trim();
  if (!cleaned) return '';
  const combined = cleaned.startsWith('/') ? cleaned.slice(1) : `${baseDir}${cleaned}`;
  const parts: string[] = [];
  for (const seg of combined.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      parts.pop();
    } else {
      parts.push(seg);
    }
  }
  return parts.join('/');
}

async function parseZipMeta(buffer: ArrayBuffer): Promise<ZipWorkbookMeta> {
  const zip = await JSZip.loadAsync(buffer);
  const sheetOrderNames: string[] = [];
  const sheetXmlMap = new Map<string, string>();
  const sheetHasChart = new Map<string, boolean>();
  const sheetHasPivot = new Map<string, boolean>();
  const sheetHasComments = new Map<string, boolean>();
  const allChartsXml: { xml: string; sheetName?: string }[] = [];
  const seenChartPaths = new Set<string>();

  const wbXml = (await zip.file('xl/workbook.xml')?.async('string')) || '';
  const wbRelsXml = (await zip.file('xl/_rels/workbook.xml.rels')?.async('string')) || '';

  // 解析 rId -> target（不依赖属性顺序）
  const ridToTarget = new Map<string, string>();
  const relTagRegex = /<Relationship\b[^>]*>/g;
  let m: RegExpExecArray | null;
  while ((m = relTagRegex.exec(wbRelsXml)) !== null) {
    const tag = m[0];
    const idM = /\bId="([^"]+)"/.exec(tag);
    const targetM = /\bTarget="([^"]+)"/.exec(tag);
    if (idM && targetM) {
      ridToTarget.set(idM[1], resolveZipTarget(targetM[1], 'xl/'));
    }
  }

  const sheetTagRegex = /<sheet\b[^>]*>/g;
  const sheetTargets: { name: string; path: string }[] = [];
  while ((m = sheetTagRegex.exec(wbXml)) !== null) {
    const tag = m[0];
    const nameM = /\bname="([^"]+)"/.exec(tag);
    const ridM = /\br:id="([^"]+)"/.exec(tag);
    if (nameM && ridM) {
      const name = nameM[1];
      const fullPath = ridToTarget.get(ridM[1]) || '';
      sheetOrderNames.push(name);
      sheetTargets.push({ name, path: fullPath });
    }
  }

  for (const st of sheetTargets) {
    const xml = (await zip.file(st.path)?.async('string')) || '';
    sheetXmlMap.set(st.name, xml);

    const lastSlash = st.path.lastIndexOf('/');
    const sheetDir = lastSlash >= 0 ? st.path.slice(0, lastSlash + 1) : 'xl/worksheets/';
    const sheetFile = lastSlash >= 0 ? st.path.slice(lastSlash + 1) : st.path;
    const relPath = `${sheetDir}_rels/${sheetFile}.rels`;
    const relXml = (await zip.file(relPath)?.async('string')) || '';
    if (/pivotTable/i.test(relXml)) {
      sheetHasPivot.set(st.name, true);
    }
    if (/comments/i.test(relXml)) {
      sheetHasComments.set(st.name, true);
    }
    if (/drawing/i.test(relXml)) {
      const drawMatch = /Target="([^"]*drawing[^"]*\.xml)"/i.exec(relXml);
      if (drawMatch) {
        const drawPath = resolveZipTarget(drawMatch[1], sheetDir);
        const dSlash = drawPath.lastIndexOf('/');
        const drawDir = dSlash >= 0 ? drawPath.slice(0, dSlash + 1) : 'xl/drawings/';
        const drawFile = dSlash >= 0 ? drawPath.slice(dSlash + 1) : drawPath;
        const drawRelsPath = `${drawDir}_rels/${drawFile}.rels`;
        const drawRels = (await zip.file(drawRelsPath)?.async('string')) || '';
        const chartMatches = [...drawRels.matchAll(/Target="([^"]*chart[^"]*\.xml)"/gi)];
        if (chartMatches.length > 0) {
          sheetHasChart.set(st.name, true);
          for (const cm of chartMatches) {
            const cPath = resolveZipTarget(cm[1], drawDir);
            const cXml = (await zip.file(cPath)?.async('string')) || '';
            if (cXml) {
              seenChartPaths.add(cPath);
              allChartsXml.push({ xml: cXml, sheetName: st.name });
            }
          }
        }
      }
    }
  }

  // Fallback: 扫描全部未被关联的 chart*.xml（如独立图表工作表）
  for (const fname of Object.keys(zip.files)) {
    if (/^xl\/charts\/chart\d+\.xml$/i.test(fname) && !seenChartPaths.has(fname)) {
      const cXml = (await zip.file(fname)?.async('string')) || '';
      if (cXml) {
        seenChartPaths.add(fname);
        allChartsXml.push({ xml: cXml });
      }
    }
  }

  const pivotCount = Object.keys(zip.files).filter((f) => /^xl\/pivotTables\/pivotTable\d+\.xml$/i.test(f)).length;

  return {
    sheetOrderNames,
    sheetXmlMap,
    sheetHasChart,
    sheetHasPivot,
    sheetHasComments,
    allChartsXml,
    pivotCount,
  };
}

function findWorksheet(
  wb: ExcelJS.Workbook,
  targetName: string,
  traps: TrapAlert[],
  qId: string,
  qTitle: string
): ExcelJS.Worksheet | undefined {
  const exact = wb.getWorksheet(targetName);
  if (exact) return exact;

  const targetLoose = normalizeNameLoose(targetName);
  for (const ws of wb.worksheets) {
    if (normalizeNameLoose(ws.name) === targetLoose) {
      traps.push({
        type: 'NAME_TYPO_OR_PUNCT',
        title: '工作表名称含多余空格或中英文标点差异',
        detail: `题目要求工作表名为“${targetName}”，实际检测到“${ws.name}”。真实机考中表名不完全一致极易直接判 0 分！`,
        questionId: qId,
        questionTitle: qTitle,
      });
      return ws;
    }
  }
  return undefined;
}

export async function gradeSubmittedWorkbook(
  paper: GeneratedExamPaper,
  fileBuffer: ArrayBuffer,
  fileName: string,
  elapsedSeconds: number
): Promise<GradingReport> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(fileBuffer);
  const zipMeta = await parseZipMeta(fileBuffer);

  const traps: TrapAlert[] = [];
  const items: ItemGradeResult[] = [];
  let totalEarned = 0;

  for (const q of paper.questions) {
    const details: RuleCheckDetail[] = [];
    let passedRules = 0;

    for (const rule of q.rules) {
      const detail = evaluateRule(wb, zipMeta, rule, traps, q.id, q.title);
      details.push(detail);
      if (detail.passed) {
        passedRules += 1;
      } else if (detail.partial) {
        passedRules += 0.5;
      }
    }

    const ratio = q.rules.length > 0 ? passedRules / q.rules.length : 1;
    const earnedPoints = Math.round(q.points * ratio * 10) / 10;
    totalEarned += earnedPoints;

    const status: ItemGradeResult['status'] =
      earnedPoints >= q.points ? 'full' : earnedPoints > 0 ? 'partial' : 'zero';

    items.push({
      questionId: q.id,
      questionTitle: q.title,
      category: q.category,
      sheetName: q.sheetName,
      earnedPoints,
      maxPoints: q.points,
      status,
      details,
      solutionSummary: q.solutionSummary,
      solutionSteps: q.solutionSteps,
      relatedGuideIds: q.relatedGuideIds,
      relatedFormulaIds: q.relatedFormulaIds,
    });
  }

  // 去重同一小题同类型 trap
  const uniqueTraps: TrapAlert[] = [];
  const seenTrapKeys = new Set<string>();
  for (const t of traps) {
    const k = `${t.type}::${t.questionId}`;
    if (!seenTrapKeys.has(k)) {
      seenTrapKeys.add(k);
      uniqueTraps.push(t);
    }
  }

  const earnedPoints = Math.round(totalEarned * 10) / 10;
  const percentage = paper.totalPoints > 0 ? Math.round((earnedPoints / paper.totalPoints) * 100) : 0;

  return {
    id: `report-${Date.now()}`,
    paperId: paper.id,
    paperTitle: paper.title,
    submittedAt: Date.now(),
    fileName,
    earnedPoints,
    totalPoints: paper.totalPoints,
    percentage,
    elapsedSeconds,
    traps: uniqueTraps,
    items,
  };
}

function evaluateRule(
  wb: ExcelJS.Workbook,
  zipMeta: ZipWorkbookMeta,
  rule: GradingRule,
  traps: TrapAlert[],
  qId: string,
  qTitle: string
): RuleCheckDetail {
  if (rule.type === 'sheet_exists') {
    const ws = findWorksheet(wb, rule.sheetName, traps, qId, qTitle);
    if (!ws) {
      return {
        ruleDesc: rule.desc,
        passed: false,
        expected: `存在名为“${rule.sheetName}”的工作表`,
        actual: `未找到工作表（当前工作表：${wb.worksheets.map((w) => w.name).join('、')}）`,
      };
    }
    if (rule.minRows && ws.actualRowCount < rule.minRows) {
      return {
        ruleDesc: rule.desc,
        passed: false,
        expected: `工作表“${rule.sheetName}”至少包含 ${rule.minRows} 行数据`,
        actual: `仅检测到 ${ws.actualRowCount} 行`,
      };
    }
    return {
      ruleDesc: rule.desc,
      passed: true,
      expected: `存在工作表“${rule.sheetName}”`,
      actual: `已检测到“${ws.name}”（${ws.actualRowCount} 行）`,
    };
  }

  if (rule.type === 'pivot_table') {
    const hasPivot = zipMeta.pivotCount > 0 || Array.from(zipMeta.sheetHasPivot.values()).some(Boolean);
    if (!hasPivot) {
      return {
        ruleDesc: rule.desc,
        passed: false,
        expected: '工作簿中包含 Excel/WPS 数据透视表',
        actual: '未检测到 pivotTable XML 结构（请确认是使用【插入 → 数据透视表】生成，而非普通手工表格）',
      };
    }
    return {
      ruleDesc: rule.desc,
      passed: true,
      expected: '包含有效数据透视表',
      actual: `检测到 ${zipMeta.pivotCount || 1} 个数据透视表`,
    };
  }

  if (rule.type === 'chart_check') {
    if (zipMeta.allChartsXml.length === 0) {
      traps.push({
        type: 'CHART_MISMATCH',
        title: '未检测到图表对象或放置位置错误',
        detail: `题目要求在“${rule.sheetNameHint || '指定表'}”插入图表，但未在工作簿中检测到图表 XML。`,
        questionId: qId,
        questionTitle: qTitle,
      });
      return {
        ruleDesc: rule.desc,
        passed: false,
        expected: `插入${rule.chartKind === 'pie' ? '饼图' : '柱形图'}`,
        actual: '未在提交文件中检测到任何图表对象',
      };
    }

    const matchingChart = zipMeta.allChartsXml.find((c) => {
      if (rule.sheetNameHint && c.sheetName && normalizeNameLoose(c.sheetName) !== normalizeNameLoose(rule.sheetNameHint)) {
        return false;
      }
      if (rule.chartKind === 'bar' && !/<c:barChart/i.test(c.xml)) return false;
      if (rule.chartKind === 'pie' && !/<c:pieChart|<c:pie3DChart/i.test(c.xml)) return false;
      if (rule.chartKind === 'line' && !/<c:lineChart/i.test(c.xml)) return false;
      return true;
    });

    if (!matchingChart) {
      traps.push({
        type: 'CHART_MISMATCH',
        title: '图表类型或所在工作表不符',
        detail: `检测到图表，但图表类型不是“${rule.chartKind === 'pie' ? '饼图' : '柱形图'}”或未放置在“${rule.sheetNameHint}”工作表内。`,
        questionId: qId,
        questionTitle: qTitle,
      });
      return {
        ruleDesc: rule.desc,
        passed: false,
        partial: true,
        expected: `在“${rule.sheetNameHint || '当前表'}”插入${rule.chartKind === 'pie' ? '饼图' : '柱形图'}`,
        actual: '图表类型或放置工作表与题目要求不符',
      };
    }

    if (rule.titleKeywords && rule.titleKeywords.length > 0) {
      const titleText = [...matchingChart.xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)]
        .map((m) => m[1])
        .join('');
      const searchTarget = titleText || matchingChart.xml;
      const missingKw = rule.titleKeywords.filter((kw) => !searchTarget.includes(kw));
      if (missingKw.length > 0) {
        return {
          ruleDesc: rule.desc,
          passed: false,
          partial: true,
          expected: `图表标题包含关键词：${rule.titleKeywords.join('、')}`,
          actual: `图表类型正确，但标题未检测到关键词“${missingKw.join('、')}”`,
        };
      }
    }

    return {
      ruleDesc: rule.desc,
      passed: true,
      expected: rule.desc,
      actual: '图表类型、位置与标题检测通过',
    };
  }

  // 其余规则均需要定位工作表
  const ws = findWorksheet(wb, rule.sheet, traps, qId, qTitle);
  if (!ws) {
    return {
      ruleDesc: rule.desc,
      passed: false,
      expected: `工作表“${rule.sheet}”存在`,
      actual: `未找到工作表“${rule.sheet}”`,
    };
  }

  if (rule.type === 'formula_range') {
    const { c1, r1, c2, r2 } = parseRangeRef(rule.range);
    const totalCells = (r2 - r1 + 1) * (c2 - c1 + 1);
    let formulaOk = 0;
    let valueOk = 0;
    let hardcodedCount = 0;
    let missingAbsCount = 0;
    let missingCacheCount = 0;
    let sampleFormula = '';
    let sampleActualVal: CellScalar = null;

    let idx = 0;
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        const cell = ws.getRow(r).getCell(c);
        const { formula, value } = extractCellFormulaAndValue(cell);
        if (sampleActualVal === null && value !== null) sampleActualVal = value;
        if (!sampleFormula && formula) sampleFormula = `=${formula}`;

        const normF = formula ? normalizeFormula(formula) : '';
        const fnMatched =
          normF.length > 0 &&
          rule.acceptedFunctions.some((fn) => normF.includes(fn.toUpperCase()));

        if (fnMatched) {
          formulaOk++;
          if (rule.requireAbsRef && !normF.includes('$')) {
            missingAbsCount++;
          }
        } else if (!normF && value !== null && !rule.allowHardcoded) {
          hardcodedCount++;
        }

        if (rule.expectedValues && idx < rule.expectedValues.length) {
          const exp = rule.expectedValues[idx];
          if (value === null && fnMatched) {
            missingCacheCount++;
          } else if (valuesMatch(value, exp)) {
            valueOk++;
          }
        } else if (fnMatched) {
          valueOk++;
        }
        idx++;
      }
    }

    if (hardcodedCount > 0) {
      traps.push({
        type: 'HARDCODED_VALUE',
        title: '手填静态数值未用公式（高危失分项）',
        detail: `${rule.sheet}!${rule.range} 中有 ${hardcodedCount} 个单元格直接填入了数值或文本而未使用公式，机考哪怕结果算对也会直接扣分！`,
        questionId: qId,
        questionTitle: qTitle,
      });
    }

    if (missingAbsCount > 0) {
      traps.push({
        type: 'MISSING_ABS_REF',
        title: '公式漏加绝对引用 $（高危失分项）',
        detail: `${rule.sheet}!${rule.range} 公式中未检测到 $ 锁定符号，下拉填充时引用区域会向下错位！`,
        questionId: qId,
        questionTitle: qTitle,
      });
    }

    const allFormulaPass = formulaOk === totalCells;
    const allAbsPass = !rule.requireAbsRef || missingAbsCount === 0;
    const allValPass =
      valueOk === totalCells || (allFormulaPass && valueOk + missingCacheCount === totalCells);

    if (allFormulaPass && allAbsPass && allValPass) {
      return {
        ruleDesc: rule.desc,
        passed: true,
        expected: `使用 ${rule.acceptedFunctions.join('/')} 公式${rule.requireAbsRef ? '（含$绝对引用）' : ''}`,
        actual: missingCacheCount > 0 ? `公式正确（${sampleFormula}），提示：保存前请确保已重新计算` : `公式与结果均正确（示例：${sampleFormula}）`,
      };
    }

    const reasons: string[] = [];
    if (hardcodedCount > 0) reasons.push(`${hardcodedCount} 格为静态死数未用公式`);
    else if (formulaOk < totalCells) reasons.push(`仅 ${formulaOk}/${totalCells} 格包含要求函数(${rule.acceptedFunctions.join('/')})`);
    if (missingAbsCount > 0) reasons.push(`${missingAbsCount} 格漏加 $ 绝对引用`);
    if (valueOk + missingCacheCount < totalCells) {
      reasons.push(`计算结果仅 ${valueOk}/${totalCells} 格匹配期望值（首格实际值：${sampleActualVal ?? '空'}）`);
    }

    return {
      ruleDesc: rule.desc,
      passed: false,
      partial: formulaOk > 0 && valueOk > 0,
      expected: `使用 ${rule.acceptedFunctions.join('/')} 公式${rule.requireAbsRef ? '并加$绝对引用' : ''}${rule.expectedValues ? `，首格期望 ${rule.expectedValues[0]}` : ''}`,
      actual: reasons.join('；') + (sampleFormula ? `（检测到公式：${sampleFormula}）` : ''),
    };
  }

  if (rule.type === 'merge_cells') {
    const merges: string[] = (ws.model as { merges?: string[] }).merges || [];
    const target = rule.range.toUpperCase();
    const matched = merges.some((m) => m.toUpperCase() === target);
    return matched
      ? { ruleDesc: rule.desc, passed: true, expected: `合并 ${target}`, actual: `已合并 ${target}` }
      : {
          ruleDesc: rule.desc,
          passed: false,
          expected: `合并单元格区域 ${target}`,
          actual: `未检测到 ${target} 合并（当前合并区域：${merges.join(', ') || '无'}）`,
        };
  }

  if (rule.type === 'style_check') {
    const { c1, r1, c2, r2 } = parseRangeRef(rule.range);
    let total = 0;
    let ok = 0;
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        total++;
        const cell = ws.getRow(r).getCell(c);
        const targetCell = cell.isMerged && cell.master ? cell.master : cell;
        let pass = true;
        if (rule.checkBold && !targetCell.font?.bold) pass = false;
        if (rule.checkItalic && !targetCell.font?.italic) pass = false;
        if (rule.checkAlignCenter && targetCell.alignment?.horizontal !== 'center') pass = false;
        if (
          rule.checkBorder &&
          (!cell.border || (!cell.border.top && !cell.border.bottom && !cell.border.left && !cell.border.right)) &&
          (!targetCell.border ||
            (!targetCell.border.top && !targetCell.border.bottom && !targetCell.border.left && !targetCell.border.right))
        ) {
          pass = false;
        }
        if (
          rule.checkFill &&
          (!targetCell.fill || (targetCell.fill.type === 'pattern' && targetCell.fill.pattern === 'none'))
        ) {
          pass = false;
        }
        if (pass) ok++;
      }
    }
    const passed = ok >= Math.ceil(total * 0.8);
    return {
      ruleDesc: rule.desc,
      passed,
      expected: rule.desc,
      actual: passed ? `样式检查通过（${ok}/${total} 格达标）` : `仅 ${ok}/${total} 个单元格满足样式要求（加粗/居中/边框）`,
    };
  }

  if (rule.type === 'num_fmt') {
    const { c1, r1, c2, r2 } = parseRangeRef(rule.range);
    let total = 0;
    let ok = 0;
    let sampleFmt = '';
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        total++;
        const fmt = String(ws.getRow(r).getCell(c).numFmt || '');
        if (!sampleFmt && fmt) sampleFmt = fmt;
        const matched =
          (rule.fmtKind === 'percent' && fmt.includes('%')) ||
          (rule.fmtKind === 'currency' && (fmt.includes('¥') || fmt.includes('￥') || fmt.includes('#,##0'))) ||
          (rule.fmtKind === 'decimal2' && fmt.includes('0.00')) ||
          (rule.fmtKind === 'decimal1' && fmt.includes('0.0')) ||
          (rule.fmtKind === 'date' && /y|m|d/i.test(fmt));
        if (matched) ok++;
      }
    }
    const fmtLabels: Record<'percent' | 'currency' | 'decimal2' | 'decimal1' | 'date', string> = {
      currency: '货币千分符格式',
      decimal2: '保留 2 位小数',
      decimal1: '保留 1 位小数',
      percent: '百分比格式',
      date: '日期格式',
    };
    const passed = ok === total;
    return {
      ruleDesc: rule.desc,
      passed,
      expected: `区域 ${rule.range} 设置${fmtLabels[rule.fmtKind] || rule.fmtKind}`,
      actual: passed ? `数字格式正确（${sampleFmt}）` : `仅 ${ok}/${total} 格符合格式要求（检测到格式：${sampleFmt || '常规'}）`,
    };
  }

  if (rule.type === 'conditional_format') {
    const xml = zipMeta.sheetXmlMap.get(ws.name) || '';
    const hasCf = /<conditionalFormatting\b/i.test(xml);
    return hasCf
      ? { ruleDesc: rule.desc, passed: true, expected: rule.desc, actual: '已检测到条件格式规则' }
      : { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: '未检测到任何条件格式规则' };
  }

  if (rule.type === 'data_validation') {
    const xml = zipMeta.sheetXmlMap.get(ws.name) || '';
    const hasDv = /<(?:x14:)?dataValidation\b/i.test(xml);
    if (!hasDv) {
      return { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: '未检测到数据验证下拉规则' };
    }
    if (rule.expectedKeywords && rule.expectedKeywords.length > 0) {
      const xmlLower = xml.toLowerCase();
      const missing = rule.expectedKeywords.filter((kw) => !xmlLower.includes(kw.toLowerCase()));
      if (missing.length > 0) {
        return {
          ruleDesc: rule.desc,
          passed: false,
          partial: true,
          expected: `下拉选项包含：${rule.expectedKeywords.join(', ')}`,
          actual: `已设置数据验证，但未检测到选项：${missing.join(', ')}（注意用英文半角逗号分隔）`,
        };
      }
    }
    return { ruleDesc: rule.desc, passed: true, expected: rule.desc, actual: '下拉列表数据验证设置正确' };
  }

  if (rule.type === 'comment') {
    const hasXmlComment = zipMeta.sheetHasComments.get(ws.name) || false;
    let cellNote = '';
    if (rule.cell) {
      const note = ws.getCell(rule.cell).note;
      if (typeof note === 'string') cellNote = note;
      else if (note && typeof note === 'object' && 'texts' in note && Array.isArray(note.texts)) {
        cellNote = note.texts.map((t) => t.text).join('');
      }
    }
    if (!hasXmlComment && !cellNote) {
      return { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: '未检测到单元格批注' };
    }
    if (rule.expectedText && cellNote && !cellNote.includes(rule.expectedText)) {
      return {
        ruleDesc: rule.desc,
        passed: false,
        partial: true,
        expected: `批注包含“${rule.expectedText}”`,
        actual: `检测到批注“${cellNote}”，与要求不符`,
      };
    }
    return { ruleDesc: rule.desc, passed: true, expected: rule.desc, actual: `批注检测通过（${cellNote || 'XML已存在'}）` };
  }

  if (rule.type === 'header_footer') {
    const hf = ws.headerFooter;
    const xml = zipMeta.sheetXmlMap.get(ws.name) || '';
    const hasHeader = Boolean(hf?.oddHeader?.trim()) || /<oddHeader>[^<]+<\/oddHeader>/i.test(xml);
    const hasFooter = Boolean(hf?.oddFooter?.trim()) || /<oddFooter>[^<]+<\/oddFooter>/i.test(xml);
    const ok = (!rule.checkHeader || hasHeader) && (!rule.checkFooter || hasFooter);
    return ok
      ? { ruleDesc: rule.desc, passed: true, expected: rule.desc, actual: '已检测到自定义页眉/页脚' }
      : { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: '未检测到自定义页眉或页脚设置' };
  }

  if (rule.type === 'sort_order') {
    const nums: number[] = [];
    for (let r = rule.startRow; r <= rule.endRow; r++) {
      const { value } = extractCellFormulaAndValue(ws.getRow(r).getCell(rule.colIndex));
      if (value === null || value === undefined || String(value).trim() === '') continue;
      const n = Number(value);
      if (!Number.isNaN(n)) nums.push(n);
    }
    if (nums.length < 2) {
      return { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: '目标列有效数值不足，无法验证排序' };
    }
    let sorted = true;
    for (let i = 1; i < nums.length; i++) {
      if (rule.order === 'desc' && nums[i] > nums[i - 1]) {
        sorted = false;
        break;
      }
      if (rule.order === 'asc' && nums[i] < nums[i - 1]) {
        sorted = false;
        break;
      }
    }
    return sorted
      ? { ruleDesc: rule.desc, passed: true, expected: rule.desc, actual: `排序顺序正确（共 ${nums.length} 行）` }
      : { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: `前几行数值为 ${nums.slice(0, 4).join(' → ')}，未按${rule.order === 'desc' ? '降序' : '升序'}排列` };
  }

  if (rule.type === 'auto_filter') {
    const xml = zipMeta.sheetXmlMap.get(ws.name) || '';
    const hasFilter = Boolean(ws.autoFilter) || /<autoFilter\b/i.test(xml);
    return hasFilter
      ? { ruleDesc: rule.desc, passed: true, expected: rule.desc, actual: '已开启自动筛选' }
      : { ruleDesc: rule.desc, passed: false, expected: rule.desc, actual: '未检测到自动筛选标记' };
  }

  if (rule.type === 'subtotal') {
    let subtotalCount = 0;
    const seenGroups: string[] = [];
    let lastGroup = '';
    let groupTransitions = 0;

    ws.eachRow((row, rowNum) => {
      if (rowNum === 1) return;
      let hasSubtotalFormula = false;
      row.eachCell((cell) => {
        const { formula } = extractCellFormulaAndValue(cell);
        if (formula && /SUBTOTAL\s*\(/i.test(formula)) {
          hasSubtotalFormula = true;
        }
      });
      if (hasSubtotalFormula) {
        subtotalCount++;
      } else {
        const { value } = extractCellFormulaAndValue(row.getCell(rule.groupCol));
        const g = String(value ?? '').trim();
        if (g) {
          if (g !== lastGroup) {
            seenGroups.push(g);
            lastGroup = g;
            groupTransitions++;
          }
        }
      }
    });

    if (subtotalCount === 0) {
      return {
        ruleDesc: rule.desc,
        passed: false,
        expected: '包含 SUBTOTAL 分类汇总行',
        actual: '未检测到 SUBTOTAL 汇总公式（请使用 数据 → 分类汇总）',
      };
    }

    const uniqueGroupCount = new Set(seenGroups).size;
    if (groupTransitions > uniqueGroupCount + 1) {
      traps.push({
        type: 'SUBTOTAL_UNSORTED',
        title: '分类汇总前未先排序（经典冤枉分）',
        detail: `检测到 ${subtotalCount} 个 SUBTOTAL 汇总行，但同一分组被打散成 ${groupTransitions} 段！必须先按分类字段排序，再执行分类汇总。`,
        questionId: qId,
        questionTitle: qTitle,
      });
      return {
        ruleDesc: rule.desc,
        passed: false,
        partial: true,
        expected: '先按分类字段排序，再连续分组汇总',
        actual: `已生成汇总，但分组未连续（共出现 ${groupTransitions} 次切换），说明汇总前未排序`,
      };
    }

    return {
      ruleDesc: rule.desc,
      passed: true,
      expected: rule.desc,
      actual: `已先排序并正确生成 ${subtotalCount} 个 SUBTOTAL 汇总行`,
    };
  }

  if (rule.type === 'cell_value') {
    const pos = parseCellRef(rule.cell);
    const { value } = extractCellFormulaAndValue(ws.getRow(pos.row).getCell(pos.col));
    const expectedList = Array.isArray(rule.expected) ? rule.expected : [rule.expected];
    const ok = expectedList.some((e) => valuesMatch(value, e));
    return ok
      ? { ruleDesc: rule.desc, passed: true, expected: String(expectedList[0]), actual: String(value ?? '') }
      : { ruleDesc: rule.desc, passed: false, expected: String(expectedList[0]), actual: String(value ?? '空') };
  }

  const fallbackRule = rule as GradingRule;
  return { ruleDesc: fallbackRule.desc, passed: true, expected: fallbackRule.desc, actual: '已通过' };
}
