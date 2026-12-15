import type { AutoCheckFeature, AutoCheckStatus, ExcelTask } from '../types/excel';

interface ZipEntryMeta {
  name: string;
  compressionMethod: number;
  compressedSize: number;
  localHeaderOffset: number;
}

export interface AutoCheckResult {
  status: AutoCheckStatus;
  details: string[];
}

interface ParsedSheetInfo {
  name: string;
  formulas: string[];
  hasMergeCells: boolean;
  hasHeaderFooter: boolean;
  hasDataValidation: boolean;
  hasConditionalFormatting: boolean;
  hasComments: boolean;
  hasPivotTable: boolean;
  hasChart: boolean;
}

export interface ParsedWorkbookSummary {
  sheetNames: string[];
  sheets: ParsedSheetInfo[];
  allFormulas: string[];
  globalFeatures: Set<AutoCheckFeature>;
}

function readUint16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

function findEocdOffset(bytes: Uint8Array): number {
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      return i;
    }
  }
  return -1;
}

function parseZipDirectory(buffer: ArrayBuffer): ZipEntryMeta[] {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const eocdOffset = findEocdOffset(bytes);
  if (eocdOffset < 0) {
    throw new Error('无效的 .xlsx 文件（未找到 ZIP 目录尾记录）');
  }

  const totalEntries = readUint16LE(view, eocdOffset + 10);
  const centralDirOffset = readUint32LE(view, eocdOffset + 16);
  const decoder = new TextDecoder('utf-8');
  const entries: ZipEntryMeta[] = [];

  let ptr = centralDirOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (readUint32LE(view, ptr) !== 0x02014b50) break;
    const compressionMethod = readUint16LE(view, ptr + 10);
    const compressedSize = readUint32LE(view, ptr + 20);
    const nameLen = readUint16LE(view, ptr + 28);
    const extraLen = readUint16LE(view, ptr + 30);
    const commentLen = readUint16LE(view, ptr + 32);
    const localHeaderOffset = readUint32LE(view, ptr + 42);
    const nameBytes = bytes.slice(ptr + 46, ptr + 46 + nameLen);
    const name = decoder.decode(nameBytes);
    entries.push({ name, compressionMethod, compressedSize, localHeaderOffset });
    ptr += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

async function readZipEntryText(
  buffer: ArrayBuffer,
  entry: ZipEntryMeta
): Promise<string> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const lh = entry.localHeaderOffset;
  if (readUint32LE(view, lh) !== 0x04034b50) {
    throw new Error(`ZIP 本地头损坏: ${entry.name}`);
  }
  const nameLen = readUint16LE(view, lh + 26);
  const extraLen = readUint16LE(view, lh + 28);
  const dataStart = lh + 30 + nameLen + extraLen;
  const compressedSlice = bytes.slice(dataStart, dataStart + entry.compressedSize);

  let rawBytes: Uint8Array;
  if (entry.compressionMethod === 0) {
    rawBytes = compressedSlice;
  } else if (entry.compressionMethod === 8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('当前浏览器不支持 DecompressionStream，请升级 Chrome/Edge 或改用手动对照自评');
    }
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([compressedSlice]).stream().pipeThrough(ds);
    const ab = await new Response(stream).arrayBuffer();
    rawBytes = new Uint8Array(ab);
  } else {
    throw new Error(`不支持的 ZIP 压缩方式 (${entry.compressionMethod}): ${entry.name}`);
  }

  return new TextDecoder('utf-8').decode(rawBytes);
}

export async function parseXlsxSummary(file: File): Promise<ParsedWorkbookSummary> {
  const buffer = await file.arrayBuffer();
  const entries = parseZipDirectory(buffer);
  const byName = new Map(entries.map((e) => [e.name, e]));

  const workbookEntry = byName.get('xl/workbook.xml');
  const wbRelsEntry = byName.get('xl/_rels/workbook.xml.rels');
  if (!workbookEntry || !wbRelsEntry) {
    throw new Error('未找到 xl/workbook.xml，请确认上传的是标准 .xlsx 文件');
  }

  const parser = new DOMParser();
  const wbDoc = parser.parseFromString(
    await readZipEntryText(buffer, workbookEntry),
    'application/xml'
  );
  const relsDoc = parser.parseFromString(
    await readZipEntryText(buffer, wbRelsEntry),
    'application/xml'
  );

  const relMap = new Map<string, string>();
  for (const rel of Array.from(relsDoc.getElementsByTagName('Relationship'))) {
    const id = rel.getAttribute('Id');
    const target = rel.getAttribute('Target');
    if (id && target) {
      const normalized = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
      relMap.set(id, normalized);
    }
  }

  const hasPivotAny = entries.some((e) => e.name.startsWith('xl/pivotTables/'));
  const hasChartAny = entries.some((e) => e.name.startsWith('xl/charts/'));
  const hasCommentsAny = entries.some((e) => /xl\/comments\d*\.xml$/i.test(e.name));

  const sheets: ParsedSheetInfo[] = [];
  const sheetNames: string[] = [];
  const allFormulas: string[] = [];
  const globalFeatures = new Set<AutoCheckFeature>();

  if (hasPivotAny) globalFeatures.add('pivotTable');
  if (hasChartAny) globalFeatures.add('chart');
  if (hasCommentsAny) globalFeatures.add('comments');

  for (const sheetEl of Array.from(wbDoc.getElementsByTagName('sheet'))) {
    const name = sheetEl.getAttribute('name') || '';
    const rId =
      sheetEl.getAttribute('r:id') ||
      sheetEl.getAttributeNS(
        'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
        'id'
      ) ||
      '';
    sheetNames.push(name);
    const targetPath = relMap.get(rId);
    const wsEntry = targetPath ? byName.get(targetPath) : undefined;
    if (!wsEntry) continue;

    const wsXml = await readZipEntryText(buffer, wsEntry);
    const wsDoc = parser.parseFromString(wsXml, 'application/xml');

    const formulas = Array.from(wsDoc.getElementsByTagName('f'))
      .map((f) => (f.textContent || '').trim())
      .filter(Boolean);
    allFormulas.push(...formulas);

    const hasMergeCells = wsDoc.getElementsByTagName('mergeCell').length > 0;
    const hfNodes = wsDoc.getElementsByTagName('headerFooter');
    const hasHeaderFooter =
      hfNodes.length > 0 &&
      ((hfNodes[0].textContent || '').trim().length > 0);
    const hasDataValidation =
      wsDoc.getElementsByTagName('dataValidation').length > 0;
    const hasConditionalFormatting =
      wsDoc.getElementsByTagName('conditionalFormatting').length > 0;

    if (hasMergeCells) globalFeatures.add('mergeCells');
    if (hasHeaderFooter) globalFeatures.add('headerFooter');
    if (hasDataValidation) globalFeatures.add('dataValidation');
    if (hasConditionalFormatting) globalFeatures.add('conditionalFormatting');

    sheets.push({
      name,
      formulas,
      hasMergeCells,
      hasHeaderFooter,
      hasDataValidation,
      hasConditionalFormatting,
      hasComments: hasCommentsAny,
      hasPivotTable: hasPivotAny,
      hasChart: hasChartAny,
    });
  }

  return { sheetNames, sheets, allFormulas, globalFeatures };
}

const FEATURE_LABELS: Record<AutoCheckFeature, string> = {
  mergeCells: '合并单元格',
  headerFooter: '页眉/页脚设置',
  dataValidation: '数据验证(下拉列表)',
  comments: '单元格批注',
  conditionalFormatting: '条件格式',
  pivotTable: '数据透视表',
  chart: '图表对象',
};

export async function evaluateWorkbookForTasks(
  file: File,
  tasks: ExcelTask[]
): Promise<Record<string, AutoCheckResult>> {
  const summary = await parseXlsxSummary(file);
  const results: Record<string, AutoCheckResult> = {};

  for (const task of tasks) {
    const rule = task.autoCheck;
    if (!rule) {
      results[task.id] = {
        status: 'manual',
        details: ['此题为视觉排版/重命名/序列填充类操作，请结合下方标准步骤自评'],
      };
      continue;
    }

    const details: string[] = [];
    let passed = true;

    const matchedSheet = rule.sheetName
      ? summary.sheets.find((s) => s.name.includes(rule.sheetName!))
      : undefined;

    if (rule.sheetName) {
      if (matchedSheet) {
        details.push(`已检测到工作表「${matchedSheet.name}」`);
      } else {
        details.push(`未找到工作表「${rule.sheetName}」（如果上传的是其他实验工作簿属正常）`);
        passed = false;
      }
    }

    const scopeFormulas = matchedSheet ? matchedSheet.formulas : summary.allFormulas;

    if (rule.formulas && rule.formulas.length > 0) {
      for (const fn of rule.formulas) {
        const hit = scopeFormulas.some((f) =>
          f.toUpperCase().includes(fn.toUpperCase())
        );
        if (hit) {
          details.push(`检测到 ${fn} 公式`);
        } else {
          details.push(`未检测到 ${fn} 公式`);
          passed = false;
        }
      }
    }

    if (rule.features && rule.features.length > 0) {
      for (const feat of rule.features) {
        const hit = matchedSheet
          ? (feat === 'mergeCells' && matchedSheet.hasMergeCells) ||
            (feat === 'headerFooter' && matchedSheet.hasHeaderFooter) ||
            (feat === 'dataValidation' && matchedSheet.hasDataValidation) ||
            (feat === 'conditionalFormatting' && matchedSheet.hasConditionalFormatting) ||
            (feat === 'comments' && summary.globalFeatures.has('comments')) ||
            (feat === 'pivotTable' && summary.globalFeatures.has('pivotTable')) ||
            (feat === 'chart' && summary.globalFeatures.has('chart'))
          : summary.globalFeatures.has(feat);

        if (hit) {
          details.push(`检测到${FEATURE_LABELS[feat]}`);
        } else {
          details.push(`未检测到${FEATURE_LABELS[feat]}`);
          passed = false;
        }
      }
    }

    results[task.id] = {
      status: passed ? 'pass' : 'fail',
      details,
    };
  }

  return results;
}
