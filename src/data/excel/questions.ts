import type { ExcelQuestionSpec } from '../../types/excel';

export const EXCEL_QUESTIONS: ExcelQuestionSpec[] = [
  // ==================== 经典实验一（classic-exp1）====================
  {
    id: 'q-e1-validation',
    datasetId: 'classic-exp1',
    sheetName: '学生基本情况表',
    title: '下拉列表数据验证',
    category: 'format',
    source: 'classic',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“学生基本情况表”中，为 C2:C9 区域（性别列）设置数据验证下拉列表，选项为“男,女”；为 E2:E9 区域（是否党员列）设置数据验证下拉列表，选项为“True,False”。',
    rules: [
      {
        type: 'data_validation',
        sheet: '学生基本情况表',
        range: 'C2:C9',
        expectedKeywords: ['男', '女'],
        desc: 'C2:C9 性别列设置下拉列表（男,女）',
      },
      {
        type: 'data_validation',
        sheet: '学生基本情况表',
        range: 'E2:E9',
        expectedKeywords: ['True', 'False'],
        desc: 'E2:E9 是否党员列设置下拉列表（True,False）',
      },
    ],
    solutionOps: [
      { op: 'add_validation_list', sheet: '学生基本情况表', range: 'C2:C9', formulae: ['"男,女"'] },
      { op: 'add_validation_list', sheet: '学生基本情况表', range: 'E2:E9', formulae: ['"True,False"'] },
    ],
    solutionSummary: '选中 C2:C9 → 数据 → 数据验证 → 允许“序列” → 来源输入 男,女（英文逗号）；E2:E9 同理输入 True,False。',
    solutionSteps: [
      {
        target: 'C2:C9',
        menuPath: '数据 → 数据工具 → 数据验证',
        explain: '选中 C2:C9，在「允许」中选择「序列」，「来源」输入 男,女。',
        tip: '选项之间必须使用英文半角逗号分隔，不能使用中文逗号。',
      },
      {
        target: 'E2:E9',
        menuPath: '数据 → 数据工具 → 数据验证',
        explain: '选中 E2:E9，在「允许」中选择「序列」，「来源」输入 True,False。',
      },
    ],
    relatedGuideIds: ['guide-data-validation'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-e1-comment',
    datasetId: 'classic-exp1',
    sheetName: '学生基本情况表',
    title: '插入单元格批注与页眉页脚',
    category: 'format',
    source: 'classic',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“学生基本情况表”中，为姓名为“赵伟”的单元格（B4）插入批注，内容为“双专业”；并为该工作表设置自定义页眉（居中显示“学生信息表”）。',
    rules: [
      {
        type: 'comment',
        sheet: '学生基本情况表',
        cell: 'B4',
        expectedText: '双专业',
        desc: 'B4（赵伟）插入批注“双专业”',
      },
      {
        type: 'header_footer',
        sheet: '学生基本情况表',
        checkHeader: true,
        desc: '设置工作表自定义页眉',
      },
    ],
    solutionOps: [
      { op: 'add_comment', sheet: '学生基本情况表', cell: 'B4', text: '双专业' },
      { op: 'add_header_footer', sheet: '学生基本情况表', oddHeader: '&C学生信息表' },
    ],
    solutionSummary: '右键 B4 插入批注“双专业”；插入 → 页眉和页脚 → 在中间框输入“学生信息表”。',
    solutionSteps: [
      {
        target: 'B4',
        menuPath: '审阅 → 新建批注（或右键 → 插入批注）',
        explain: '选中 B4（赵伟），插入批注并输入 双专业，点击空白处保存。',
      },
      {
        target: '页眉设置',
        menuPath: '插入 → 文本 → 页眉和页脚',
        explain: '点击页眉中间区域输入 学生信息表，完成后切回普通视图。',
      },
    ],
    relatedGuideIds: ['guide-comment-hf'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-e1-style',
    datasetId: 'classic-exp1',
    sheetName: '员工工资表',
    title: '表格边框、对齐与标题样式',
    category: 'format',
    source: 'classic',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“员工工资表”中，确保 A1:F1 合并后居中且标题加粗；为 A2:F9 区域添加所有框线，并设置水平和垂直居中对齐，表头 A2:F2 填充浅色底纹。',
    rules: [
      { type: 'merge_cells', sheet: '员工工资表', range: 'A1:F1', desc: 'A1:F1 合并居中' },
      {
        type: 'style_check',
        sheet: '员工工资表',
        range: 'A1:F1',
        checkBold: true,
        checkAlignCenter: true,
        desc: '标题行加粗并居中',
      },
      {
        type: 'style_check',
        sheet: '员工工资表',
        range: 'A2:F2',
        checkBold: true,
        checkFill: true,
        desc: '表头 A2:F2 加粗并填充浅色底纹',
      },
      {
        type: 'style_check',
        sheet: '员工工资表',
        range: 'A2:F9',
        checkBorder: true,
        checkAlignCenter: true,
        desc: 'A2:F9 设置边框与居中对齐',
      },
    ],
    solutionOps: [
      { op: 'merge_and_title', sheet: '员工工资表', range: 'A1:F1', bold: true, fontSize: 14 },
      { op: 'style_range', sheet: '员工工资表', range: 'A2:F2', bold: true, alignCenter: true, border: true, fillHex: 'FFE8F0FE' },
      { op: 'style_range', sheet: '员工工资表', range: 'A3:F9', alignCenter: true, border: true },
    ],
    solutionSummary: '选中 A1:F1 合并后居中并加粗；选中 A2:F9 加所有框线和水平垂直居中，A2:F2 加粗并添加浅色底纹。',
    solutionSteps: [
      {
        target: 'A1:F1',
        menuPath: '开始 → 对齐方式 → 合并后居中 / 字体 → 加粗',
        explain: '选中标题区域 A1:F1，点击合并后居中，并将字体设置为加粗。',
      },
      {
        target: 'A2:F2',
        menuPath: '开始 → 字体 → 加粗 / 填充颜色',
        explain: '选中表头行 A2:F2，设置加粗并填充浅色底纹。',
      },
      {
        target: 'A2:F9',
        menuPath: '开始 → 字体 → 所有框线 / 对齐方式 → 居中',
        explain: '选中整个表格区域 A2:F9，添加所有框线，并设置水平和垂直居中对齐。',
      },
    ],
    relatedGuideIds: ['guide-merge-align', 'guide-border-fill'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-e1-salary-formula',
    datasetId: 'classic-exp1',
    sheetName: '员工工资表',
    title: '总工资、占比（绝对引用）与平均工资',
    category: 'formula',
    source: 'classic',
    difficulty: '基础',
    points: 10,
    prompt:
      '在工作表“员工工资表”中：1）使用公式计算每位员工的“总工资”（E3:E8，等于基本工资+绩效工资+奖金）；2）使用公式计算“基本工资百分比”（F3:F8，等于基本工资/总工资）；3）在 B9:E9 区域使用 AVERAGE 函数计算各项的平均工资。',
    rules: [
      {
        type: 'formula_range',
        sheet: '员工工资表',
        range: 'E3:E8',
        acceptedFunctions: ['SUM', '+'],
        expectedValues: [11911, 3028, 2628, 11024, 8200, 3650],
        desc: 'E3:E8 使用公式计算总工资',
      },
      {
        type: 'formula_range',
        sheet: '员工工资表',
        range: 'F3:F8',
        acceptedFunctions: ['/'],
        expectedValues: [2400 / 11911, 2200 / 3028, 2000 / 2628, 2500 / 11024, 2800 / 8200, 2300 / 3650],
        desc: 'F3:F8 使用公式计算基本工资百分比',
      },
      {
        type: 'formula_range',
        sheet: '员工工资表',
        range: 'B9:E9',
        acceptedFunctions: ['AVERAGE'],
        expectedValues: [2366.67, 3823.5, 550, 6740.17],
        desc: 'B9:E9 使用 AVERAGE 函数计算平均工资',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '员工工资表',
        col: 5,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const basics = [2400, 2200, 2000, 2500, 2800, 2300];
          const perfs = [8911, 328, 328, 7824, 4600, 950];
          const bonus = [600, 500, 300, 700, 800, 400];
          const idx = r - 3;
          return { formula: `SUM(B${r}:D${r})`, result: basics[idx] + perfs[idx] + bonus[idx] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '员工工资表',
        col: 6,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const basics = [2400, 2200, 2000, 2500, 2800, 2300];
          const totals = [11911, 3028, 2628, 11024, 8200, 3650];
          const idx = r - 3;
          return { formula: `B${r}/E${r}`, result: Number((basics[idx] / totals[idx]).toFixed(6)) };
        },
      },
      { op: 'set_cell', sheet: '员工工资表', cell: 'B9', formula: 'AVERAGE(B3:B8)', result: 2366.67 },
      { op: 'set_cell', sheet: '员工工资表', cell: 'C9', formula: 'AVERAGE(C3:C8)', result: 3823.5 },
      { op: 'set_cell', sheet: '员工工资表', cell: 'D9', formula: 'AVERAGE(D3:D8)', result: 550 },
      { op: 'set_cell', sheet: '员工工资表', cell: 'E9', formula: 'AVERAGE(E3:E8)', result: 6740.17 },
    ],
    solutionSummary: 'E3 输入 =SUM(B3:D3)，F3 输入 =B3/E3，B9 输入 =AVERAGE(B3:B8) 后向右填充至 E9。',
    solutionSteps: [
      {
        target: 'E3:E8',
        formula: '=SUM(B3:D3)',
        explain: '在 E3 计算基本工资、绩效工资与奖金之和，向下填充至 E8。',
      },
      {
        target: 'F3:F8',
        formula: '=B3/E3',
        explain: '在 F3 用基本工资除以总工资计算占比，向下填充至 F8。',
      },
      {
        target: 'B9:E9',
        formula: '=AVERAGE(B3:B8)',
        explain: '在 B9 计算平均基本工资，向右填充至 E9 依次求各项平均工资。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-sum', 'fn-average'],
  },
  {
    id: 'q-e1-numfmt-cond',
    datasetId: 'classic-exp1',
    sheetName: '员工工资表',
    title: '货币千分符、百分比格式与条件格式',
    category: 'format',
    source: 'classic',
    difficulty: '进阶',
    points: 8,
    prompt:
      '在工作表“员工工资表”中：1）将 B3:E9 区域的数值设置为货币格式（带 ¥ 符号、千分符，保留 1 位小数）；2）将 F3:F8 区域设置为百分比格式；3）为“绩效工资”列（C3:C8）设置条件格式：低于 1000 的突出显示底纹，高于 5000 的加粗斜体显示。',
    rules: [
      { type: 'num_fmt', sheet: '员工工资表', range: 'B3:E9', fmtKind: 'currency', desc: 'B3:E9 设置货币与千分符格式' },
      { type: 'num_fmt', sheet: '员工工资表', range: 'F3:F8', fmtKind: 'percent', desc: 'F3:F8 设置百分比格式' },
      { type: 'conditional_format', sheet: '员工工资表', range: 'C3:C8', desc: 'C3:C8 设置条件格式' },
    ],
    solutionOps: [
      { op: 'style_range', sheet: '员工工资表', range: 'B3:E9', numFmt: '¥#,##0.0' },
      { op: 'style_range', sheet: '员工工资表', range: 'F3:F8', numFmt: '0.00%' },
      { op: 'add_cond_format', sheet: '员工工资表', ref: 'C3:C8', ruleDesc: '<1000 浅红填充；>5000 加粗斜体' },
    ],
    solutionSummary: '选中 B3:E9 按 Ctrl+1 设为货币（1位小数、¥）；F3:F8 设为百分比；C3:C8 设置两条条件格式规则。',
    solutionSteps: [
      {
        target: 'B3:E9',
        menuPath: '开始 → 数字（Ctrl+1）→ 货币',
        explain: '选中 B3:E9，设为货币格式（带 ¥ 符号、千分符，小数位数 1 位）。',
      },
      {
        target: 'F3:F8',
        menuPath: '开始 → 数字（Ctrl+1）→ 百分比',
        explain: '选中 F3:F8，设置为百分比格式。',
      },
      {
        target: 'C3:C8',
        menuPath: '开始 → 样式 → 条件格式 → 突出显示单元格规则',
        explain: '叠加两条规则：小于 1000 突出显示浅色底纹；大于 5000 在自定义格式中设为加粗斜体。',
        tip: '选区仅限 C3:C8，不要误选表头 C2 或平均行 C9。',
      },
    ],
    relatedGuideIds: ['guide-num-fmt', 'guide-cond-format'],
    relatedFormulaIds: [],
  },

  // ==================== 经典实验二（classic-exp2）====================
  {
    id: 'q-e2-idcard',
    datasetId: 'classic-exp2',
    sheetName: '公式和函数',
    title: '身份证号提取性别与出生日期',
    category: 'formula',
    source: 'classic',
    difficulty: '进阶',
    points: 10,
    prompt:
      '在工作表“公式和函数”中：1）利用公式从 B 列身份证号（第17位奇男偶女）提取每人的性别填入 D2:D7；2）利用公式从 B 列身份证号提取出生日期（格式如 1981-09-10）填入 E2:E7。',
    rules: [
      {
        type: 'formula_range',
        sheet: '公式和函数',
        range: 'D2:D7',
        acceptedFunctions: ['IF', 'MID', 'MOD'],
        expectedValues: ['女', '男', '男', '男', '女', '男'],
        desc: 'D2:D7 使用公式提取性别（男/女）',
      },
      {
        type: 'formula_range',
        sheet: '公式和函数',
        range: 'E2:E7',
        acceptedFunctions: ['MID', 'DATE', 'TEXT'],
        expectedValues: ['1981-09-10', '1988-09-12', '1979-03-11', '1974-08-19', '1992-05-24', '1995-11-08'],
        desc: 'E2:E7 使用公式提取出生日期',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '公式和函数',
        col: 4,
        startRow: 2,
        endRow: 7,
        formulaFn: (r) => {
          const expected = ['女', '男', '男', '男', '女', '男'];
          return { formula: `IF(MOD(MID(B${r},17,1),2)=1,"男","女")`, result: expected[r - 2] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '公式和函数',
        col: 5,
        startRow: 2,
        endRow: 7,
        formulaFn: (r) => {
          const expected = ['1981-09-10', '1988-09-12', '1979-03-11', '1974-08-19', '1992-05-24', '1995-11-08'];
          return { formula: `MID(B${r},7,4)&"-"&MID(B${r},11,2)&"-"&MID(B${r},13,2)`, result: expected[r - 2] };
        },
      },
    ],
    solutionSummary: '性别：=IF(MOD(MID(B2,17,1),2)=1,"男","女")；出生日期：=MID(B2,7,4)&"-"&MID(B2,11,2)&"-"&MID(B2,13,2)。',
    solutionSteps: [
      {
        target: 'D2:D7',
        formula: '=IF(MOD(MID(B2,17,1),2)=1,"男","女")',
        explain: 'MID 截取身份证第 17 位，MOD(..., 2) 判断奇偶（余 1 为男，否则为女），向下填充至 D7。',
        tip: '18 位身份证第 17 位奇男偶女；公式中的双引号须为英文半角引号。',
      },
      {
        target: 'E2:E7',
        formula: '=MID(B2,7,4)&"-"&MID(B2,11,2)&"-"&MID(B2,13,2)',
        explain: '分别截取第 7 位起 4 位年、第 11 位起 2 位月、第 13 位起 2 位日，用 & 和 "-" 拼接，向下填充至 E7。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-text-slice', 'fn-mod', 'fn-if'],
  },
  {
    id: 'q-e2-tenure-base',
    datasetId: 'classic-exp2',
    sheetName: '公式和函数',
    title: '工龄工资与基础工资计算',
    category: 'formula',
    source: 'classic',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“公式和函数”中：1）计算工龄工资（H2:H7），规则为每满 1 年工龄增加 50 元（即 工龄*50）；2）计算基础工资（I2:I7），等于基本工资与工龄工资之和。',
    rules: [
      {
        type: 'formula_range',
        sheet: '公式和函数',
        range: 'H2:H7',
        acceptedFunctions: ['*'],
        expectedValues: [600, 400, 750, 900, 250, 150],
        desc: 'H2:H7 使用公式计算工龄工资',
      },
      {
        type: 'formula_range',
        sheet: '公式和函数',
        range: 'I2:I7',
        acceptedFunctions: ['+', 'SUM'],
        expectedValues: [8600, 3900, 6950, 6500, 5050, 4350],
        desc: 'I2:I7 使用公式计算基础工资',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '公式和函数',
        col: 8,
        startRow: 2,
        endRow: 7,
        formulaFn: (r) => {
          const vals = [600, 400, 750, 900, 250, 150];
          return { formula: `G${r}*50`, result: vals[r - 2] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '公式和函数',
        col: 9,
        startRow: 2,
        endRow: 7,
        formulaFn: (r) => {
          const vals = [8600, 3900, 6950, 6500, 5050, 4350];
          return { formula: `F${r}+H${r}`, result: vals[r - 2] };
        },
      },
    ],
    solutionSummary: 'H2 输入 =G2*50，I2 输入 =F2+H2，向下填充至第 7 行。',
    solutionSteps: [
      {
        target: 'H2:H7',
        formula: '=G2*50',
        explain: '工龄（G 列）乘以每年 50 元得到工龄工资，向下填充至 H7。',
      },
      {
        target: 'I2:I7',
        formula: '=F2+H2',
        explain: '基本工资（F 列）加 工龄工资（H 列）得到基础工资，向下填充至 I7。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-sum'],
  },
  {
    id: 'q-e2-vlookup',
    datasetId: 'classic-exp2',
    sheetName: '工资表',
    title: 'VLOOKUP 跨表引用姓名与基础工资',
    category: 'formula',
    source: 'classic',
    difficulty: '进阶',
    points: 10,
    prompt:
      '在工作表“工资表”中，使用 VLOOKUP 函数根据 B 列身份证号从“公式和函数”表中精确引用对应员工的“姓名”（填入 C3:C8）和“基础工资”（填入 D3:D8），注意查找区域使用绝对引用。',
    rules: [
      {
        type: 'formula_range',
        sheet: '工资表',
        range: 'C3:C8',
        acceptedFunctions: ['VLOOKUP'],
        requireAbsRef: true,
        expectedValues: ['罗淳雅', '魏懿轩', '朱德厚', '蒋博超', '林诗涵', '张子墨'],
        desc: 'C3:C8 使用 VLOOKUP+绝对引用获取姓名',
      },
      {
        type: 'formula_range',
        sheet: '工资表',
        range: 'D3:D8',
        acceptedFunctions: ['VLOOKUP'],
        requireAbsRef: true,
        expectedValues: [8600, 3900, 6950, 6500, 5050, 4350],
        desc: 'D3:D8 使用 VLOOKUP+绝对引用获取基础工资',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '工资表',
        col: 3,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const names = ['罗淳雅', '魏懿轩', '朱德厚', '蒋博超', '林诗涵', '张子墨'];
          return { formula: `VLOOKUP(B${r},公式和函数!$B$2:$I$7,2,0)`, result: names[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '工资表',
        col: 4,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const bases = [8600, 3900, 6950, 6500, 5050, 4350];
          return { formula: `VLOOKUP(B${r},公式和函数!$B$2:$I$7,8,0)`, result: bases[r - 3] };
        },
      },
    ],
    solutionSummary: 'C3 输入 =VLOOKUP(B3,公式和函数!$B$2:$I$7,2,0)；D3 输入 =VLOOKUP(B3,公式和函数!$B$2:$I$7,8,0)。',
    solutionSteps: [
      {
        target: 'C3:C8',
        formula: '=VLOOKUP(B3,公式和函数!$B$2:$I$7,2,0)',
        explain: '按身份证号 B3 在「公式和函数」表 $B$2:$I$7 首列精确查找，返回第 2 列（姓名），向下填充至 C8。',
        tip: '查找区域必须按 F4 加绝对引用 $，第 4 参数填 0 表示精确匹配。',
      },
      {
        target: 'D3:D8',
        formula: '=VLOOKUP(B3,公式和函数!$B$2:$I$7,8,0)',
        explain: '按身份证号 B3 在「公式和函数」表 $B$2:$I$7 首列精确查找，返回第 8 列（基础工资），向下填充至 D8。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-vlookup'],
  },
  {
    id: 'q-e2-tax',
    datasetId: 'classic-exp2',
    sheetName: '工资表',
    title: '应发工资、应纳税所得额、个税与实发工资',
    category: 'formula',
    source: 'classic',
    difficulty: '综合',
    points: 12,
    prompt:
      '在工作表“工资表”中完成薪资计算（第3~8行）：1）H 列“应发工资”=基础工资+奖金+补贴-扣除病事假；2）J 列“应纳税所得额”=应发工资-扣除社保-减除标准(基础数据表!$B$7，值为3500)，若小于0则记为0；3）K 列“应交个人所得税”参照“基础数据表”税率与速算扣除数计算并用 ROUND 保留2位小数；4）L 列“实发工资”=应发工资-扣除社保-应交个人所得税。',
    rules: [
      {
        type: 'formula_range',
        sheet: '工资表',
        range: 'H3:H8',
        acceptedFunctions: ['+', '-', 'SUM'],
        expectedValues: [9130, 3808, 7710, 7500, 5710, 4700],
        desc: 'H3:H8 计算应发工资',
      },
      {
        type: 'formula_range',
        sheet: '工资表',
        range: 'J3:J8',
        acceptedFunctions: ['MAX', 'IF'],
        expectedValues: [5170, 0, 3921, 3650, 1890, 920],
        desc: 'J3:J8 计算应纳税所得额（不足0取0）',
      },
      {
        type: 'formula_range',
        sheet: '工资表',
        range: 'K3:K8',
        acceptedFunctions: ['IF', 'ROUND', 'VLOOKUP'],
        expectedValues: [479, 0, 287.1, 260, 84, 27.6],
        desc: 'K3:K8 计算应交个人所得税',
      },
      {
        type: 'formula_range',
        sheet: '工资表',
        range: 'L3:L8',
        acceptedFunctions: ['-'],
        expectedValues: [8191, 3499, 7133.9, 6890, 5306, 4392.4],
        desc: 'L3:L8 计算实发工资',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '工资表',
        col: 8,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const vals = [9130, 3808, 7710, 7500, 5710, 4700];
          return { formula: `SUM(D${r}:F${r})-G${r}`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '工资表',
        col: 10,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const vals = [5170, 0, 3921, 3650, 1890, 920];
          return { formula: `MAX(H${r}-I${r}-基础数据表!$B$7,0)`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '工资表',
        col: 11,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const vals = [479, 0, 287.1, 260, 84, 27.6];
          return {
            formula: `ROUND(IF(J${r}<=1500,J${r}*0.03,IF(J${r}<=4500,J${r}*0.1-105,IF(J${r}<=9000,J${r}*0.2-555,J${r}*0.25-1005))),2)`,
            result: vals[r - 3],
          };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '工资表',
        col: 12,
        startRow: 3,
        endRow: 8,
        formulaFn: (r) => {
          const vals = [8191, 3499, 7133.9, 6890, 5306, 4392.4];
          return { formula: `H${r}-I${r}-K${r}`, result: vals[r - 3] };
        },
      },
    ],
    solutionSummary: 'H3 为 =SUM(D3:F3)-G3；J3 为 =MAX(H3-I3-基础数据表!$B$7,0)；K3 用多层 IF 配合 ROUND 算税；L3 为 =H3-I3-K3。',
    solutionSteps: [
      {
        target: 'H3:H8',
        formula: '=SUM(D3:F3)-G3',
        explain: '应发工资 = 基础工资 + 奖金 + 补贴 - 扣除病事假，向下填充至 H8。',
      },
      {
        target: 'J3:J8',
        formula: '=MAX(H3-I3-基础数据表!$B$7,0)',
        explain: '应纳税所得额 = 应发工资 - 扣除社保 - 起征点(3500)，用 MAX(..., 0) 防止结果出现负数。',
        tip: '起征点单元格 基础数据表!$B$7 必须加绝对引用 $。',
      },
      {
        target: 'K3:K8',
        formula: '=ROUND(IF(J3<=1500, J3*0.03, IF(J3<=4500, J3*0.1-105, IF(J3<=9000, J3*0.2-555, J3*0.25-1005))), 2)',
        explain: '口诀：税额 = 应纳税所得额 × 税率 - 速算扣除数。4 档对照：≤1500 乘 3%；≤4500 乘 10%-105；≤9000 乘 20%-555；>9000 乘 25%-1005。',
        tip: '条件从低到高单向判断，外层套 ROUND(..., 2) 保留两位小数，注意括号配对。',
      },
      {
        target: 'L3:L8',
        formula: '=H3-I3-K3',
        explain: '实发工资 = 应发工资 - 扣除社保 - 应交个人所得税，向下填充至 L8。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-max-min', 'fn-if', 'fn-round'],
  },
  {
    id: 'q-e2-format-numfmt',
    datasetId: 'classic-exp2',
    sheetName: '工资表',
    title: '工资表边框对齐、两位小数与页脚设置',
    category: 'format',
    source: 'classic',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“工资表”中完成格式与页面设置：1）将 A1:L1 合并后居中并加粗；2）为 A2:L8 区域设置所有框线与水平垂直居中对齐，并将表头 A2:L2 加粗且添加浅色底纹；3）将 D3:L8 薪资与扣税数据设为保留 2 位小数格式（0.00）；4）为“工资表”设置自定义页脚（如“第 &P 页”）。',
    rules: [
      { type: 'merge_cells', sheet: '工资表', range: 'A1:L1', desc: 'A1:L1 合并单元格' },
      { type: 'style_check', sheet: '工资表', range: 'A1:L1', checkBold: true, checkAlignCenter: true, desc: '标题行 A1:L1 加粗并居中' },
      { type: 'style_check', sheet: '工资表', range: 'A2:L2', checkBold: true, checkFill: true, desc: '表头 A2:L2 加粗并填充浅色底纹' },
      { type: 'style_check', sheet: '工资表', range: 'A2:L8', checkBorder: true, checkAlignCenter: true, desc: 'A2:L8 设置边框与居中对齐' },
      { type: 'num_fmt', sheet: '工资表', range: 'D3:L8', fmtKind: 'decimal2', desc: 'D3:L8 设置保留 2 位小数格式' },
      { type: 'header_footer', sheet: '工资表', checkFooter: true, desc: '为“工资表”设置自定义页脚' },
    ],
    solutionOps: [
      { op: 'merge_and_title', sheet: '工资表', range: 'A1:L1', bold: true, fontSize: 14 },
      { op: 'style_range', sheet: '工资表', range: 'A2:L2', bold: true, alignCenter: true, border: true, fillHex: 'FFE8F0FE' },
      { op: 'style_range', sheet: '工资表', range: 'A3:L8', alignCenter: true, border: true },
      { op: 'style_range', sheet: '工资表', range: 'D3:L8', numFmt: '0.00' },
      { op: 'add_header_footer', sheet: '工资表', oddFooter: '&C第 &P 页' },
    ],
    solutionSummary: 'A1:L1 合并后居中加粗；A2:L2 加粗填充浅色底纹，A2:L8 加框线并居中；D3:L8 设为数值（保留 2 位小数）；页面布局 → 页眉页脚设置页脚。',
    solutionSteps: [
      {
        target: 'A1:L1',
        menuPath: '开始 → 对齐方式 → 合并后居中 / 字体 → 加粗',
        explain: '选中标题行 A1:L1，点击合并后居中并设置字体加粗。',
      },
      {
        target: 'A2:L2',
        menuPath: '开始 → 字体 → 加粗 / 填充颜色',
        explain: '选中表头 A2:L2，设置字体加粗并填充浅色底纹。',
      },
      {
        target: 'A2:L8',
        menuPath: '开始 → 字体 → 所有框线 / 对齐方式 → 居中',
        explain: '选中 A2:L8 添加所有框线，并设置水平和垂直居中对齐。',
      },
      {
        target: 'D3:L8',
        menuPath: '开始 → 数字（Ctrl+1）→ 数值',
        explain: '选中薪资与扣税数据 D3:L8，设置为数值格式并保留 2 位小数（0.00）。',
      },
      {
        target: '页脚设置',
        menuPath: '插入 → 文本 → 页眉和页脚',
        explain: '在页脚区域输入自定义页脚（如 第 &[页码] 页），完成后切回普通视图。',
      },
    ],
    relatedGuideIds: ['guide-merge-align', 'guide-border-fill', 'guide-num-fmt', 'guide-comment-hf'],
    relatedFormulaIds: [],
  },

  // ==================== 经典实验三（classic-exp3）====================
  {
    id: 'q-e3-rank-if',
    datasetId: 'classic-exp3',
    sheetName: '1.成绩统计与筛选',
    title: '总分、RANK 排名（绝对引用）与五级制转换',
    category: 'formula',
    source: 'classic',
    difficulty: '进阶',
    points: 12,
    prompt:
      '在工作表“1.成绩统计与筛选”中（第2~11行）：1）H 列使用 SUM 计算每位学生的三科总分；2）I 列使用 RANK（或 RANK.EQ）按总分降序排名（引用区域须加绝对引用）；3）J 列使用嵌套 IF 将“大学英语”（G列）转为五级制：>=90为“优”，>=80为“良”，>=70为“中”，>=60为“及格”，<60为“不及格”。',
    rules: [
      {
        type: 'formula_range',
        sheet: '1.成绩统计与筛选',
        range: 'H2:H11',
        acceptedFunctions: ['SUM'],
        expectedValues: [253, 230, 225, 246, 248, 262, 183, 256, 191, 250],
        desc: 'H2:H11 使用 SUM 计算总分',
      },
      {
        type: 'formula_range',
        sheet: '1.成绩统计与筛选',
        range: 'I2:I11',
        acceptedFunctions: ['RANK', 'RANK.EQ'],
        requireAbsRef: true,
        expectedValues: [3, 7, 8, 6, 5, 1, 10, 2, 9, 4],
        desc: 'I2:I11 使用 RANK+绝对引用计算名次',
      },
      {
        type: 'formula_range',
        sheet: '1.成绩统计与筛选',
        range: 'J2:J11',
        acceptedFunctions: ['IF'],
        expectedValues: ['优', '及格', '良', '及格', '中', '优', '不及格', '良', '中', '良'],
        desc: 'J2:J11 使用嵌套 IF 转换英语五级制',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '1.成绩统计与筛选',
        col: 8,
        startRow: 2,
        endRow: 11,
        formulaFn: (r) => {
          const vals = [253, 230, 225, 246, 248, 262, 183, 256, 191, 250];
          return { formula: `SUM(E${r}:G${r})`, result: vals[r - 2] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '1.成绩统计与筛选',
        col: 9,
        startRow: 2,
        endRow: 11,
        formulaFn: (r) => {
          const vals = [3, 7, 8, 6, 5, 1, 10, 2, 9, 4];
          return { formula: `RANK(H${r},$H$2:$H$11,0)`, result: vals[r - 2] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '1.成绩统计与筛选',
        col: 10,
        startRow: 2,
        endRow: 11,
        formulaFn: (r) => {
          const vals = ['优', '及格', '良', '及格', '中', '优', '不及格', '良', '中', '良'];
          return {
            formula: `IF(G${r}>=90,"优",IF(G${r}>=80,"良",IF(G${r}>=70,"中",IF(G${r}>=60,"及格","不及格"))))`,
            result: vals[r - 2],
          };
        },
      },
    ],
    solutionSummary: 'H2 为 =SUM(E2:G2)；I2 为 =RANK(H2,$H$2:$H$11,0)；J2 为 =IF(G2>=90,"优",IF(G2>=80,"良",IF(G2>=70,"中",IF(G2>=60,"及格","不及格"))))。',
    solutionSteps: [
      {
        target: 'H2:H11',
        formula: '=SUM(E2:G2)',
        explain: '计算每位学生的三科总分，向下填充至 H11。',
      },
      {
        target: 'I2:I11',
        formula: '=RANK(H2,$H$2:$H$11,0)',
        explain: '按总分降序排名（第 3 参数 0 表示降序），向下填充至 I11。',
        tip: '第 2 参数引用区域 $H$2:$H$11 必须按 F4 加绝对引用 $，否则下拉区域会错位。',
      },
      {
        target: 'J2:J11',
        formula: '=IF(G2>=90,"优",IF(G2>=80,"良",IF(G2>=70,"中",IF(G2>=60,"及格","不及格"))))',
        explain: '从高到低依次判断大学英语成绩（G 列），转换为五级制，向下填充至 J11。',
        tip: '多层 IF 必须单向递减判断，右括号数量与 IF 个数一致（4 个）。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-sum', 'fn-rank', 'fn-if'],
  },
  {
    id: 'q-e3-countif-avgif',
    datasetId: 'classic-exp3',
    sheetName: '1.成绩统计与筛选',
    title: 'COUNTIF 与 AVERAGEIF 条件统计',
    category: 'formula',
    source: 'classic',
    difficulty: '进阶',
    points: 8,
    prompt:
      '在工作表“1.成绩统计与筛选”中：1）在 L2 单元格使用 COUNTIF 统计 E2:G11 区域中不及格（<60分）的总门次；2）在 L3 单元格使用 AVERAGEIF 计算“男”生的“计算机基础”（E列）平均分。',
    rules: [
      {
        type: 'formula_range',
        sheet: '1.成绩统计与筛选',
        range: 'L2',
        acceptedFunctions: ['COUNTIF'],
        expectedValues: [3],
        desc: 'L2 使用 COUNTIF 统计不及格门次',
      },
      {
        type: 'formula_range',
        sheet: '1.成绩统计与筛选',
        range: 'L3',
        acceptedFunctions: ['AVERAGEIF', 'AVERAGEIFS'],
        expectedValues: [68.8],
        desc: 'L3 使用 AVERAGEIF 计算男生计算机基础平均分',
      },
    ],
    solutionOps: [
      { op: 'set_cell', sheet: '1.成绩统计与筛选', cell: 'K2', value: '不及格门数' },
      { op: 'set_cell', sheet: '1.成绩统计与筛选', cell: 'L2', formula: 'COUNTIF(E2:G11,"<60")', result: 3 },
      { op: 'set_cell', sheet: '1.成绩统计与筛选', cell: 'K3', value: '男生计算机均分' },
      { op: 'set_cell', sheet: '1.成绩统计与筛选', cell: 'L3', formula: 'AVERAGEIF(C2:C11,"男",E2:E11)', result: 68.8 },
    ],
    solutionSummary: 'L2 输入 =COUNTIF(E2:G11,"<60")；L3 输入 =AVERAGEIF(C2:C11,"男",E2:E11)。',
    solutionSteps: [
      {
        target: 'L2',
        formula: '=COUNTIF(E2:G11,"<60")',
        explain: '统计三科成绩区域 E2:G11 中低于 60 分的不及格总门次。',
        tip: '条件 "<60" 必须加英文双引号。',
      },
      {
        target: 'L3',
        formula: '=AVERAGEIF(C2:C11,"男",E2:E11)',
        explain: '按性别列 C2:C11 匹配 "男"，计算对应的计算机基础（E 列）平均分。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-countif', 'fn-averageif'],
  },
  {
    id: 'q-e3-sort-filter',
    datasetId: 'classic-exp3',
    sheetName: '1.成绩统计与筛选',
    title: '复制工作表排序与自动筛选',
    category: 'data',
    source: 'classic',
    difficulty: '进阶',
    points: 8,
    prompt:
      '将“1.成绩统计与筛选”复制并重命名为“计算机降序”，在该新表中按“计算机基础”（E列）降序排列；另外将“1.成绩统计与筛选”开启自动筛选（或按姓名筛选）。',
    rules: [
      { type: 'sheet_exists', sheetName: '计算机降序', minRows: 11, desc: '存在工作表“计算机降序”' },
      {
        type: 'sort_order',
        sheet: '计算机降序',
        colIndex: 5,
        startRow: 2,
        endRow: 11,
        order: 'desc',
        desc: '“计算机降序”表按 E 列降序排列',
      },
      { type: 'auto_filter', sheet: '1.成绩统计与筛选', desc: '“1.成绩统计与筛选”启用自动筛选' },
    ],
    solutionOps: [
      { op: 'clone_sheet_sorted', sourceSheet: '1.成绩统计与筛选', newSheetName: '计算机降序', sortCol: 5, order: 'desc' },
      { op: 'add_auto_filter', sheet: '1.成绩统计与筛选', range: 'A1:J11' },
    ],
    solutionSummary: '右键复制“1.成绩统计与筛选”并重命名为“计算机降序”，点击 E 列后点“数据 → 降序”；原表点击“数据 → 筛选”。',
    solutionSteps: [
      {
        target: '计算机降序',
        menuPath: '工作表标签右键 → 移动或复制 → 数据 → 降序',
        explain: '复制“1.成绩统计与筛选”并重命名为“计算机降序”，单击 E 列任意数据格后点击降序。',
        tip: '排序时只需选中 E 列中的一个单元格，切勿只框选 E 列单列，否则姓名与成绩会错位。',
      },
      {
        target: '1.成绩统计与筛选',
        menuPath: '数据 → 排序和筛选 → 筛选',
        explain: '回到原表点击数据区域内任意单元格，开启自动筛选使表头出现下拉箭头。',
      },
    ],
    relatedGuideIds: ['guide-sort', 'guide-auto-filter'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-e3-subtotal-pivot',
    datasetId: 'classic-exp3',
    sheetName: '2.分类汇总与透视',
    title: '分类汇总与数据透视表',
    category: 'data',
    source: 'classic',
    difficulty: '综合',
    points: 10,
    prompt:
      '基于“2.分类汇总与透视”表：1）复制该表并命名为“分类汇总1”，先按“性别”排序，再使用“分类汇总”计算男生和女生的“大学英语”平均成绩；2）插入一个数据透视表放置在新工作表“数据透视表1”中，按“专业”统计各专业男女生人数。',
    rules: [
      { type: 'sheet_exists', sheetName: '分类汇总1', minRows: 10, desc: '存在“分类汇总1”工作表' },
      { type: 'subtotal', sheet: '分类汇总1', groupCol: 3, desc: '“分类汇总1”按性别完成排序并生成 SUBTOTAL 汇总' },
      { type: 'sheet_exists', sheetName: '数据透视表1', desc: '存在“数据透视表1”工作表' },
      { type: 'pivot_table', sheetNameHint: '数据透视表1', desc: '工作簿包含有效的数据透视表结构' },
    ],
    solutionOps: [
      {
        op: 'clone_sheet_subtotal',
        sourceSheet: '2.分类汇总与透视',
        newSheetName: '分类汇总1',
        groupCol: 3,
        valueCol: 6,
        agg: 'AVERAGE',
      },
      {
        op: 'create_summary_sheet',
        newSheetName: '数据透视表1',
        headers: ['专业', '女', '男', '总计'],
        rows: [
          ['交通工程', 0, 2, 2],
          ['法学', 2, 0, 2],
          ['计算机', 2, 2, 4],
        ],
        note: '标准操作请在 Excel 中使用【插入 → 数据透视表】生成交互透视表',
      },
    ],
    solutionSummary: '先按性别排序，再“数据 → 分类汇总”选性别/平均值/大学英语；透视表将“专业”拖入行，“性别”拖入列，“姓名”拖入值（计数）。',
    solutionSteps: [
      {
        target: '分类汇总1',
        menuPath: '数据 → 排序 → 数据 → 分级显示 → 分类汇总',
        explain: '复制“2.分类汇总与透视”并命名为“分类汇总1”；先按“性别”排序，再执行分类汇总：分类字段选“性别”，汇总方式选“平均值”，选定汇总项勾选“大学英语”。',
        tip: '铁律：分类汇总前必须先按分类字段排序，否则同类项会被拆成多段。',
      },
      {
        target: '数据透视表1',
        menuPath: '插入 → 表格 → 数据透视表',
        explain: '基于“2.分类汇总与透视”插入数据透视表到新工作表并重命名为“数据透视表1”；将“专业”拖入行，“性别”拖入列，“姓名”拖入值（计数）。',
      },
    ],
    relatedGuideIds: ['guide-subtotal', 'guide-pivot-table'],
    relatedFormulaIds: ['fn-subtotal'],
  },
  {
    id: 'q-e3-chart',
    datasetId: 'classic-exp3',
    sheetName: '3.绘制图表',
    title: '绘制部门薪资簇状柱形图',
    category: 'chart',
    source: 'classic',
    difficulty: '基础',
    points: 8,
    prompt:
      '在工作表“3.绘制图表”中，以 A2:D6 为数据源（部门、基本工资、绩效工资、奖金），插入一张“簇状柱形图”，并将图表标题修改为“部门薪资构成对比”。',
    rules: [
      {
        type: 'chart_check',
        sheetNameHint: '3.绘制图表',
        chartKind: 'bar',
        titleKeywords: ['部门', '薪资'],
        desc: '在“3.绘制图表”插入柱形图且标题含“部门薪资”',
      },
    ],
    solutionOps: [],
    solutionSummary: '选中 A2:D6 → 插入 → 二维柱形图（簇状柱形图）→ 修改图表标题为“部门薪资构成对比”。',
    solutionSteps: [
      {
        target: 'A2:D6 图表',
        menuPath: '插入 → 图表 → 二维柱形图（簇状柱形图）',
        explain: '选中 A2:D6 数据源，插入簇状柱形图，双击图表标题修改为 部门薪资构成对比。',
      },
    ],
    relatedGuideIds: ['guide-chart'],
    relatedFormulaIds: [],
  },

  // ==================== 原创 1：电商月度销售明细表（orig-ecommerce）====================
  {
    id: 'q-ec-sales-share',
    datasetId: 'orig-ecommerce',
    sheetName: '销售明细',
    title: '销售额、合计与占比（绝对引用）',
    category: 'formula',
    source: 'original',
    difficulty: '基础',
    points: 10,
    prompt:
      '在工作表“销售明细”中：1）在 F3:F10 使用公式计算每件商品的“销售额”（单价*销量）；2）在 F11 使用 SUM 计算总销售额；3）在 G3:G10 使用公式计算每件商品“占总销售额比”（销售额/$F$11，须使用绝对引用），并将 G3:G10 设为百分比格式（保留2位小数）。',
    rules: [
      {
        type: 'formula_range',
        sheet: '销售明细',
        range: 'F3:F10',
        acceptedFunctions: ['*'],
        expectedValues: [13455, 11970, 10320, 9450, 9960, 7080, 8940, 6930],
        desc: 'F3:F10 计算销售额（单价*销量）',
      },
      {
        type: 'formula_range',
        sheet: '销售明细',
        range: 'F11',
        acceptedFunctions: ['SUM'],
        expectedValues: [78105],
        desc: 'F11 使用 SUM 计算总销售额',
      },
      {
        type: 'formula_range',
        sheet: '销售明细',
        range: 'G3:G10',
        acceptedFunctions: ['/'],
        requireAbsRef: true,
        expectedValues: [
          13455 / 78105,
          11970 / 78105,
          10320 / 78105,
          9450 / 78105,
          9960 / 78105,
          7080 / 78105,
          8940 / 78105,
          6930 / 78105,
        ],
        desc: 'G3:G10 使用绝对引用计算销售占比',
      },
      { type: 'num_fmt', sheet: '销售明细', range: 'G3:G10', fmtKind: 'percent', desc: 'G3:G10 设置百分比格式' },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '销售明细',
        col: 6,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = [13455, 11970, 10320, 9450, 9960, 7080, 8940, 6930];
          return { formula: `D${r}*E${r}`, result: vals[r - 3] };
        },
      },
      { op: 'set_cell', sheet: '销售明细', cell: 'F11', formula: 'SUM(F3:F10)', result: 78105 },
      {
        op: 'set_formula_col',
        sheet: '销售明细',
        col: 7,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = [13455, 11970, 10320, 9450, 9960, 7080, 8940, 6930];
          return { formula: `F${r}/$F$11`, result: Number((vals[r - 3] / 78105).toFixed(6)) };
        },
      },
      { op: 'style_range', sheet: '销售明细', range: 'G3:G10', numFmt: '0.00%' },
    ],
    solutionSummary: 'F3 为 =D3*E3；F11 为 =SUM(F3:F10)；G3 为 =F3/$F$11 下拉并设为百分比格式。',
    solutionSteps: [
      {
        target: 'F3:F10',
        formula: '=D3*E3',
        explain: '单价（D 列）乘以销量（E 列）计算每件商品销售额，向下填充至 F10。',
      },
      {
        target: 'F11',
        formula: '=SUM(F3:F10)',
        explain: '使用 SUM 汇总 F3:F10 的总销售额。',
      },
      {
        target: 'G3:G10',
        formula: '=F3/$F$11',
        menuPath: '开始 → 数字（Ctrl+1）→ 百分比（2 位小数）',
        explain: '用每件商品销售额除以总销售额 $F$11 计算占比，向下填充至 G10 并设为百分比格式。',
        tip: '分母 $F$11 必须加绝对引用 $，否则下拉后会变成除以空单元格报错 #DIV/0!。',
      },
    ],
    relatedGuideIds: ['guide-num-fmt'],
    relatedFormulaIds: ['fn-sum'],
  },
  {
    id: 'q-ec-sumif',
    datasetId: 'orig-ecommerce',
    sheetName: '品类统计',
    title: 'COUNTIF 与 SUMIF 跨表品类统计',
    category: 'formula',
    source: 'original',
    difficulty: '进阶',
    points: 10,
    prompt:
      '在工作表“品类统计”中（第3~5行）：1）在 B3:B5 使用 COUNTIF 统计“销售明细”中各类别的订单数；2）在 C3:C5 使用 SUMIF 统计各类别的总销售额（注意对条件区域和求和区域加绝对引用）。',
    rules: [
      {
        type: 'formula_range',
        sheet: '品类统计',
        range: 'B3:B5',
        acceptedFunctions: ['COUNTIF'],
        requireAbsRef: true,
        expectedValues: [3, 3, 2],
        desc: 'B3:B5 使用 COUNTIF+绝对引用统计订单数',
      },
      {
        type: 'formula_range',
        sheet: '品类统计',
        range: 'C3:C5',
        acceptedFunctions: ['SUMIF'],
        requireAbsRef: true,
        expectedValues: [30855, 28860, 18390],
        desc: 'C3:C5 使用 SUMIF+绝对引用统计类别销售额',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '品类统计',
        col: 2,
        startRow: 3,
        endRow: 5,
        formulaFn: (r) => {
          const vals = [3, 3, 2];
          return { formula: `COUNTIF(销售明细!$B$3:$B$10,A${r})`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '品类统计',
        col: 3,
        startRow: 3,
        endRow: 5,
        formulaFn: (r) => {
          const vals = [30855, 28860, 18390];
          return { formula: `SUMIF(销售明细!$B$3:$B$10,A${r},销售明细!$F$3:$F$10)`, result: vals[r - 3] };
        },
      },
    ],
    solutionSummary: 'B3 为 =COUNTIF(销售明细!$B$3:$B$10,A3)；C3 为 =SUMIF(销售明细!$B$3:$B$10,A3,销售明细!$F$3:$F$10)。',
    solutionSteps: [
      {
        target: 'B3:B5',
        formula: '=COUNTIF(销售明细!$B$3:$B$10,A3)',
        explain: '跨表统计「销售明细」B 列中与当前品类 A3 匹配的订单数量，向下填充至 B5。',
        tip: '条件区域 销售明细!$B$3:$B$10 须按 F4 加绝对引用 $。',
      },
      {
        target: 'C3:C5',
        formula: '=SUMIF(销售明细!$B$3:$B$10,A3,销售明细!$F$3:$F$10)',
        explain: '按「销售明细」B 列品类匹配 A3，对 F 列销售额跨表求和，向下填充至 C5。',
        tip: '条件区域和求和区域均需加绝对引用 $，且两区域行范围必须一致（3:10）。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-countif', 'fn-sumif'],
  },
  {
    id: 'q-ec-cond-chart',
    datasetId: 'orig-ecommerce',
    sheetName: '品类统计',
    title: '销售额条件格式与品类占比饼图',
    category: 'chart',
    source: 'original',
    difficulty: '基础',
    points: 8,
    prompt:
      '1）在“销售明细”表为 F3:F10（销售额）设置条件格式，突出显示大于 10000 的单元格；2）在“品类统计”表以 A2:A5 和 C2:C5 为数据源插入一张“饼图”，标题设为“各品类销售额占比”。',
    rules: [
      { type: 'conditional_format', sheet: '销售明细', range: 'F3:F10', desc: '销售明细 F3:F10 设置条件格式' },
      {
        type: 'chart_check',
        sheetNameHint: '品类统计',
        chartKind: 'pie',
        titleKeywords: ['品类', '占比'],
        desc: '品类统计表插入饼图且标题含“品类占比”',
      },
    ],
    solutionOps: [
      { op: 'add_cond_format', sheet: '销售明细', ref: 'F3:F10', ruleDesc: '>10000 突出显示' },
    ],
    solutionSummary: '选中 F3:F10 设置条件格式 >10000；在品类统计按 Ctrl 选中 A2:A5 和 C2:C5 插入饼图并改标题。',
    solutionSteps: [
      {
        target: '销售明细!F3:F10',
        menuPath: '开始 → 样式 → 条件格式 → 突出显示单元格规则 → 大于',
        explain: '选中「销售明细」F3:F10，设置大于 10000 的突出显示条件格式。',
      },
      {
        target: '品类统计图表',
        menuPath: '插入 → 图表 → 饼图',
        explain: '在「品类统计」先选 A2:A5，按住 Ctrl 再选 C2:C5，插入饼图并将标题改为 各品类销售额占比。',
        tip: '按住 Ctrl 选不连续列时，两列起止行号（2:5）必须对齐。',
      },
    ],
    relatedGuideIds: ['guide-cond-format', 'guide-chart'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-ec-format-style',
    datasetId: 'orig-ecommerce',
    sheetName: '销售明细',
    title: '销售明细排版与货币、百分比数字格式',
    category: 'format',
    source: 'original',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“销售明细”中完成格式设置：1）将 A1:G1 合并后居中并加粗；2）为 A2:G11 区域设置所有框线并居中对齐，表头 A2:G2 加粗并添加浅色底纹；3）将单价列 D3:D10 设为人民币货币千分符格式（¥#,##0.00），将占总销售额比列 G3:G10 设为百分比格式（保留 1 位小数 0.0%）。',
    rules: [
      { type: 'merge_cells', sheet: '销售明细', range: 'A1:G1', desc: 'A1:G1 合并单元格' },
      { type: 'style_check', sheet: '销售明细', range: 'A1:G1', checkBold: true, checkAlignCenter: true, desc: '标题行 A1:G1 加粗并居中' },
      { type: 'style_check', sheet: '销售明细', range: 'A2:G2', checkBold: true, checkFill: true, desc: '表头 A2:G2 加粗并填充浅色底纹' },
      { type: 'style_check', sheet: '销售明细', range: 'A2:G11', checkBorder: true, checkAlignCenter: true, desc: 'A2:G11 设置边框与居中对齐' },
      { type: 'num_fmt', sheet: '销售明细', range: 'D3:D10', fmtKind: 'currency', desc: 'D3:D10 设置货币千分符格式' },
      { type: 'num_fmt', sheet: '销售明细', range: 'G3:G10', fmtKind: 'percent', desc: 'G3:G10 设置百分比格式' },
    ],
    solutionOps: [
      { op: 'merge_and_title', sheet: '销售明细', range: 'A1:G1', bold: true, fontSize: 14 },
      { op: 'style_range', sheet: '销售明细', range: 'A2:G2', bold: true, alignCenter: true, border: true, fillHex: 'FFE8F0FE' },
      { op: 'style_range', sheet: '销售明细', range: 'A3:G11', alignCenter: true, border: true },
      { op: 'style_range', sheet: '销售明细', range: 'D3:D10', numFmt: '¥#,##0.00' },
      { op: 'style_range', sheet: '销售明细', range: 'G3:G10', numFmt: '0.0%' },
    ],
    solutionSummary: 'A1:G1 合并居中加粗；A2:G2 加粗填充浅色底纹，A2:G11 加框线居中；D3:D10 设为货币千分符格式（¥#,##0.00），G3:G10 设为百分比格式（0.0%）。',
    solutionSteps: [
      {
        target: 'A1:G1',
        menuPath: '开始 → 对齐方式 → 合并后居中 / 字体 → 加粗',
        explain: '将标题 A1:G1 合并后居中并设置字体加粗。',
      },
      {
        target: 'A2:G2',
        menuPath: '开始 → 字体 → 加粗 / 填充颜色',
        explain: '将表头 A2:G2 加粗并添加浅色底纹填充。',
      },
      {
        target: 'A2:G11',
        menuPath: '开始 → 字体 → 所有框线 / 对齐方式 → 居中',
        explain: '为 A2:G11 添加所有框线并设置水平和垂直居中对齐。',
      },
      {
        target: 'D3:D10',
        menuPath: '开始 → 数字（Ctrl+1）→ 货币',
        explain: '将单价列设为人民币货币千分符格式（¥，保留 2 位小数）。',
      },
      {
        target: 'G3:G10',
        menuPath: '开始 → 数字（Ctrl+1）→ 百分比',
        explain: '将占总销售额比列设为百分比格式（保留 1 位小数 0.0%）。',
      },
    ],
    relatedGuideIds: ['guide-merge-align', 'guide-border-fill', 'guide-num-fmt'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-ec-subtotal',
    datasetId: 'orig-ecommerce',
    sheetName: '销售明细',
    title: '销售明细自动筛选与按品类分类汇总',
    category: 'data',
    source: 'original',
    difficulty: '进阶',
    points: 8,
    prompt:
      '在“销售明细”表中开启自动筛选；另外将“销售明细”复制并重命名为“品类销量汇总”，在新表中先按“商品类别”（B列）排序，再对“销量”（E列，不含底部合计行）执行分类汇总（汇总方式为“求和”）。',
    rules: [
      { type: 'auto_filter', sheet: '销售明细', desc: '“销售明细”启用自动筛选' },
      { type: 'sheet_exists', sheetName: '品类销量汇总', minRows: 11, desc: '存在工作表“品类销量汇总”' },
      { type: 'subtotal', sheet: '品类销量汇总', groupCol: 2, desc: '“品类销量汇总”按商品类别排序并生成 SUBTOTAL 汇总' },
    ],
    solutionOps: [
      { op: 'add_auto_filter', sheet: '销售明细', range: 'A2:G10' },
      {
        op: 'clone_sheet_subtotal',
        sourceSheet: '销售明细',
        newSheetName: '品类销量汇总',
        groupCol: 2,
        valueCol: 5,
        agg: 'SUM',
        headerRows: 2,
        excludeLastRow: true,
      },
    ],
    solutionSummary: '原表 A2:G10 点“数据 → 筛选”；复制工作表重命名为“品类销量汇总”后，先按商品类别排序，再“数据 → 分类汇总”选商品类别/求和/销量。',
    solutionSteps: [
      {
        target: '销售明细',
        menuPath: '数据 → 排序和筛选 → 筛选',
        explain: '选中数据区 A2:G10 开启自动筛选。',
      },
      {
        target: '品类销量汇总',
        menuPath: '工作表复制 → 数据 → 排序 → 数据 → 分类汇总',
        explain: '复制「销售明细」并重命名为「品类销量汇总」；先按“商品类别”排序（不含底部合计行），再分类汇总：分类字段选“商品类别”，汇总方式选“求和”，汇总项勾选“销量”。',
        tip: '分类汇总前必须先按商品类别排序，且不要把底部的合计行选进排序和汇总范围。',
      },
    ],
    relatedGuideIds: ['guide-auto-filter', 'guide-sort', 'guide-subtotal'],
    relatedFormulaIds: ['fn-subtotal'],
  },

  // ==================== 原创 2：员工考勤与年度绩效表（orig-hr-kpi）====================
  {
    id: 'q-hr-vlookup-if',
    datasetId: 'orig-hr-kpi',
    sheetName: '员工考核',
    title: 'VLOOKUP 查职级底薪与 IF+AND 评定考核等级',
    category: 'formula',
    source: 'original',
    difficulty: '进阶',
    points: 12,
    prompt:
      '在工作表“员工考核”中（第3~10行）：1）G 列使用 VLOOKUP 根据 D 列“职级”从“职级标准”表精确引用“标准底薪”（查找区域须加绝对引用）；2）H 列使用 IF 与 AND 评定等级：出勤率>=95 且 绩效分>=85 为“优秀”，绩效分>=75 为“良好”，其余为“待改进”。',
    rules: [
      {
        type: 'formula_range',
        sheet: '员工考核',
        range: 'G3:G10',
        acceptedFunctions: ['VLOOKUP'],
        requireAbsRef: true,
        expectedValues: [10500, 7500, 14500, 7500, 10500, 10500, 7500, 14500],
        desc: 'G3:G10 使用 VLOOKUP+绝对引用获取标准底薪',
      },
      {
        type: 'formula_range',
        sheet: '员工考核',
        range: 'H3:H10',
        acceptedFunctions: ['IF', 'AND'],
        expectedValues: ['优秀', '优秀', '良好', '良好', '优秀', '待改进', '优秀', '优秀'],
        desc: 'H3:H10 使用 IF+AND 评定考核等级',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '员工考核',
        col: 7,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = [10500, 7500, 14500, 7500, 10500, 10500, 7500, 14500];
          return { formula: `VLOOKUP(D${r},职级标准!$A$2:$C$4,2,0)`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '员工考核',
        col: 8,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = ['优秀', '优秀', '良好', '良好', '优秀', '待改进', '优秀', '优秀'];
          return { formula: `IF(AND(E${r}>=95,F${r}>=85),"优秀",IF(F${r}>=75,"良好","待改进"))`, result: vals[r - 3] };
        },
      },
    ],
    solutionSummary: 'G3 为 =VLOOKUP(D3,职级标准!$A$2:$C$4,2,0)；H3 为 =IF(AND(E3>=95,F3>=85),"优秀",IF(F3>=75,"良好","待改进"))。',
    solutionSteps: [
      {
        target: 'G3:G10',
        formula: '=VLOOKUP(D3,职级标准!$A$2:$C$4,2,0)',
        explain: '按职级 D3 在「职级标准」表 $A$2:$C$4 首列精确查找，返回第 2 列（标准底薪），向下填充至 G10。',
        tip: '查找区域 $A$2:$C$4 必须加绝对引用 $，第 4 参数写 0 表示精确匹配。',
      },
      {
        target: 'H3:H10',
        formula: '=IF(AND(E3>=95,F3>=85),"优秀",IF(F3>=75,"良好","待改进"))',
        explain: '用 AND(E3>=95,F3>=85) 判断出勤率与绩效分同时达标为“优秀”，否则再判断 F3>=75 为“良好”，其余为“待改进”。',
        tip: 'Excel 中多个条件同时满足必须使用 AND(...)，不能直接连写不等式。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-vlookup', 'fn-if', 'fn-and-or'],
  },
  {
    id: 'q-hr-rank-valid',
    datasetId: 'orig-hr-kpi',
    sheetName: '员工考核',
    title: '绩效 RANK 排名与部门下拉列表',
    category: 'formula',
    source: 'original',
    difficulty: '基础',
    points: 8,
    prompt:
      '在工作表“员工考核”中：1）在 I3:I10 使用 RANK（或 RANK.EQ）按 F 列“绩效分”降序计算名次（须加绝对引用）；2）为 C3:C10“部门”列设置下拉列表数据验证，选项为“技术部,产品部,市场部”。',
    rules: [
      {
        type: 'formula_range',
        sheet: '员工考核',
        range: 'I3:I10',
        acceptedFunctions: ['RANK', 'RANK.EQ'],
        requireAbsRef: true,
        expectedValues: [2, 5, 4, 7, 6, 8, 3, 1],
        desc: 'I3:I10 使用 RANK+绝对引用计算绩效排名',
      },
      {
        type: 'data_validation',
        sheet: '员工考核',
        range: 'C3:C10',
        expectedKeywords: ['技术部', '产品部', '市场部'],
        desc: 'C3:C10 设置部门下拉列表',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '员工考核',
        col: 9,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = [2, 5, 4, 7, 6, 8, 3, 1];
          return { formula: `RANK(F${r},$F$3:$F$10,0)`, result: vals[r - 3] };
        },
      },
      { op: 'add_validation_list', sheet: '员工考核', range: 'C3:C10', formulae: ['"技术部,产品部,市场部"'] },
    ],
    solutionSummary: 'I3 为 =RANK(F3,$F$3:$F$10,0)；C3:C10 数据验证允许序列，输入 技术部,产品部,市场部。',
    solutionSteps: [
      {
        target: 'I3:I10',
        formula: '=RANK(F3,$F$3:$F$10,0)',
        explain: '按绩效分 F 列降序排名（第 3 参数 0 表示降序），向下填充至 I10。',
        tip: '引用区域 $F$3:$F$10 必须按 F4 加绝对引用 $。',
      },
      {
        target: 'C3:C10',
        menuPath: '数据 → 数据工具 → 数据验证',
        explain: '选中 C3:C10，允许选择「序列」，来源输入 技术部,产品部,市场部。',
        tip: '选项之间须使用英文半角逗号分隔。',
      },
    ],
    relatedGuideIds: ['guide-data-validation'],
    relatedFormulaIds: ['fn-rank'],
  },
  {
    id: 'q-hr-format-cond',
    datasetId: 'orig-hr-kpi',
    sheetName: '员工考核',
    title: '考核表边框、绩效条件格式与单元格批注',
    category: 'format',
    source: 'original',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“员工考核”中完成格式与审阅设置：1）为 A2:I10 区域设置所有框线并居中对齐，表头 A2:I2 加粗且填充浅色底纹；2）为绩效分 F3:F10 设置条件格式，突出显示大于 85 分的记录；3）为 B3 单元格（陈浩）插入批注“重点培养对象”。',
    rules: [
      { type: 'style_check', sheet: '员工考核', range: 'A2:I2', checkBold: true, checkFill: true, desc: '表头 A2:I2 加粗并填充浅色底纹' },
      { type: 'style_check', sheet: '员工考核', range: 'A2:I10', checkBorder: true, checkAlignCenter: true, desc: 'A2:I10 设置边框与居中对齐' },
      { type: 'conditional_format', sheet: '员工考核', range: 'F3:F10', desc: 'F3:F10 设置条件格式' },
      { type: 'comment', sheet: '员工考核', cell: 'B3', expectedText: '重点培养', desc: 'B3 插入含“重点培养”的批注' },
    ],
    solutionOps: [
      { op: 'style_range', sheet: '员工考核', range: 'A2:I2', bold: true, alignCenter: true, border: true, fillHex: 'FFE8F0FE' },
      { op: 'style_range', sheet: '员工考核', range: 'A3:I10', alignCenter: true, border: true },
      { op: 'add_cond_format', sheet: '员工考核', ref: 'F3:F10', ruleDesc: '>85 突出显示' },
      { op: 'add_comment', sheet: '员工考核', cell: 'B3', text: '重点培养对象' },
    ],
    solutionSummary: '表头 A2:I2 加粗填充浅色底纹，A2:I10 加框线居中；选中 F3:F10 设置条件格式 >85；右键 B3 插入批注“重点培养对象”。',
    solutionSteps: [
      {
        target: 'A2:I2',
        menuPath: '开始 → 字体 → 加粗 / 填充颜色',
        explain: '选中表头 A2:I2，设置加粗并填充浅色底纹。',
      },
      {
        target: 'A2:I10',
        menuPath: '开始 → 字体 → 所有框线 / 对齐方式 → 居中',
        explain: '为 A2:I10 添加所有框线，并设置水平和垂直居中对齐。',
      },
      {
        target: 'F3:F10',
        menuPath: '开始 → 样式 → 条件格式 → 突出显示单元格规则 → 大于',
        explain: '选中绩效分数据区 F3:F10，设置大于 85 的突出显示规则。',
      },
      {
        target: 'B3',
        menuPath: '审阅 → 新建批注（或右键 → 插入批注）',
        explain: '选中 B3（陈浩）插入批注，输入 重点培养对象 后点击空白处保存。',
      },
    ],
    relatedGuideIds: ['guide-border-fill', 'guide-cond-format', 'guide-comment-hf'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-hr-filter-sort',
    datasetId: 'orig-hr-kpi',
    sheetName: '员工考核',
    title: '员工考核自动筛选与复制表绩效降序',
    category: 'data',
    source: 'original',
    difficulty: '进阶',
    points: 8,
    prompt:
      '在“员工考核”表中开启自动筛选；另外将“员工考核”复制并重命名为“绩效降序”，在“绩效降序”表中按“绩效分”（F列）降序排列。',
    rules: [
      { type: 'auto_filter', sheet: '员工考核', desc: '“员工考核”启用自动筛选' },
      { type: 'sheet_exists', sheetName: '绩效降序', minRows: 10, desc: '存在工作表“绩效降序”' },
      {
        type: 'sort_order',
        sheet: '绩效降序',
        colIndex: 6,
        startRow: 3,
        endRow: 10,
        order: 'desc',
        desc: '“绩效降序”按 F 列降序排列',
      },
    ],
    solutionOps: [
      { op: 'add_auto_filter', sheet: '员工考核', range: 'A2:I10' },
      { op: 'clone_sheet_sorted', sourceSheet: '员工考核', newSheetName: '绩效降序', sortCol: 6, order: 'desc', headerRows: 2 },
    ],
    solutionSummary: '原表点“数据 → 筛选”；复制工作表重命名为“绩效降序”，点击 F 列后点“数据 → 降序”。',
    solutionSteps: [
      {
        target: '员工考核',
        menuPath: '数据 → 排序和筛选 → 筛选',
        explain: '单击「员工考核」数据区任意单元格，开启自动筛选。',
      },
      {
        target: '绩效降序',
        menuPath: '工作表复制 → 数据 → 降序',
        explain: '复制「员工考核」并重命名为「绩效降序」，单击 F 列数据格后点击降序。',
        tip: '不要只框选 F 列排序，单击 F 列任一数据格直接点降序即可保持整行关联。',
      },
    ],
    relatedGuideIds: ['guide-auto-filter', 'guide-sort'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-hr-chart',
    datasetId: 'orig-hr-kpi',
    sheetName: '员工考核',
    title: '绘制员工绩效分对比簇状柱形图',
    category: 'chart',
    source: 'original',
    difficulty: '基础',
    points: 8,
    prompt:
      '在工作表“员工考核”中，按住 Ctrl 选中姓名（B2:B10）与绩效分（F2:F10）作为数据源，插入一张“簇状柱形图”，并将图表标题修改为“员工绩效分对比”。',
    rules: [
      {
        type: 'chart_check',
        sheetNameHint: '员工考核',
        chartKind: 'bar',
        titleKeywords: ['绩效'],
        desc: '在“员工考核”插入柱形图且标题含“绩效”',
      },
    ],
    solutionOps: [],
    solutionSummary: '选中 B2:B10 后按住 Ctrl 再选 F2:F10，插入 → 簇状柱形图，将标题改为“员工绩效分对比”。',
    solutionSteps: [
      {
        target: 'B2:B10 & F2:F10 图表',
        menuPath: '插入 → 图表 → 二维柱形图（簇状柱形图）',
        explain: '先选姓名 B2:B10，按住 Ctrl 再选绩效分 F2:F10，插入簇状柱形图并将标题改为 员工绩效分对比。',
        tip: '两列选区的起止行号（2:10）必须完全一致。',
      },
    ],
    relatedGuideIds: ['guide-chart'],
    relatedFormulaIds: [],
  },

  // ==================== 原创 3：高校奖学金综合测评表（orig-scholarship）====================
  {
    id: 'q-sch-weighted-if',
    datasetId: 'orig-scholarship',
    sheetName: '综测统计',
    title: '绝对引用加权综测分与多层 IF 评奖',
    category: 'formula',
    source: 'original',
    difficulty: '进阶',
    points: 12,
    prompt:
      '在工作表“综测统计”中（第3~10行）：1）F 列“综测总分”=智育成绩*$H$3 + 德育成绩*$I$3（须使用绝对引用引用权重单元格）；2）G 列使用嵌套 IF 评定奖学金：>=90为“一等奖”，>=85为“二等奖”，>=80为“三等奖”，其余为“无”。',
    rules: [
      {
        type: 'formula_range',
        sheet: '综测统计',
        range: 'F3:F10',
        acceptedFunctions: ['*'],
        requireAbsRef: true,
        expectedValues: [91.4, 85.9, 79.2, 94.7, 73.2, 87.1, 66.5, 81.9],
        desc: 'F3:F10 使用绝对引用计算加权综测总分',
      },
      {
        type: 'formula_range',
        sheet: '综测统计',
        range: 'G3:G10',
        acceptedFunctions: ['IF'],
        expectedValues: ['一等奖', '二等奖', '无', '一等奖', '无', '二等奖', '无', '三等奖'],
        desc: 'G3:G10 使用嵌套 IF 评定奖学金等级',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '综测统计',
        col: 6,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = [91.4, 85.9, 79.2, 94.7, 73.2, 87.1, 66.5, 81.9];
          return { formula: `D${r}*$H$3+E${r}*$I$3`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '综测统计',
        col: 7,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = ['一等奖', '二等奖', '无', '一等奖', '无', '二等奖', '无', '三等奖'];
          return {
            formula: `IF(F${r}>=90,"一等奖",IF(F${r}>=85,"二等奖",IF(F${r}>=80,"三等奖","无")))`,
            result: vals[r - 3],
          };
        },
      },
    ],
    solutionSummary: 'F3 为 =D3*$H$3+E3*$I$3；G3 为 =IF(F3>=90,"一等奖",IF(F3>=85,"二等奖",IF(F3>=80,"三等奖","无")))。',
    solutionSteps: [
      {
        target: 'F3:F10',
        formula: '=D3*$H$3+E3*$I$3',
        explain: '智育成绩乘以权重 $H$3 加上德育成绩乘以权重 $I$3，向下填充至 F10。',
        tip: '权重单元格 $H$3 和 $I$3 必须加绝对引用 $。',
      },
      {
        target: 'G3:G10',
        formula: '=IF(F3>=90,"一等奖",IF(F3>=85,"二等奖",IF(F3>=80,"三等奖","无")))',
        explain: '按综测总分从高到低依次判断奖学金等级，向下填充至 G10。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-if'],
  },
  {
    id: 'q-sch-countifs-sort',
    datasetId: 'orig-scholarship',
    sheetName: '综测统计',
    title: 'COUNTIFS 多条件统计与复制表排序',
    category: 'data',
    source: 'original',
    difficulty: '进阶',
    points: 8,
    prompt:
      '1）在“综测统计”表的 H6 单元格使用 COUNTIFS 统计“计科1班”且“综测总分>=85”的人数；2）复制“综测统计”表并命名为“综测降序”，在新表中按“智育成绩”（D列）降序排列。',
    rules: [
      {
        type: 'formula_range',
        sheet: '综测统计',
        range: 'H6',
        acceptedFunctions: ['COUNTIFS'],
        expectedValues: [2],
        desc: 'H6 使用 COUNTIFS 统计计科1班高分人数',
      },
      { type: 'sheet_exists', sheetName: '综测降序', minRows: 10, desc: '存在工作表“综测降序”' },
      {
        type: 'sort_order',
        sheet: '综测降序',
        colIndex: 4,
        startRow: 3,
        endRow: 10,
        order: 'desc',
        desc: '“综测降序”按智育成绩降序排列',
      },
    ],
    solutionOps: [
      { op: 'clone_sheet_sorted', sourceSheet: '综测统计', newSheetName: '综测降序', sortCol: 4, order: 'desc', headerRows: 2 },
      { op: 'set_cell', sheet: '综测统计', cell: 'H5', value: '计科1班>=85人数' },
      { op: 'set_cell', sheet: '综测统计', cell: 'H6', formula: 'COUNTIFS(C3:C10,"计科1班",F3:F10,">=85")', result: 2 },
    ],
    solutionSummary: 'H6 为 =COUNTIFS(C3:C10,"计科1班",F3:F10,">=85")；复制工作表重命名为“综测降序”后按 D 列降序。',
    solutionSteps: [
      {
        target: 'H6',
        formula: '=COUNTIFS(C3:C10,"计科1班",F3:F10,">=85")',
        explain: '多条件统计班级为“计科1班”且综测总分 >=85 的学生人数。',
        tip: 'COUNTIFS 各条件区域的行数（3:10）必须完全一致，比较符 ">=85" 须加英文双引号。',
      },
      {
        target: '综测降序',
        menuPath: '工作表复制 → 数据 → 降序',
        explain: '复制「综测统计」并重命名为「综测降序」，单击智育成绩（D 列）数据格后点击降序。',
      },
    ],
    relatedGuideIds: ['guide-sort'],
    relatedFormulaIds: ['fn-countifs'],
  },
  {
    id: 'q-sch-format-print',
    datasetId: 'orig-scholarship',
    sheetName: '综测统计',
    title: '综测表边框对齐、权重百分比与页眉页脚',
    category: 'format',
    source: 'original',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“综测统计”中完成格式与页面设置：1）为 A2:G10 区域设置所有框线并居中对齐，表头 A2:G2 加粗且填充浅色底纹；2）将权重参数 H3:I3 设置为百分比格式（如 70%、30%）；3）为该表设置自定义页眉（如“信息学院综测统计”）与页脚。',
    rules: [
      { type: 'style_check', sheet: '综测统计', range: 'A2:G2', checkBold: true, checkFill: true, desc: '表头 A2:G2 加粗并填充浅色底纹' },
      { type: 'style_check', sheet: '综测统计', range: 'A2:G10', checkBorder: true, checkAlignCenter: true, desc: 'A2:G10 设置边框与居中对齐' },
      { type: 'num_fmt', sheet: '综测统计', range: 'H3:I3', fmtKind: 'percent', desc: 'H3:I3 设置百分比格式' },
      { type: 'header_footer', sheet: '综测统计', checkHeader: true, checkFooter: true, desc: '设置自定义页眉与页脚' },
    ],
    solutionOps: [
      { op: 'style_range', sheet: '综测统计', range: 'A2:G2', bold: true, alignCenter: true, border: true, fillHex: 'FFE8F0FE' },
      { op: 'style_range', sheet: '综测统计', range: 'A3:G10', alignCenter: true, border: true },
      { op: 'style_range', sheet: '综测统计', range: 'H3:I3', numFmt: '0%' },
      { op: 'add_header_footer', sheet: '综测统计', oddHeader: '&C信息学院综测统计', oddFooter: '&C第 &P 页' },
    ],
    solutionSummary: '表头 A2:G2 加粗填充浅色底纹，A2:G10 加框线居中；H3:I3 设为百分比 0%；页面布局设置页眉页脚。',
    solutionSteps: [
      {
        target: 'A2:G2',
        menuPath: '开始 → 字体 → 加粗 / 填充颜色',
        explain: '选中表头 A2:G2，设置加粗并填充浅色底纹。',
      },
      {
        target: 'A2:G10',
        menuPath: '开始 → 字体 → 所有框线 / 对齐方式 → 居中',
        explain: '为 A2:G10 添加所有框线并设置水平和垂直居中对齐。',
      },
      {
        target: 'H3:I3',
        menuPath: '开始 → 数字（Ctrl+1）→ 百分比',
        explain: '将权重参数 H3:I3 设为百分比格式（小数位数 0，显示如 70%、30%）。',
      },
      {
        target: '页眉和页脚',
        menuPath: '插入 → 文本 → 页眉和页脚',
        explain: '在页眉输入 信息学院综测统计，页脚输入 第 &[页码] 页，完成后切回普通视图。',
      },
    ],
    relatedGuideIds: ['guide-border-fill', 'guide-num-fmt', 'guide-comment-hf'],
    relatedFormulaIds: [],
  },
  {
    id: 'q-sch-chart',
    datasetId: 'orig-scholarship',
    sheetName: '综测统计',
    title: '绘制学生智育与德育成绩对比柱形图',
    category: 'chart',
    source: 'original',
    difficulty: '基础',
    points: 8,
    prompt:
      '在工作表“综测统计”中，按住 Ctrl 选中姓名（B2:B10）与智育、德育成绩（D2:E10），插入一张“簇状柱形图”，并将图表标题修改为“学生智育与德育成绩对比”。',
    rules: [
      {
        type: 'chart_check',
        sheetNameHint: '综测统计',
        chartKind: 'bar',
        titleKeywords: ['成绩'],
        desc: '在“综测统计”插入柱形图且标题含“成绩”',
      },
    ],
    solutionOps: [],
    solutionSummary: '按住 Ctrl 选中 B2:B10 和 D2:E10，插入 → 簇状柱形图，修改标题为“学生智育与德育成绩对比”。',
    solutionSteps: [
      {
        target: 'B2:B10 & D2:E10 图表',
        menuPath: '插入 → 图表 → 二维柱形图（簇状柱形图）',
        explain: '先选姓名 B2:B10，按住 Ctrl 再选 D2:E10，插入簇状柱形图并将标题改为 学生智育与德育成绩对比。',
      },
    ],
    relatedGuideIds: ['guide-chart'],
    relatedFormulaIds: [],
  },

  // ==================== 原创 4：图书馆借阅与逾期统计表（orig-library）====================
  {
    id: 'q-lib-left-if',
    datasetId: 'orig-library',
    sheetName: '借阅记录',
    title: 'LEFT 提取分类号与 IF 判逾期罚金',
    category: 'formula',
    source: 'original',
    difficulty: '基础',
    points: 10,
    prompt:
      '在工作表“借阅记录”中（第3~10行）：1）D 列使用 LEFT 提取 C 列索书号的首字母大类（1个字符）；2）F 列使用 IF 判断是否逾期（借阅天数>30 为“是”，否则“否”）；3）G 列使用 IF 计算应缴罚金：若逾期，按超出 30 天的天数每天 0.5 元计算，未逾期为 0。',
    rules: [
      {
        type: 'formula_range',
        sheet: '借阅记录',
        range: 'D3:D10',
        acceptedFunctions: ['LEFT'],
        expectedValues: ['T', 'F', 'T', 'D', 'T', 'F', 'D', 'O'],
        desc: 'D3:D10 使用 LEFT 提取索书号首字母',
      },
      {
        type: 'formula_range',
        sheet: '借阅记录',
        range: 'F3:F10',
        acceptedFunctions: ['IF'],
        expectedValues: ['是', '否', '是', '否', '否', '是', '是', '否'],
        desc: 'F3:F10 使用 IF 判断是否逾期',
      },
      {
        type: 'formula_range',
        sheet: '借阅记录',
        range: 'G3:G10',
        acceptedFunctions: ['IF', 'MAX'],
        expectedValues: [6, 0, 2.5, 0, 0, 7.5, 1.5, 0],
        desc: 'G3:G10 使用公式计算应缴罚金',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '借阅记录',
        col: 4,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = ['T', 'F', 'T', 'D', 'T', 'F', 'D', 'O'];
          return { formula: `LEFT(C${r},1)`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '借阅记录',
        col: 6,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = ['是', '否', '是', '否', '否', '是', '是', '否'];
          return { formula: `IF(E${r}>30,"是","否")`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '借阅记录',
        col: 7,
        startRow: 3,
        endRow: 10,
        formulaFn: (r) => {
          const vals = [6, 0, 2.5, 0, 0, 7.5, 1.5, 0];
          return { formula: `IF(E${r}>30,(E${r}-30)*0.5,0)`, result: vals[r - 3] };
        },
      },
    ],
    solutionSummary: 'D3 为 =LEFT(C3,1)；F3 为 =IF(E3>30,"是","否")；G3 为 =IF(E3>30,(E3-30)*0.5,0)。',
    solutionSteps: [
      {
        target: 'D3:D10',
        formula: '=LEFT(C3,1)',
        explain: '从索书号 C3 左侧截取第 1 个字符作为大类代码，向下填充至 D10。',
      },
      {
        target: 'F3:F10',
        formula: '=IF(E3>30,"是","否")',
        explain: '判断借阅天数 E3 是否大于 30，大于返回“是”，否则返回“否”，向下填充至 F10。',
      },
      {
        target: 'G3:G10',
        formula: '=IF(E3>30,(E3-30)*0.5,0)',
        explain: '若借阅天数大于 30，按超出天数乘以 0.5 元计算罚金，否则为 0，向下填充至 G10。',
        tip: '也可以写成 =MAX(E3-30,0)*0.5，结果同样精确。',
      },
    ],
    relatedGuideIds: [],
    relatedFormulaIds: ['fn-text-slice', 'fn-if'],
  },
  {
    id: 'q-lib-sumifs-chart',
    datasetId: 'orig-library',
    sheetName: '学院统计',
    title: 'COUNTIFS / SUMIFS 学院逾期汇总与柱形图',
    category: 'chart',
    source: 'original',
    difficulty: '进阶',
    points: 10,
    prompt:
      '在工作表“学院统计”中（第3~5行）：1）B3:B5 使用 COUNTIFS 统计各学院逾期（“是”）的次数；2）C3:C5 使用 SUMIFS 统计各学院逾期罚金总额（须使用绝对引用）；3）以 A2:A5 和 C2:C5 为数据源在当前表插入柱形图，标题包含“逾期罚金”。',
    rules: [
      {
        type: 'formula_range',
        sheet: '学院统计',
        range: 'B3:B5',
        acceptedFunctions: ['COUNTIFS'],
        requireAbsRef: true,
        expectedValues: [2, 1, 1],
        desc: 'B3:B5 使用 COUNTIFS 统计各学院逾期次数',
      },
      {
        type: 'formula_range',
        sheet: '学院统计',
        range: 'C3:C5',
        acceptedFunctions: ['SUMIFS'],
        requireAbsRef: true,
        expectedValues: [8.5, 7.5, 1.5],
        desc: 'C3:C5 使用 SUMIFS 统计各学院逾期罚金总额',
      },
      {
        type: 'chart_check',
        sheetNameHint: '学院统计',
        chartKind: 'bar',
        titleKeywords: ['逾期', '罚金'],
        desc: '在“学院统计”插入柱形图且标题含“逾期罚金”',
      },
    ],
    solutionOps: [
      {
        op: 'set_formula_col',
        sheet: '学院统计',
        col: 2,
        startRow: 3,
        endRow: 5,
        formulaFn: (r) => {
          const vals = [2, 1, 1];
          return { formula: `COUNTIFS(借阅记录!$B$3:$B$10,A${r},借阅记录!$F$3:$F$10,"是")`, result: vals[r - 3] };
        },
      },
      {
        op: 'set_formula_col',
        sheet: '学院统计',
        col: 3,
        startRow: 3,
        endRow: 5,
        formulaFn: (r) => {
          const vals = [8.5, 7.5, 1.5];
          return { formula: `SUMIFS(借阅记录!$G$3:$G$10,借阅记录!$B$3:$B$10,A${r},借阅记录!$F$3:$F$10,"是")`, result: vals[r - 3] };
        },
      },
    ],
    solutionSummary: 'B3 为 =COUNTIFS(借阅记录!$B$3:$B$10,A3,借阅记录!$F$3:$F$10,"是")；C3 为 =SUMIFS(借阅记录!$G$3:$G$10,借阅记录!$B$3:$B$10,A3,借阅记录!$F$3:$F$10,"是")；最后选中 A2:A5 和 C2:C5 插入柱形图，标题设为“各学院逾期罚金统计”。',
    solutionSteps: [
      {
        target: 'B3:B5',
        formula: '=COUNTIFS(借阅记录!$B$3:$B$10,A3,借阅记录!$F$3:$F$10,"是")',
        explain: '按学院 A3 和是否逾期 "是" 跨表多条件计数，向下填充至 B5。',
        tip: '跨表条件区域须加绝对引用 $。',
      },
      {
        target: 'C3:C5',
        formula: '=SUMIFS(借阅记录!$G$3:$G$10,借阅记录!$B$3:$B$10,A3,借阅记录!$F$3:$F$10,"是")',
        explain: '以罚金列 $G$3:$G$10 作为第 1 参数（求和区域），按学院与逾期状态多条件求和，向下填充至 C5。',
        tip: '注意 SUMIFS 第 1 个参数是求和区域，与 SUMIF 的参数顺序相反。',
      },
      {
        target: 'A2:A5 & C2:C5 图表',
        menuPath: '插入 → 图表 → 二维柱形图（簇状柱形图）',
        explain: '先选 A2:A5，按住 Ctrl 再选 C2:C5，在当前表插入柱形图，并将图表标题修改为 各学院逾期罚金统计。',
        tip: '标题中必须包含“逾期”和“罚金”关键词。',
      },
    ],
    relatedGuideIds: ['guide-chart'],
    relatedFormulaIds: ['fn-countifs', 'fn-sumifs'],
  },
  {
    id: 'q-lib-format-valid',
    datasetId: 'orig-library',
    sheetName: '借阅记录',
    title: '借阅表边框、学院下拉验证与逾期条件格式',
    category: 'format',
    source: 'original',
    difficulty: '基础',
    points: 6,
    prompt:
      '在工作表“借阅记录”中完成格式与规范设置：1）为 A2:G10 区域设置所有框线并居中对齐，表头 A2:G2 加粗且填充浅色底纹；2）为学院列 B3:B10 设置下拉列表数据验证，允许值为“计算机学院,经管学院,法学院”；3）为借阅天数 E3:E10 设置条件格式突出显示 >30 天的逾期记录。',
    rules: [
      { type: 'style_check', sheet: '借阅记录', range: 'A2:G2', checkBold: true, checkFill: true, desc: '表头 A2:G2 加粗并填充浅色底纹' },
      { type: 'style_check', sheet: '借阅记录', range: 'A2:G10', checkBorder: true, checkAlignCenter: true, desc: 'A2:G10 设置边框与居中对齐' },
      { type: 'data_validation', sheet: '借阅记录', range: 'B3:B10', expectedKeywords: ['计算机学院', '经管学院', '法学院'], desc: 'B3:B10 设置学院下拉列表验证' },
      { type: 'conditional_format', sheet: '借阅记录', range: 'E3:E10', desc: 'E3:E10 设置借阅天数条件格式' },
    ],
    solutionOps: [
      { op: 'style_range', sheet: '借阅记录', range: 'A2:G2', bold: true, alignCenter: true, border: true, fillHex: 'FFE8F0FE' },
      { op: 'style_range', sheet: '借阅记录', range: 'A3:G10', alignCenter: true, border: true },
      { op: 'add_validation_list', sheet: '借阅记录', range: 'B3:B10', formulae: ['"计算机学院,经管学院,法学院"'] },
      { op: 'add_cond_format', sheet: '借阅记录', ref: 'E3:E10', ruleDesc: '>30 突出显示' },
    ],
    solutionSummary: '表头 A2:G2 加粗填充浅色底纹，A2:G10 加框线居中；B3:B10 数据验证允许序列 计算机学院,经管学院,法学院；E3:E10 条件格式 >30。',
    solutionSteps: [
      {
        target: 'A2:G2',
        menuPath: '开始 → 字体 → 加粗 / 填充颜色',
        explain: '选中表头 A2:G2，设置加粗并填充浅色底纹。',
      },
      {
        target: 'A2:G10',
        menuPath: '开始 → 字体 → 所有框线 / 对齐方式 → 居中',
        explain: '为 A2:G10 添加所有框线，并设置水平和垂直居中对齐。',
      },
      {
        target: 'B3:B10',
        menuPath: '数据 → 数据工具 → 数据验证',
        explain: '选中学院列 B3:B10，允许选择「序列」，来源输入 计算机学院,经管学院,法学院。',
        tip: '必须使用英文半角逗号分隔选项。',
      },
      {
        target: 'E3:E10',
        menuPath: '开始 → 样式 → 条件格式 → 突出显示单元格规则 → 大于',
        explain: '选中借阅天数 E3:E10，设置大于 30 的突出显示规则。',
      },
    ],
    relatedGuideIds: ['guide-border-fill', 'guide-data-validation', 'guide-cond-format'],
    relatedFormulaIds: [],
  },
];
