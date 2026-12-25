import type { Question, BankStats } from '../types/quiz';
import sysBasic1 from './modules/sys-basic-1.json';
import sysBasic2 from './modules/sys-basic-2.json';
import windowsData from './modules/windows.json';
import wordData from './modules/word.json';
import excelData from './modules/excel.json';
import pptData from './modules/ppt.json';
import networkData from './modules/network.json';
import keyFocus26 from './modules/key-focus-26.json';
import statsData from './stats.json';

const BASE_QUESTIONS: Question[] = [
  ...(sysBasic1 as Question[]),
  ...(sysBasic2 as Question[]),
  ...(windowsData as Question[]),
  ...(wordData as Question[]),
  ...(excelData as Question[]),
  ...(pptData as Question[]),
  ...(networkData as Question[]),
];

export const ALL_QUESTIONS: Question[] = [
  ...BASE_QUESTIONS,
  ...(keyFocus26 as Question[]).map(({ isKeyFocus: _k, sourceTag: _s, ...rest }) => rest),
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
