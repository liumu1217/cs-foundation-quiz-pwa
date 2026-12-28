import type { BankStats, Category, Question } from '../types/quiz';
import sysBasic1 from './modules/sys-basic-1.json';
import sysBasic2 from './modules/sys-basic-2.json';
import windowsData from './modules/windows.json';
import wordData from './modules/word.json';
import excelData from './modules/excel.json';
import pptData from './modules/ppt.json';
import networkData from './modules/network.json';
import keyFocus26 from './modules/key-focus-26.json';
import aiGeneralData from './modules/ai-general.json';
import extra26Data from './modules/extra-26.json';
import statsData from './stats.json';

const BASE_QUESTIONS: Question[] = [
  ...(sysBasic1 as Question[]),
  ...(sysBasic2 as Question[]),
  ...(windowsData as Question[]),
  ...(wordData as Question[]),
  ...(excelData as Question[]),
  ...(pptData as Question[]),
  ...(networkData as Question[]),
  ...(aiGeneralData as Question[]),
  ...(extra26Data as Question[]),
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
  '人工智能通识',
] as const;

/** 2026级计算机与人工智能导论课程考试须知（1210版）：第1章、第3章(仅WPS电子表格)、第4章、5.4节病毒防治及人工智能通识 */
export const EXAM_2026_CATEGORIES: readonly Category[] = [
  '计算机系统基础',
  'Excel 电子表格',
  '计算机网络与 Internet',
  '人工智能通识',
];

export const NON_EXAM_CATEGORIES: readonly Category[] = [
  'Windows 操作系统',
  'Word 文字处理',
  'PowerPoint 演示文稿',
];
