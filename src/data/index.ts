import type { Question, BankStats } from '../types/quiz';
import sysBasic1 from './modules/sys-basic-1.json';
import sysBasic2 from './modules/sys-basic-2.json';
import windowsData from './modules/windows.json';
import wordData from './modules/word.json';
import excelData from './modules/excel.json';
import pptData from './modules/ppt.json';
import networkData from './modules/network.json';
import keyFocus26 from './modules/key-focus-26.json';
import keyFocusOverrides from './key-focus-overrides.json';
import statsData from './stats.json';

const OVERRIDES = keyFocusOverrides as Record<string, string>;

const BASE_QUESTIONS: Question[] = [
  ...(sysBasic1 as Question[]),
  ...(sysBasic2 as Question[]),
  ...(windowsData as Question[]),
  ...(wordData as Question[]),
  ...(excelData as Question[]),
  ...(pptData as Question[]),
  ...(networkData as Question[]),
].map((q) =>
  OVERRIDES[q.id]
    ? { ...q, isKeyFocus: true, sourceTag: OVERRIDES[q.id] }
    : q
);

export const ALL_QUESTIONS: Question[] = [
  ...BASE_QUESTIONS,
  ...(keyFocus26 as Question[]),
];

export const BANK_STATS: BankStats = statsData as BankStats;

export const CATEGORIES = [
  '计算机系统基础',
  'Windows 操作系统',
  'Word 文字处理',
  'Excel 电子表格',
  'PowerPoint 演示文稿',
  '计算机网络与 Internet',
] as const;

export const KEY_FOCUS_GROUPS = [
  '26级新题·第1组（Excel）',
  '26级新题·第2组（网络）',
  '26级新题·第3组（Windows）',
  '26级新题·第4组（信息安全）',
] as const;
