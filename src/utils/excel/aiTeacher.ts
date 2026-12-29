import type { AiTeacherConfig, ExcelQuestionSpec, GradingReport } from '../../types/excel';
import { EXCEL_QUESTIONS } from '../../data/excel/questions';

const QUESTION_MAP = new Map<string, ExcelQuestionSpec>(
  EXCEL_QUESTIONS.map((q) => [q.id, q])
);

export const DEFAULT_AI_CONFIG: AiTeacherConfig = {
  provider: 'gemini',
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  apiKey: '',
  model: 'gemini-2.5-pro',
};

export const AI_PROVIDER_PRESETS: Record<
  AiTeacherConfig['provider'],
  { label: string; defaultBaseUrl: string; defaultModel: string; placeholderKey: string }
> = {
  gemini: {
    label: 'Google Gemini（推荐）',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.5-pro',
    placeholderKey: 'AIzaSy...',
  },
  openai: {
    label: 'OpenAI 兼容接口',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    placeholderKey: 'sk-...',
  },
  deepseek: {
    label: 'DeepSeek',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    placeholderKey: 'sk-...',
  },
  custom: {
    label: '自定义 OpenAI 兼容端点',
    defaultBaseUrl: 'https://your-endpoint/v1',
    defaultModel: 'gpt-4o-mini',
    placeholderKey: 'sk-...',
  },
};

export function buildAiTeacherPrompt(report: GradingReport): string {
  const wrongItems = report.items
    .filter((i) => i.status !== 'full')
    .map((item) => {
      const fails = item.details
        .filter((d) => !d.passed)
        .map((d) => `  - 检测项：${d.ruleDesc}\n    期望：${d.expected}\n    实际：${d.actual}`)
        .join('\n');
      const latestQ = QUESTION_MAP.get(item.questionId);
      const steps = latestQ?.solutionSteps ?? item.solutionSteps;
      const fallbackSummary = latestQ?.solutionSummary ?? item.solutionSummary;
      const standardRef =
        steps && steps.length > 0
          ? steps
              .map((s) => {
                const parts = [`目标：${s.target}`];
                if (s.formula) parts.push(`公式：${s.formula}`);
                if (s.menuPath) parts.push(`菜单：${s.menuPath}`);
                parts.push(`说明：${s.explain}`);
                return `    * ${parts.join(' | ')}`;
              })
              .join('\n')
          : `    ${fallbackSummary}`;
      return `【${item.questionTitle}】（得分 ${item.earnedPoints}/${item.maxPoints}，工作表：${item.sheetName}）\n${fails}\n  标准写法参考：\n${standardRef}`;
    })
    .join('\n\n');

  const traps =
    report.traps.length > 0
      ? `触发的机考高频冤枉分：\n${report.traps.map((t) => `- ${t.title}：${t.detail}`).join('\n')}`
      : '未触发典型机考冤枉分。';

  return `你是一位经验丰富、耐心亲切的大学《计算机基础》Excel 实操课程老师。
学生刚刚完成了一次仿真机考「${report.paperTitle}」，得分 ${report.earnedPoints}/${report.totalPoints}（${report.percentage}%）。

${traps}

${wrongItems ? `以下是本次扣分小题详情：\n${wrongItems}` : '本次全部检测项均为满分！'}

请你用简洁、通俗、有条理的中文输出点评（不超过 450 字）：
1. 一句话总体评价与鼓励；
2. 针对最关键的 1~3 个扣分原因，用大白话点破“为什么会错”以及“怎么改”（给出具体公式或菜单路径）；
3. 针对下次机考的 1~2 条防坑叮嘱。`;
}

export async function requestAiTeacherFeedback(
  config: AiTeacherConfig,
  report: GradingReport
): Promise<string> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('请先在 AI 老师设置中填写 API Key');
  }

  const prompt = buildAiTeacherPrompt(report);
  const baseUrl = config.baseUrl.replace(/\/+$/, '');
  const model = config.model.trim() || AI_PROVIDER_PRESETS[config.provider].defaultModel;

  if (config.provider === 'gemini') {
    const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`Gemini 接口请求失败 (${resp.status})：${errText.slice(0, 180) || resp.statusText}`);
    }
    const data = await resp.json();
    const parts = (data?.candidates?.[0]?.content?.parts || []) as { text?: string; thought?: boolean }[];
    const text = parts
      .filter((p) => !p.thought)
      .map((p) => p.text ?? '')
      .join('')
      .trim();
    if (!text) throw new Error('Gemini 返回内容为空，请检查模型名称或配额');
    return text;
  }

  // OpenAI / DeepSeek / Custom
  const url = `${baseUrl}/chat/completions`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: '你是大学计算机基础 Excel 实操辅导老师，回答精炼准确、通俗易懂。' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`AI 接口请求失败 (${resp.status})：${errText.slice(0, 180) || resp.statusText}`);
  }
  const data = await resp.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('AI 接口返回内容为空');
  return text;
}
