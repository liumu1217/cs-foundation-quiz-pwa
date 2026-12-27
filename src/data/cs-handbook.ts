import type { Category } from '../types/quiz';

export interface HandbookPoint {
  label: string;
  /** 正文描述；若包含 maskTarget，背诵遮罩模式下会精准挖空该词 */
  detail: string;
  maskTarget?: string;
}

export interface HandbookCompareTable {
  headers: string[];
  rows: string[][];
}

export interface HandbookTopicCard {
  id: string;
  title: string;
  subtitle: string;
  tags: string[];
  points: HandbookPoint[];
  compareTable?: HandbookCompareTable;
  mnemonic?: string;
  pitfalls?: string[];
}

export interface HandbookModule {
  category: Category;
  shortTitle: string;
  summary: string;
  cards: HandbookTopicCard[];
}

export const CS_HANDBOOK: HandbookModule[] = [
  // ==================== 1. 计算机系统基础 ====================
  {
    category: '计算机系统基础',
    shortTitle: '系统基础',
    summary: '发展史与体系结构 · 进制与原反补码 · 编码与存储 · 软硬件组成',
    cards: [
      {
        id: 'sys-history',
        title: '发展史、分类与冯·诺依曼体系',
        subtitle: 'ENIAC · 四代器件演变 · 存储程序控制',
        tags: ['必考', '概念'],
        points: [
          { label: '第一台电子计算机', detail: '1946 年美国宾夕法尼亚大学研制的 ENIAC（十进制、主要用途为弹道科学计算）。', maskTarget: 'ENIAC' },
          { label: '四代电子器件演变', detail: '第一代电子管 → 第二代晶体管 → 第三代中小规模集成电路 → 第四代超大规模集成电路。', maskTarget: '电子管 → 晶体管 → 集成电路 → 超大规模集成电路' },
          { label: '冯·诺依曼核心思想', detail: '采用二进制；“存储程序与程序控制”；硬件由五大部件组成（运算器、控制器、存储器、输入设备、输出设备）。', maskTarget: '存储程序' },
          { label: '最早应用领域', detail: '科学计算（数值计算）是计算机最早、最基础的应用领域；目前应用最广泛的是信息处理（数据处理）。', maskTarget: '科学计算' },
        ],
        mnemonic: '口诀：一管二晶三集成，四大超集到如今；冯氏核心二进制，存储程序五大件。',
        pitfalls: ['ENIAC 虽是第一台电子计算机，但尚未采用“存储程序”原理；第一台按冯·诺依曼思想制造的是 EDVAC。'],
      },
      {
        id: 'sys-radix',
        title: '进制转换与原码/反码/补码',
        subtitle: 'R 进制互转 · 8 位有符号数范围',
        tags: ['高频计算', '易错'],
        points: [
          { label: '十进制转 R 进制', detail: '整数部分“除 R 取余，逆序排列”；小数部分“乘 R 取整，顺序排列”。', maskTarget: '除 R 取余，逆序排列' },
          { label: '二/八/十六进制互转', detail: '3 位二进制 = 1 位八进制（421 权值）；4 位二进制 = 1 位十六进制（8421 权值）。', maskTarget: '3 位 / 4 位' },
          { label: '正数三码合一', detail: '正数的原码、反码、补码完全相同；负数反码=原码除符号位按位取反，补码=反码+1。', maskTarget: '反码+1' },
          { label: '8 位补码表示范围', detail: '8 位带符号整数补码范围为 -128 ~ +127（其中 -128 的补码为 10000000）。', maskTarget: '-128 ~ +127' },
        ],
        compareTable: {
          headers: ['码制', '0 的表示（8位）', '表示范围（8位）', '核心用途'],
          rows: [
            ['原码', '+0(00000000) / -0(10000000) 两种', '-127 ~ +127', '直观理解真值'],
            ['反码', '+0(00000000) / -0(11111111) 两种', '-127 ~ +127', '原码转补码桥梁'],
            ['补码', '唯一 (00000000)', '-128 ~ +127', '计算机内部减法转加法'],
          ],
        },
        mnemonic: '口诀：正数三码都一样，负数反码符号留；补码再加一，八位负到一百二八。',
      },
      {
        id: 'sys-encoding',
        title: 'ASCII 码、汉字编码与存储单位',
        subtitle: '字符大小比较 · 国标/机内/字形码 · B/KB/MB',
        tags: ['必考数值', '高频'],
        points: [
          { label: '标准 ASCII 码位数', detail: '采用 7 位二进制编码，共 128 个字符，占用 1 个字节（最高位为 0）。', maskTarget: '7 位 / 128 个' },
          { label: '常用 ASCII 码值', detail: '空格(32) < 数字 "0"(48) < 大写 "A"(65) < 小写 "a"(97)，大小写字母相差 32。', maskTarget: '48 / 65 / 97' },
          { label: '汉字编码转换链', detail: '输入码（外码）→ 国标码（最高位为0）→ 机内码（国标码+8080H，两字节最高位均为1）→ 字形码（点阵用于显示/打印）。', maskTarget: '机内码' },
          { label: '存储单位换算', detail: '1 Byte = 8 bit；1 KB = 1024 B；1 MB = 1024 KB；1 GB = 1024 MB；1 TB = 1024 GB。', maskTarget: '1024' },
          { label: '字长与字形点阵计算', detail: '24×24 点阵汉字占用字节数 = 24 × 24 ÷ 8 = 72 字节。', maskTarget: '72 字节' },
        ],
        mnemonic: '口诀：空三二、零四八，大A六五、小a九七；数<大<小记心里，点阵除八变字节。',
        pitfalls: ['注意区分 bit（位，小写 b，网络速率常用 bps）和 Byte（字节，大写 B，存储容量单位），1B = 8b。'],
      },
      {
        id: 'sys-hardware',
        title: 'CPU、存储器（RAM/ROM/Cache）与总线',
        subtitle: '主机组成 · 速度金字塔 · 性能指标',
        tags: ['核心对比'],
        points: [
          { label: 'CPU 内部组成', detail: '运算器（算术逻辑运算）+ 控制器（取指译码发控制信号）+ 寄存器。', maskTarget: '运算器 + 控制器' },
          { label: '主机定义', detail: '主机 = CPU + 内存储器（不含硬盘、显示器等外部设备）。', maskTarget: 'CPU + 内存储器' },
          { label: '存取速度排序', detail: '寄存器 > Cache（高速缓存）> 内存（RAM）> 外存（SSD/机械硬盘/光盘）。', maskTarget: 'Cache > 内存 > 外存' },
          { label: '系统总线三分类', detail: '数据总线（双向，决定字长）、地址总线（单向，决定最大寻址空间 2^n）、控制总线。', maskTarget: '数据、地址、控制' },
        ],
        compareTable: {
          headers: ['存储器', '断电数据', '读写特性', '典型作用'],
          rows: [
            ['RAM（随机存储器）', '丢失（易失）', '可随机读写', '运行中的程序与数据'],
            ['ROM（只读存储器）', '不丢失（非易失）', '正常只读', '存放 BIOS 启动程序'],
            ['Cache（高速缓存）', '丢失', '极高速 SRAM', '缓解 CPU 与内存速度矛盾'],
          ],
        },
        pitfalls: ['外存（硬盘/U盘）中的程序必须先调入内存（RAM），才能被 CPU 直接执行。'],
      },
      {
        id: 'sys-software',
        title: '软件系统、语言翻译与病毒特征',
        subtitle: '系统软件 vs 应用软件 · 编译/解释 · 病毒防护',
        tags: ['概念辨析'],
        points: [
          { label: '系统软件代表', detail: '操作系统（最核心）、数据库管理系统（DBMS）、语言处理程序（编译/解释器）、设备驱动程序。', maskTarget: '操作系统' },
          { label: '高级语言翻译方式', detail: '编译方式生成目标程序（如 C/C++），执行快；解释方式边翻译边执行（如 Python/JS），不生成独立目标文件。', maskTarget: '编译 / 解释' },
          { label: '计算机病毒本质', detail: '人为编制的具有破坏性的计算机程序（并非生物病原体或硬件故障）。', maskTarget: '破坏性程序' },
          { label: '病毒五大特征', detail: '传染性（最基本特征）、潜伏性、隐蔽性、破坏性、寄生性（可执行性）。', maskTarget: '传染性' },
        ],
        pitfalls: ['杀毒软件总是滞后于新病毒出现，不能 100% 查杀所有未知病毒；格式化硬盘可以清除引导区外大多数病毒，但也会清空数据。'],
      },
    ],
  },

  // ==================== 2. Windows 操作系统 ====================
  {
    category: 'Windows 操作系统',
    shortTitle: 'Windows',
    summary: 'OS 职能 · 文件命名与通配符 · 剪贴板与回收站 · 高频快捷键',
    cards: [
      {
        id: 'win-os',
        title: '操作系统核心职能与桌面概念',
        subtitle: '五大管理 · 快捷方式 · 剪贴板/回收站',
        tags: ['概念必考'],
        points: [
          { label: 'OS 五大管理功能', detail: '处理器（进程）管理、存储管理、设备管理、文件管理、作业管理。', maskTarget: '处理器、存储、设备、文件、作业' },
          { label: '快捷方式本质', detail: '是指向原程序的指针文件（扩展名 .lnk）；删除快捷方式不会删除原程序本身。', maskTarget: '不会删除原程序' },
          { label: '剪贴板特性', detail: '位于内存（RAM）中的临时中转区，断电或关机后内容清空；保留最近一次复制/剪切内容。', maskTarget: '内存' },
          { label: '回收站特性', detail: '是硬盘上的一块存储区域；U 盘/移动硬盘删除及 Shift+Delete 删除的文件不进回收站。', maskTarget: '硬盘' },
        ],
        compareTable: {
          headers: ['中转区', '物理位置', '断电是否丢失', '特别注意'],
          rows: [
            ['剪贴板', '内存（RAM）', '丢失', 'Ctrl+C/X 覆盖上次内容'],
            ['回收站', '本地硬盘', '不丢失', 'U盘删除、Shift+Del 均不进回收站'],
          ],
        },
      },
      {
        id: 'win-file',
        title: '文件命名规则、通配符与路径',
        subtitle: '非法字符 · * 与 ? · 同盘移动 vs 跨盘复制',
        tags: ['高频易错'],
        points: [
          { label: '9 个文件名禁用字符', detail: '文件名中不能包含：\\  /  :  *  ?  "  <  >  | （共 9 个英文字符）。', maskTarget: '\\ / : * ? " < > |' },
          { label: '通配符区别', detail: '星号 * 代表任意多个（0个或多个）任意字符；问号 ? 代表 1 个任意字符。', maskTarget: '* 任意多个 / ? 一个' },
          { label: '同目录命名规则', detail: '同一文件夹下不能有完全重名（主名+扩展名均相同）的文件；Windows 文件名不区分大小写。', maskTarget: '不区分大小写' },
          { label: '鼠标左键拖拽规律', detail: '同盘拖拽 = 移动（Ctrl+拖拽=复制）；跨盘拖拽 = 复制（Shift+拖拽=移动）。', maskTarget: '同盘移动、跨盘复制' },
        ],
        mnemonic: '口诀：同盘拖是搬家（移动），跨盘拖是克隆（复制）；按住 Ctrl 必复制，按住 Shift 必移动。',
        pitfalls: ['文件扩展名（后缀）决定了文件的类型及默认打开方式；修改扩展名可能导致文件无法正常打开。'],
      },
      {
        id: 'win-shortcuts',
        title: 'Windows 高频快捷键与文件选择',
        subtitle: '连续/不连续选择 · 截图 · 任务管理器',
        tags: ['必背快捷键'],
        points: [
          { label: '连续与不连续多选', detail: '连续选择：点首项按住 Shift 点尾项；不连续选择：按住 Ctrl 逐个点击；全选：Ctrl+A。', maskTarget: 'Shift 连续 / Ctrl 不连续' },
          { label: '彻底删除快捷键', detail: 'Shift + Delete 直接彻底删除，不经过回收站。', maskTarget: 'Shift + Delete' },
          { label: '任务管理器', detail: 'Ctrl + Shift + Esc（直接打开）或 Ctrl + Alt + Delete。', maskTarget: 'Ctrl + Shift + Esc' },
          { label: '截屏快捷键', detail: 'PrintScreen 截取整个屏幕到剪贴板；Alt + PrintScreen 截取当前活动窗口。', maskTarget: 'Alt + PrintScreen' },
        ],
        compareTable: {
          headers: ['快捷键', '功能说明'],
          rows: [
            ['Win + D / Win + M', '显示桌面 / 最小化所有窗口'],
            ['Alt + Tab / Win + Tab', '切换当前运行窗口 / 任务视图'],
            ['Alt + F4', '关闭当前活动窗口或退出程序'],
            ['F2', '重命名选中的文件或文件夹'],
            ['Win + E / Win + L', '打开文件资源管理器 / 锁定计算机'],
          ],
        },
      },
    ],
  },

  // ==================== 3. Word 文字处理 ====================
  {
    category: 'Word 文字处理',
    shortTitle: 'Word',
    summary: '视图模式 · 格式与排版 · 分页分节与目录 · 邮件合并与快捷键',
    cards: [
      {
        id: 'word-views',
        title: 'Word 视图模式与基础编辑',
        subtitle: '页面/大纲/Web · 选定区操作 · 撤销恢复',
        tags: ['高频'],
        points: [
          { label: '默认与常用视图', detail: '页面视图（所见即所得，能看到页眉页脚和分栏）；大纲视图（适合折叠调整长文档结构与标题级别）。', maskTarget: '页面视图 / 大纲视图' },
          { label: '左侧选定栏鼠标操作', detail: '单击选一行，双击选一段，三击（或 Ctrl+单击）选全文。', maskTarget: '单行、双段、三全' },
          { label: '格式刷用法', detail: '单击格式刷仅能刷一次；双击格式刷可连续多次使用，按 Esc 退出。', maskTarget: '双击连续使用' },
          { label: '查找与替换', detail: 'Ctrl + F 查找，Ctrl + H 替换（支持替换字体/颜色等格式，也支持通配符）。', maskTarget: 'Ctrl + H' },
        ],
        mnemonic: '口诀：选定栏里左键点，一下一行两下段，三下全篇都选完；格式刷双击用不断。',
      },
      {
        id: 'word-layout',
        title: '排版核心：分节符、页眉页脚与目录',
        subtitle: '奇偶页不同 · 样式与自动目录 · 邮件合并',
        tags: ['重难点'],
        points: [
          { label: '不同页面设不同页眉', detail: '必须先插入“分节符（下一页）”，再取消页眉页脚工具中的“链接到前一节”，才能独立修改。', maskTarget: '分节符 + 取消链接到前一节' },
          { label: '自动生成目录前提', detail: '必须先为各级标题应用“标题 1 / 标题 2...”内置样式（或大纲级别），再点击「引用 → 目录」。', maskTarget: '标题样式' },
          { label: '分页与换行快捷键', detail: 'Ctrl + Enter 插入硬分页符；Shift + Enter 插入软回车（不产生新段落）。', maskTarget: 'Ctrl + Enter' },
          { label: '邮件合并两要素', detail: '主文档（固定格式信函/证书模板）+ 数据源（Excel/Word 表格名单），用于批量生成通知书。', maskTarget: '主文档 + 数据源' },
        ],
        pitfalls: ['“页面边框”作用于整页，“字符/段落边框”作用于选中文字或段落；修订模式下删改会留痕，需“接受/拒绝修订”才会定稿。'],
      },
      {
        id: 'word-shortcuts',
        title: 'Word 高频快捷键与表格考点',
        subtitle: '对齐/缩进 · 表格 Tab · 居中方式',
        tags: ['必背快捷键'],
        points: [
          { label: '文字环绕方式', detail: '插入图片默认为“嵌入型”（像大字符一样占行），改为“四周型/紧密型”后可自由拖动文字环绕。', maskTarget: '嵌入型' },
          { label: '表格中 Tab 键', detail: '按 Tab 跳至下一单元格；在表格最后一个单元格按 Tab 会自动新增一行。', maskTarget: '新增一行' },
        ],
        compareTable: {
          headers: ['快捷键', '功能', '易混区分'],
          rows: [
            ['Ctrl + B / I / U', '加粗 / 斜体 / 下划线', '字形三剑客'],
            ['Ctrl + E / L / R / J', '居中 / 左对齐 / 右对齐 / 两端对齐', '注意居中是 E 不是 C'],
            ['Ctrl + ] / Ctrl + [', '增大 1 磅字号 / 减小 1 磅字号', '微调字号'],
            ['Ctrl + Z / Ctrl + Y', '撤销 / 恢复（重复）', '通用编辑键'],
          ],
        },
      },
    ],
  },

  // ==================== 4. Excel 电子表格 ====================
  {
    category: 'Excel 电子表格',
    shortTitle: 'Excel',
    summary: '工作簿结构与数据类型 · 单元格引用 · 公式与错误值 · 数据分析',
    cards: [
      {
        id: 'xl-basics',
        title: '工作簿结构与数据输入规范',
        subtitle: '工作表数量 · 文本前缀 · 对齐默认规则',
        tags: ['高频细节'],
        points: [
          { label: '包含关系与扩展名', detail: '工作簿(.xlsx) > 工作表(默认Sheet1) > 单元格；行号用数字(1~1048576)，列标用字母(A~XFD)。', maskTarget: '.xlsx' },
          { label: '默认对齐规则', detail: '文本默认左对齐；数值/日期/时间默认右对齐；逻辑值(TRUE/FALSE)与错误值默认居中对齐。', maskTarget: '文左、数右、逻错中' },
          { label: '纯数字作文本输入', detail: '输入身份证号、001 学号时，先输入英文单引号 `\'`（如 `\'001`），或先将单元格格式设为文本。', maskTarget: '英文单引号 \'' },
          { label: '日期与分数输入', detail: '日期用 `/` 或 `-` 分隔；输入分数 1/3 应输 `0 1/3`（否则会变成 1月3日）；单元格内强制换行按 Alt+Enter。', maskTarget: 'Alt + Enter' },
        ],
        mnemonic: '口诀：文本靠左数字右，逻辑错误站中间；数字变文本加单引，格内换行 Alt+Enter。',
      },
      {
        id: 'xl-refs',
        title: '绝对引用、相对引用与公式错误值',
        subtitle: '$ 符号锁定 · 5 大常见 # 错误含义',
        tags: ['必考', '易错'],
        points: [
          { label: '三种引用及切换键', detail: 'A1 相对引用、$A$1 绝对引用、$A1/A$1 混合引用；编辑栏按 F4 键可循环切换引用方式。', maskTarget: 'F4' },
          { label: '公式输入铁律', detail: '所有公式和函数必须以英文等号 `=` 开头；单元格中显示计算结果，编辑栏显示公式本身。', maskTarget: '=' },
          { label: '跨表与跨簿引用', detail: '同工作簿跨表：`Sheet2!A1`；表名含空格/特殊符加单引号：`\'1.成绩单\'!A1`。', maskTarget: '!' },
        ],
        compareTable: {
          headers: ['错误值', '真正含义（原因）'],
          rows: [
            ['####', '列宽不够（或日期为负值），拉宽列即可显示'],
            ['#DIV/0!', '除数为 0 或引用了空白单元格作除数'],
            ['#VALUE!', '参数或操作数类型错误（如文本参与算术加减）'],
            ['#NAME?', '函数名拼写错误，或公式中的文本未加英文双引号'],
            ['#REF!', '单元格引用无效（通常因原引用行/列被删除）'],
            ['#N/A', 'VLOOKUP 等查找函数找不到匹配值'],
          ],
        },
      },
      {
        id: 'xl-functions',
        title: '高频函数速记与分类汇总铁律',
        subtitle: 'COUNT/COUNTA · RANK · VLOOKUP · 分类汇总',
        tags: ['核心考点'],
        points: [
          { label: 'COUNT vs COUNTA', detail: 'COUNT 仅统计数值单元格个数；COUNTA 统计所有非空单元格个数；COUNTIF 按单条件计数。', maskTarget: 'COUNT 数值 / COUNTA 非空' },
          { label: 'RANK 排名函数', detail: '=RANK(数值, $区域$, 0) 中第3参数为 0 或省略表降序（高分第一），非0表升序。', maskTarget: '0 或省略为降序' },
          { label: 'VLOOKUP 四参数', detail: '=VLOOKUP(找谁, 区域首列含它, 第几列, 0精确/1模糊)；查找值必须位于查找区域第一列。', maskTarget: '第一列 / 0精确' },
          { label: '分类汇总前提', detail: '执行「分类汇总」前必须先按分类字段排序，否则同组记录会被拆散成多段汇总。', maskTarget: '先排序' },
        ],
        pitfalls: ['通配符 `?` 和 `*` 在自动筛选/COUNTIF 中必须使用英文半角符号；保护工作表前需先设置要允许编辑的单元格为非“锁定”。'],
      },
    ],
  },

  // ==================== 5. PowerPoint 演示文稿 ====================
  {
    category: 'PowerPoint 演示文稿',
    shortTitle: 'PPT',
    summary: '母版与版式 · 视图模式 · 切换与动画 · 放映控制',
    cards: [
      {
        id: 'ppt-master',
        title: '视图、母版与版式统一控制',
        subtitle: '.pptx · 幻灯片浏览视图 · 幻灯片母版',
        tags: ['核心概念'],
        points: [
          { label: 'PPT 默认扩展名', detail: '常规演示文稿扩展名为 `.pptx`；直接放映格式为 `.ppsx`。', maskTarget: '.pptx' },
          { label: '全局统一风格', detail: '想让每页幻灯片都自动出现统一 Logo、背景、页脚或字体，必须修改「幻灯片母版」。', maskTarget: '幻灯片母版' },
          { label: '幻灯片浏览视图', detail: '以缩略图平铺所有幻灯片，最适合整体调整幻灯片顺序、删除/复制与设置页面切换。', maskTarget: '幻灯片浏览视图' },
          { label: '背景全部应用', detail: '在“设置背景格式”中点「全部应用」可快速将背景用到所有幻灯片。', maskTarget: '全部应用' },
        ],
        pitfalls: ['母版中的更改会影响所有使用该版式的幻灯片，但在普通视图单独修改过的对象会覆盖母版样式。'],
      },
      {
        id: 'ppt-show',
        title: '动画、切换与放映快捷键',
        subtitle: 'F5 vs Shift+F5 · 切换 vs 动画 · 三种放映方式',
        tags: ['必背快捷键'],
        points: [
          { label: '切换 vs 动画区别', detail: '「切换」针对整张幻灯片翻页时的过渡效果；「动画」针对单页内的文字、图片等具体对象。', maskTarget: '切换对页 / 动画对对象' },
          { label: '两种放映快捷键', detail: 'F5 从头（第1页）开始放映；Shift + F5 从当前幻灯片开始放映；Esc 退出放映。', maskTarget: 'F5 / Shift+F5 / Esc' },
          { label: '三种放映方式', detail: '演讲者放映（全屏）、观众自行浏览（窗口）、在展台浏览（全屏自动循环，常用于无人展示）。', maskTarget: '在展台浏览' },
        ],
        compareTable: {
          headers: ['操作/快捷键', '效果'],
          rows: [
            ['F5', '从第 1 张幻灯片开始放映'],
            ['Shift + F5', '从当前选中幻灯片开始放映'],
            ['Esc', '结束幻灯片放映'],
            ['Ctrl + M', '在当前位置插入一张新幻灯片（注意是 M 不是 N）'],
            ['B / W（放映时）', '黑屏 / 白屏暂停画面（再按一次恢复）'],
          ],
        },
      },
    ],
  },

  // ==================== 6. 计算机网络与 Internet ====================
  {
    category: '计算机网络与 Internet',
    shortTitle: '网络与安全',
    summary: '分类与拓扑 · OSI与TCP/IP模型 · 协议端口 · IP与DNS · 信息安全',
    cards: [
      {
        id: 'net-topo',
        title: '网络分类、拓扑结构与传输介质',
        subtitle: 'LAN/MAN/WAN · 星型拓扑 · 光纤双绞线',
        tags: ['基础必考'],
        points: [
          { label: '按覆盖范围分类', detail: '局域网（LAN，校园/企业）、城域网（MAN）、广域网（WAN，Internet 是最大广域网）。', maskTarget: 'LAN / MAN / WAN' },
          { label: '最常用拓扑：星型', detail: '以交换机/集线器为中心节点；单条线路故障不影响其他节点，但中心节点故障全网瘫痪。', maskTarget: '星型拓扑' },
          { label: '传输介质对比', detail: '光纤抗电磁干扰最强、传输距离最远、带宽最高（光信号）；双绞线（网线）最常用于局域网接入。', maskTarget: '光纤' },
          { label: '网络三要素', detail: '协议三要素：语法（格式）、语义（含义）、同步/时序（顺序）。', maskTarget: '语法、语义、时序' },
        ],
      },
      {
        id: 'net-osi-ports',
        title: 'OSI 七层模型、TCP/IP 与高频端口',
        subtitle: '物理到应用 · 路由/交换机层 · 常见协议端口',
        tags: ['高频重点'],
        points: [
          { label: '核心网络设备层级', detail: '中继器/集线器在物理层；交换机/网桥在数据链路层；路由器在网络层。', maskTarget: '交换机二层 / 路由器三层' },
          { label: '传输层双协议', detail: 'TCP（面向连接、可靠传输，如网页/文件）；UDP（无连接、快但不可靠，如语音/视频直播）。', maskTarget: 'TCP 可靠 / UDP 无连接' },
          { label: '协议与端口对照', detail: 'HTTP(80)、HTTPS(443)、FTP(20数据/21控制)、SMTP发邮件(25)、POP3收邮件(110)、DNS(53)。', maskTarget: '80 / 443 / 21 / 25 / 110 / 53' },
        ],
        compareTable: {
          headers: ['OSI 七层（自底向上）', 'TCP/IP 四层', '典型数据单元', '代表设备/协议'],
          rows: [
            ['1.物理层', '网络接口层', '比特 (Bit)', '集线器、网线、光纤'],
            ['2.数据链路层', '网络接口层', '帧 (Frame)', '交换机、网卡(MAC地址)'],
            ['3.网络层', '网际层 (IP)', '分组 / 数据包 (Packet)', '路由器、IP、ICMP(Ping)'],
            ['4.传输层', '传输层', '报文段 (Segment)', 'TCP、UDP'],
            ['5~7.会话/表示/应用层', '应用层', '报文', 'HTTP、FTP、DNS、SMTP'],
          ],
        },
        mnemonic: '口诀：物链网传会表应（自底向上），比特帧包段报文；集线一、交换二、路由三。',
      },
      {
        id: 'net-ip-dns',
        title: 'IPv4 地址分类、域名 DNS 与 URL',
        subtitle: '32 位 IP · A/B/C 类首字节 · 域名层级',
        tags: ['必考数值'],
        points: [
          { label: 'IPv4 vs IPv6 位数', detail: 'IPv4 为 32 位（4 字节，点分十进制，每段 0~255）；IPv6 为 128 位（冒分十六进制）。', maskTarget: '32 位 / 128 位' },
          { label: 'DNS 域名系统作用', detail: '将好记的域名（如 www.baidu.com）解析为计算机识别的 IP 地址。', maskTarget: '域名解析为 IP 地址' },
          { label: 'URL 标准格式', detail: '协议://主机域名[:端口]/路径/文件名（如 https://www.example.com/index.html）。', maskTarget: '协议://域名/路径' },
          { label: '常用域名后缀', detail: '.com 商业机构、.edu 教育机构、.gov 政府部门、.org 非营利组织、.cn 中国国家域名。', maskTarget: '.edu / .gov / .cn' },
        ],
        compareTable: {
          headers: ['IP 类别', '第 1 字节范围', '默认子网掩码', '典型适用规模'],
          rows: [
            ['A 类', '1 ~ 126（127 为本地环回测试）', '255.0.0.0', '超大型网络'],
            ['B 类', '128 ~ 191', '255.255.0.0', '中型网络（高校常用）'],
            ['C 类', '192 ~ 223', '255.255.255.0', '小型局域网（如 192.168.x.x）'],
          ],
        },
        pitfalls: ['127.0.0.1 是本地环回地址（用于测试本机 TCP/IP 协议栈），不分配给普通主机作公网 IP；IPv4 每段数字绝不能超过 255。'],
      },
      {
        id: 'net-security',
        title: '网络安全、防火墙与加密基础',
        subtitle: '防火墙职责 · 对称/非对称加密 · CIA 三要素',
        tags: ['安全考点'],
        points: [
          { label: '信息安全 CIA 三要素', detail: '机密性（防窃听）、完整性（防篡改）、可用性（随时正常访问）。', maskTarget: '机密性、完整性、可用性' },
          { label: '防火墙作用', detail: '隔离内网与外网，按安全策略过滤进出数据包（防外部非法入侵，但无法防内网U盘带毒）。', maskTarget: '过滤数据包/防非法访问' },
          { label: '对称 vs 非对称加密', detail: '对称加密（如 AES/DES）加解密用同一把密钥；非对称加密（如 RSA）公钥加密、私钥解密（或私钥签名）。', maskTarget: '同一密钥 / 公钥+私钥' },
          { label: '数字签名目的', detail: '保证信息发送者的身份真实性（不可抵赖性）与报文完整性。', maskTarget: '不可抵赖性' },
        ],
      },
    ],
  },
  // ==================== 7. 人工智能通识 ====================
  {
    category: '人工智能通识',
    shortTitle: 'AI 通识',
    summary: 'AI 发展与三大学派 · 机器学习与深度学习 · 大语言模型与伦理安全',
    cards: [
      {
        id: 'ai-foundations',
        title: '人工智能起源、流派与三要素',
        subtitle: '达特茅斯会议 · 图灵测试 · 算力/算法/数据',
        tags: ['必考', '概念'],
        points: [
          { label: 'AI 诞生标志', detail: '1956 年夏季的达特茅斯会议（Dartmouth Conference）正式提出“人工智能（Artificial Intelligence）”术语，标志着 AI 学科诞生。', maskTarget: '1956 年达特茅斯会议' },
          { label: '图灵测试（Turing Test）', detail: '由艾伦·图灵于 1950 年提出，用于判断一台机器是否具备与人类相当的智能（在隔绝状态下让测试者无法区分机器与真人）。', maskTarget: '图灵测试' },
          { label: '现代 AI 三大核心要素', detail: '算力（GPU/TPU 芯片等硬件基础）、算法（模型架构与训练方法）、数据（高质量标注与海量语料）。', maskTarget: '算力、算法、数据' },
          { label: '弱 AI 与强 AI', detail: '弱人工智能（专用 AI）仅擅长特定任务（如人脸识别、AlphaGo）；强人工智能（通用 AI/AGI）具备与人类相当的全面认知与推理能力，目前尚未完全实现。', maskTarget: '弱人工智能 / 强人工智能' },
        ],
        compareTable: {
          headers: ['AI 三大学派', '核心思想', '典型代表'],
          rows: [
            ['符号主义（逻辑学派）', '用符号规则和逻辑推理模拟人类智能', '专家系统、知识图谱'],
            ['连接主义（仿生学派）', '模仿人脑神经元连接结构进行并行学习', '人工神经网络、深度学习'],
            ['行为主义（控制论学派）', '通过与环境交互试错和奖励反馈演化智能', '强化学习、机器人控制'],
          ],
        },
        mnemonic: '口诀：五六达特茅斯生，五零图灵测智能；算力算法加数据，符号连接行为三学派。',
      },
      {
        id: 'ai-ml-dl',
        title: '机器学习与深度学习核心概念',
        subtitle: '监督/无监督/强化学习 · 神经网络 · CNN/RNN/Transformer',
        tags: ['高频对比', '核心'],
        points: [
          { label: '机器学习三大范式', detail: '监督学习（有标签，做分类/回归）、无监督学习（无标签，做聚类/降维）、强化学习（与环境交互获取奖励最大化）。', maskTarget: '监督 / 无监督 / 强化学习' },
          { label: '过拟合与欠拟合', detail: '过拟合指模型在训练集表现极好但测试集（新数据）泛化能力差；欠拟合指模型过于简单，连训练规律都未能学到。', maskTarget: '过拟合' },
          { label: '常用神经网络架构', detail: 'CNN（卷积神经网络）擅长图像/视觉处理；RNN 擅长序列数据；Transformer 基于自注意力机制（Self-Attention），是现代大模型基石。', maskTarget: 'CNN / Transformer' },
        ],
        compareTable: {
          headers: ['学习方式', '训练数据特征', '典型任务', '代表应用'],
          rows: [
            ['监督学习', '带人工标注的标签', '分类、回归', '垃圾邮件识别、房价预测'],
            ['无监督学习', '无标签原始数据', '聚类、降维', '客户分群、异常检测'],
            ['强化学习', '环境状态与奖惩信号', '序列决策', 'AlphaGo、自动驾驶策略'],
          ],
        },
        pitfalls: ['深度学习（Deep Learning）是机器学习（Machine Learning）的子集，而机器学习又是人工智能（AI）的子集：AI ⊃ 机器学习 ⊃ 深度学习。'],
      },
      {
        id: 'ai-llm-ethics',
        title: '大语言模型（LLM）、AIGC 与伦理安全',
        subtitle: 'Token · 预训练/微调 · RAG · 幻觉 · 深度伪造',
        tags: ['26级热点', '安全'],
        points: [
          { label: '大语言模型与 Token', detail: 'LLM 通过“海量无标注文本预训练 + 指令微调”获得能力，输入文本被切分为最小处理单元 Token（词元）进行概率预测。', maskTarget: 'Token（词元）' },
          { label: 'Prompt 与 RAG', detail: '提示词工程（Prompt）通过优化提问方式引导模型输出；检索增强生成（RAG）先检索外部权威知识库再生成回答，可有效降低错误。', maskTarget: 'RAG（检索增强生成）' },
          { label: '大模型“幻觉”（Hallucination）', detail: '指大模型一本正经地编造不存在的事实、引用或数据，因此在严肃科研与法律医疗场景必须人工核验。', maskTarget: '幻觉' },
          { label: 'AI 伦理与安全风险', detail: '包括深度伪造（Deepfake）换脸诈骗、训练数据带来的算法偏见与隐私泄露，以及学术不端（直接代写论文未加核查与声明）。', maskTarget: '深度伪造 / 算法偏见' },
        ],
        mnemonic: '口诀：词元预测有幻觉，外挂知识靠 RAG；提示工程控输出，伪造偏见守底线。',
      },
    ],
  },
];
