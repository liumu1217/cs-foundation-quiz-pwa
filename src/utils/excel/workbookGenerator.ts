import ExcelJS from 'exceljs';
import type { CellScalar, GeneratedExamPaper, SheetSpec } from '../../types/excel';

function buildBaseWorkbook(paper: GeneratedExamPaper): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  wb.creator = '大学计算机基础复习助手';
  wb.created = new Date();

  const seenSheetNames = new Set<string>();

  for (const ds of paper.datasets) {
    for (const s of ds.sheets) {
      if (seenSheetNames.has(s.name)) continue;
      seenSheetNames.add(s.name);
      populateSheet(wb, s);
    }
  }

  return wb;
}

function populateSheet(wb: ExcelJS.Workbook, spec: SheetSpec): ExcelJS.Worksheet {
  const ws = wb.addWorksheet(spec.name);
  let currentRow = 1;

  if (spec.titleRow) {
    const row = ws.getRow(currentRow);
    row.getCell(1).value = spec.titleRow;
    row.getCell(1).font = { bold: true, size: 13 };
    row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
    row.height = 24;
    currentRow++;
  }

  // Headers
  const headerRow = ws.getRow(currentRow);
  spec.headers.forEach((h, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = h;
    cell.font = { bold: true, size: 11 };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  headerRow.height = 20;
  currentRow++;

  // Data rows
  for (const r of spec.rows) {
    const dataRow = ws.getRow(currentRow);
    r.forEach((val, idx) => {
      const cell = dataRow.getCell(idx + 1);
      if (val !== null && val !== undefined) {
        cell.value = val;
      }
      if (spec.colNumFmts && spec.colNumFmts[idx + 1]) {
        cell.numFmt = spec.colNumFmts[idx + 1];
      }
    });
    currentRow++;
  }

  // Column widths
  if (spec.colWidths) {
    spec.colWidths.forEach((w, idx) => {
      ws.getColumn(idx + 1).width = w;
    });
  }

  // Initial merges
  if (spec.initialMerges) {
    for (const m of spec.initialMerges) {
      try {
        ws.mergeCells(m);
      } catch {
        // ignore duplicate merge
      }
    }
  }

  return ws;
}

/**
 * 生成考试初始工作簿（纯净原始数据，不含答案）
 */
export async function generateStarterWorkbook(paper: GeneratedExamPaper): Promise<Uint8Array> {
  const wb = buildBaseWorkbook(paper);
  const buf = await wb.xlsx.writeBuffer();
  return new Uint8Array(buf as ArrayBuffer);
}

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin' },
  left: { style: 'thin' },
  bottom: { style: 'thin' },
  right: { style: 'thin' },
};

/**
 * 生成“本次试卷标准参考成品 .xlsx”（带完整公式、缓存值与样式）
 */
export async function generateSolutionWorkbook(paper: GeneratedExamPaper): Promise<Uint8Array> {
  const wb = buildBaseWorkbook(paper);

  for (const q of paper.questions) {
    for (const op of q.solutionOps) {
      if (op.op === 'set_formula_col') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        for (let r = op.startRow; r <= op.endRow; r++) {
          const { formula, result } = op.formulaFn(r);
          ws.getRow(r).getCell(op.col).value = { formula, result: result ?? undefined };
        }
      } else if (op.op === 'set_cell') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        const cell = ws.getCell(op.cell);
        if (op.formula) {
          cell.value = { formula: op.formula, result: op.result ?? undefined };
        } else if (op.value !== undefined) {
          cell.value = op.value;
        }
      } else if (op.op === 'merge_and_title') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        try {
          ws.mergeCells(op.range);
        } catch {
          // already merged
        }
        const firstCell = op.range.split(':')[0];
        const cell = ws.getCell(firstCell);
        if (op.text) cell.value = op.text;
        cell.font = { bold: op.bold ?? true, size: op.fontSize ?? 14 };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      } else if (op.op === 'style_range') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        applyStyleRange(ws, op.range, op);
      } else if (op.op === 'add_comment') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        ws.getCell(op.cell).note = op.text;
      } else if (op.op === 'add_validation_list') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        applyDataValidationRange(ws, op.range, op.formulae);
      } else if (op.op === 'add_header_footer') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        ws.headerFooter.oddHeader = op.oddHeader ?? '';
        ws.headerFooter.oddFooter = op.oddFooter ?? '';
      } else if (op.op === 'add_auto_filter') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        ws.autoFilter = op.range;
      } else if (op.op === 'add_cond_format') {
        const ws = wb.getWorksheet(op.sheet);
        if (!ws) continue;
        ws.addConditionalFormatting({
          ref: op.ref,
          rules: [
            {
              type: 'cellIs',
              operator: 'greaterThan',
              priority: 1,
              formulae: [0],
              style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } } },
            },
          ],
        });
      } else if (op.op === 'clone_sheet_sorted') {
        const src = wb.getWorksheet(op.sourceSheet);
        if (!src) continue;
        const cloned = wb.addWorksheet(op.newSheetName);
        const headerRows = op.headerRows ?? 1;
        const rows: CellScalar[][] = [];
        let firstHeaderColCount = 1;
        src.eachRow((row, rowNumber) => {
          const arr: CellScalar[] = [];
          row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            const val = cell.value;
            if (val && typeof val === 'object' && 'result' in val) {
              arr[colNumber - 1] = (val.result as CellScalar) ?? null;
            } else {
              arr[colNumber - 1] = (val as CellScalar) ?? null;
            }
          });
          if (rowNumber <= headerRows) {
            if (rowNumber === 1 && headerRows > 1 && arr.length > 1) {
              firstHeaderColCount = arr.length;
              const firstVal = arr[0];
              if (firstVal !== null && arr.every((v) => v === firstVal)) {
                cloned.addRow([firstVal]);
                return;
              }
            }
            cloned.addRow(arr);
          } else {
            rows.push(arr);
          }
        });
        if (headerRows > 1 && firstHeaderColCount > 1) {
          try {
            cloned.mergeCells(`A1:${colToLetter(firstHeaderColCount)}1`);
          } catch {
            // ignore
          }
        }
        rows.sort((a, b) => {
          const av = Number(a[op.sortCol - 1] ?? 0);
          const bv = Number(b[op.sortCol - 1] ?? 0);
          return op.order === 'desc' ? bv - av : av - bv;
        });
        rows.forEach((r) => cloned.addRow(r));
      } else if (op.op === 'clone_sheet_subtotal') {
        const src = wb.getWorksheet(op.sourceSheet);
        if (!src) continue;
        const cloned = wb.addWorksheet(op.newSheetName);
        const headerRows = op.headerRows ?? 1;
        const headerCols: CellScalar[] = [];
        const dataRows: CellScalar[][] = [];
        let firstHeaderColCount = 1;
        src.eachRow((row, rowNumber) => {
          const arr: CellScalar[] = [];
          row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            const val = cell.value;
            if (val && typeof val === 'object' && 'result' in val) {
              arr[colNumber - 1] = (val.result as CellScalar) ?? null;
            } else {
              arr[colNumber - 1] = (val as CellScalar) ?? null;
            }
          });
          if (rowNumber <= headerRows) {
            if (rowNumber === headerRows) headerCols.push(...arr);
            if (rowNumber === 1 && headerRows > 1 && arr.length > 1) {
              firstHeaderColCount = arr.length;
              const firstVal = arr[0];
              if (firstVal !== null && arr.every((v) => v === firstVal)) {
                cloned.addRow([firstVal]);
                return;
              }
            }
            cloned.addRow(arr);
          } else {
            dataRows.push(arr);
          }
        });
        if (headerRows > 1 && firstHeaderColCount > 1) {
          try {
            cloned.mergeCells(`A1:${colToLetter(firstHeaderColCount)}1`);
          } catch {
            // ignore
          }
        }
        if (op.excludeLastRow && dataRows.length > 0) {
          dataRows.pop();
        }
        if (dataRows.length === 0) continue;
        dataRows.sort((a, b) => String(a[op.groupCol - 1] ?? '').localeCompare(String(b[op.groupCol - 1] ?? ''), 'zh-CN'));
        const aggLabel = op.agg === 'AVERAGE' ? '平均值' : op.agg === 'MAX' ? '最大值' : '求和';
        const fnCode = op.agg === 'AVERAGE' ? 1 : op.agg === 'MAX' ? 4 : 9;
        const computeGroupAgg = (vals: number[]): number => {
          if (vals.length === 0) return 0;
          if (op.agg === 'MAX') return Math.max(...vals);
          const sum = vals.reduce((s, n) => s + n, 0);
          return op.agg === 'AVERAGE' ? Math.round((sum / vals.length) * 100) / 100 : sum;
        };
        // 按组插入 SUBTOTAL 汇总行
        let curRowIdx = headerRows + 1;
        let groupStart = headerRows + 1;
        let lastKey = String(dataRows[0]?.[op.groupCol - 1] ?? '');
        let groupVals: number[] = [];
        const colLetter = colToLetter(op.valueCol);
        const rowLen = Math.max(headerCols.length, dataRows[0]?.length ?? 1);
        for (const r of dataRows) {
          const key = String(r[op.groupCol - 1] ?? '');
          if (key !== lastKey) {
            const subRow = new Array(rowLen).fill(null);
            subRow[op.groupCol - 1] = `${lastKey} ${aggLabel}`;
            subRow[op.valueCol - 1] = {
              formula: `SUBTOTAL(${fnCode},${colLetter}${groupStart}:${colLetter}${curRowIdx - 1})`,
              result: computeGroupAgg(groupVals),
            };
            cloned.addRow(subRow);
            curRowIdx++;
            groupStart = curRowIdx;
            lastKey = key;
            groupVals = [];
          }
          cloned.addRow(r);
          const numVal = Number(r[op.valueCol - 1]);
          if (!Number.isNaN(numVal)) groupVals.push(numVal);
          curRowIdx++;
        }
        const subRow = new Array(rowLen).fill(null);
        subRow[op.groupCol - 1] = `${lastKey} ${aggLabel}`;
        subRow[op.valueCol - 1] = {
          formula: `SUBTOTAL(${fnCode},${colLetter}${groupStart}:${colLetter}${curRowIdx - 1})`,
          result: computeGroupAgg(groupVals),
        };
        cloned.addRow(subRow);
      } else if (op.op === 'create_summary_sheet') {
        if (!wb.getWorksheet(op.newSheetName)) {
          const ws = wb.addWorksheet(op.newSheetName);
          ws.addRow(op.headers);
          op.rows.forEach((r) => ws.addRow(r));
          if (op.note) ws.addRow([op.note]);
        }
      }
    }
  }

  const buf = await wb.xlsx.writeBuffer();
  return new Uint8Array(buf as ArrayBuffer);
}

function colToLetter(col: number): string {
  let s = '';
  let n = col;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - m) / 26);
  }
  return s;
}

export function parseCellRef(ref: string): { col: number; row: number } {
  const m = /^([A-Z]+)(\d+)$/i.exec(ref.trim());
  if (!m) return { col: 1, row: 1 };
  const letters = m[1].toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return { col, row: parseInt(m[2], 10) };
}

export function parseRangeRef(range: string): { c1: number; r1: number; c2: number; r2: number } {
  const parts = range.split(':');
  const start = parseCellRef(parts[0]);
  const end = parts[1] ? parseCellRef(parts[1]) : start;
  return {
    c1: Math.min(start.col, end.col),
    r1: Math.min(start.row, end.row),
    c2: Math.max(start.col, end.col),
    r2: Math.max(start.row, end.row),
  };
}

function applyStyleRange(
  ws: ExcelJS.Worksheet,
  range: string,
  opts: { bold?: boolean; italic?: boolean; alignCenter?: boolean; border?: boolean; fillHex?: string; numFmt?: string }
) {
  const { c1, r1, c2, r2 } = parseRangeRef(range);
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const cell = ws.getRow(r).getCell(c);
      if (opts.bold !== undefined || opts.italic !== undefined) {
        cell.font = {
          ...(cell.font || {}),
          bold: opts.bold ?? cell.font?.bold,
          italic: opts.italic ?? cell.font?.italic,
        };
      }
      if (opts.alignCenter) {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
      if (opts.border) {
        cell.border = THIN_BORDER;
      }
      if (opts.fillHex) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: opts.fillHex },
        };
      }
      if (opts.numFmt) {
        cell.numFmt = opts.numFmt;
      }
    }
  }
}

function applyDataValidationRange(ws: ExcelJS.Worksheet, range: string, formulae: string[]) {
  const { c1, r1, c2, r2 } = parseRangeRef(range);
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      ws.getRow(r).getCell(c).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae,
      };
    }
  }
}
