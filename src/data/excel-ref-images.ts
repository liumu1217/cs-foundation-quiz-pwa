import { img_1_1 } from './excel-assets/img_1_1';
import { img_2_1 } from './excel-assets/img_2_1';
import { img_2_2 } from './excel-assets/img_2_2';
import { img_2_3 } from './excel-assets/img_2_3';
import { img_3_1 } from './excel-assets/img_3_1';
import { img_4_1 } from './excel-assets/img_4_1';
import { img_5_1 } from './excel-assets/img_5_1';
import { img_6_1 } from './excel-assets/img_6_1';
import { img_6_2 } from './excel-assets/img_6_2';
import { img_7_1 } from './excel-assets/img_7_1';

export default {
  "excel-refs/e1-sheet1-score.png": img_1_1,
  "excel-refs/e1-sheet2-student.png": img_2_1 + img_2_2 + img_2_3,
  "excel-refs/e1-sheet3-format.png": img_3_1,
  "excel-refs/e1-sheet4-salary.png": img_4_1,
  "excel-refs/e3-chart-1.png": img_5_1,
  "excel-refs/e3-chart-2.png": img_6_1 + img_6_2,
  "excel-refs/e3-pivot-chart.png": img_7_1
} as Record<string, string>;