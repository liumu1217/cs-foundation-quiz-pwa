import glob
import json
import os
import re
from difflib import SequenceMatcher

BASE_DIR = r"C:\Users\刘明超\.gemini\antigravity\scratch\cs-quiz-pwa"
RAW_DIR = os.path.join(BASE_DIR, "data-pipeline", "raw")
MODULES_DIR = os.path.join(BASE_DIR, "src", "data", "modules")
STATS_PATH = os.path.join(BASE_DIR, "src", "data", "stats.json")
INDEX_TS_PATH = os.path.join(BASE_DIR, "src", "data", "index.ts")
REPORT_PATH = os.path.join(BASE_DIR, "data-pipeline", "DATA_AUDIT_REPORT.md")

CATEGORY_MAP = {
    "计算机系统基础": ("sys-basic", "sys"),
    "Windows 操作系统": ("windows", "win"),
    "Word 文字处理": ("word", "wrd"),
    "Excel 电子表格": ("excel", "xls"),
    "PowerPoint 演示文稿": ("ppt", "ppt"),
    "计算机网络与 Internet": ("network", "net"),
}


def normalize_stem(text: str) -> str:
    s = text.strip().lower()
    # Normalize blanks, punctuation, whitespace
    s = re.sub(r"_{2,}|（\s*）|\(\s*\)", "_", s)
    s = re.sub(r"[“”\"'‘’`·，。、；：！？（）()【】\[\]\s\t\r\n]+", "", s)
    return s


def quality_score(item: dict) -> tuple:
    # Prefer items with correctionNote, longer explanation, cleaner stem, 4 options for single
    return (
        1 if item.get("correctionNote") else 0,
        len(item.get("options") or []),
        len(item.get("explanation") or ""),
        len(item.get("question") or ""),
    )


def main():
    os.makedirs(MODULES_DIR, exist_ok=True)
    batch_files = sorted(glob.glob(os.path.join(RAW_DIR, "batch_*.json")))
    raw_items = []
    for bf in batch_files:
        with open(bf, "r", encoding="utf-8") as f:
            data = json.load(f)
            raw_items.extend(data)

    total_raw = len(raw_items)
    filled_count = sum(1 for x in raw_items if x.get("rawAnswer") is None)
    corrected_items = [x for x in raw_items if x.get("correctionNote")]

    # Normalize category typos if any (e.g. "Windows 2000" -> "Windows 操作系统")
    for x in raw_items:
        if x["category"] not in CATEGORY_MAP:
            if "Windows" in x["category"]:
                x["category"] = "Windows 操作系统"

    # Level 1 & 2 Deduplication per question type
    kept = []
    exact_map = {}  # (type, norm_stem) -> index in kept

    for item in raw_items:
        qtype = item["type"]
        norm = normalize_stem(item["question"])
        key = (qtype, norm)

        if key in exact_map:
            idx = exact_map[key]
            if quality_score(item) > quality_score(kept[idx]):
                kept[idx] = item
            continue

        # Level 2: fuzzy check within same type & category
        matched_idx = None
        for idx, existing in enumerate(kept):
            if existing["type"] != qtype or existing["category"] != item["category"]:
                continue
            # Do not merge distinct icon questions
            if "[icon:" in existing["question"] or "[icon:" in item["question"]:
                if existing["question"] != item["question"]:
                    continue
            ex_norm = normalize_stem(existing["question"])
            # Skip fuzzy merge if numbers differ (e.g. 24x24 vs 16x16, 139 vs 68)
            nums1 = re.findall(r"\d+", norm)
            nums2 = re.findall(r"\d+", ex_norm)
            if nums1 != nums2:
                continue
            ratio = SequenceMatcher(None, norm, ex_norm).ratio()
            if ratio >= 0.88:
                matched_idx = idx
                break

        if matched_idx is not None:
            if quality_score(item) > quality_score(kept[matched_idx]):
                kept[matched_idx] = item
        else:
            exact_map[key] = len(kept)
            kept.append(item)

    dedup_removed = total_raw - len(kept)

    # Group by category and assign clean sequential IDs
    by_cat_items = {cat: [] for cat in CATEGORY_MAP}
    for item in kept:
        by_cat_items[item["category"]].append(item)

    by_category_counts = {}
    by_type_counts = {"single": 0, "boolean": 0, "fill": 0, "essay": 0}
    final_corrected_list = []

    for cat, (slug, prefix) in CATEGORY_MAP.items():
        items = by_cat_items[cat]
        # Sort by type order: single -> boolean -> fill -> essay
        type_order = {"single": 0, "boolean": 1, "fill": 2, "essay": 3}
        items.sort(key=lambda x: type_order.get(x["type"], 9))

        formatted = []
        for i, it in enumerate(items, start=1):
            qid = f"{prefix}-{i:03d}"
            q_obj = {
                "id": qid,
                "type": it["type"],
                "category": cat,
                "question": it["question"].strip(),
                "answer": it["answer"],
                "explanation": it["explanation"].strip(),
                "knowledgePoint": it["knowledgePoint"].strip(),
                "difficulty": it.get("difficulty", 1),
            }
            if it["type"] == "single":
                q_obj["options"] = it["options"]
            if it.get("aliases"):
                q_obj["aliases"] = it["aliases"]
            if it.get("correctionNote"):
                q_obj["correctionNote"] = it["correctionNote"]
                final_corrected_list.append((qid, it["question"], it["correctionNote"]))
            formatted.append(q_obj)
            by_type_counts[it["type"]] += 1

        by_category_counts[cat] = len(formatted)
        out_path = os.path.join(MODULES_DIR, f"{slug}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(formatted, f, ensure_ascii=False, indent=2)

    stats = {
        "totalRaw": total_raw,
        "dedupRemoved": dedup_removed,
        "totalFinal": len(kept),
        "correctedCount": len(final_corrected_list),
        "filledAnswerCount": filled_count,
        "byCategory": by_category_counts,
        "byType": by_type_counts,
    }
    with open(STATS_PATH, "w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)

    index_ts = '''import type { Question, BankStats } from '../types/quiz';
import sysBasic from './modules/sys-basic.json';
import windowsData from './modules/windows.json';
import wordData from './modules/word.json';
import excelData from './modules/excel.json';
import pptData from './modules/ppt.json';
import networkData from './modules/network.json';
import statsData from './stats.json';

export const ALL_QUESTIONS: Question[] = [
  ...(sysBasic as Question[]),
  ...(windowsData as Question[]),
  ...(wordData as Question[]),
  ...(excelData as Question[]),
  ...(pptData as Question[]),
  ...(networkData as Question[]),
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
'''
    with open(INDEX_TS_PATH, "w", encoding="utf-8") as f:
        f.write(index_ts)

    # Write Audit Report
    lines = [
        "# 题库清洗、去重、补全与纠错审计报告",
        "",
        f"- **原始提取总题数**：{total_raw} 题",
        f"- **语义/精确去重移除**：{dedup_removed} 题",
        f"- **去重后最终题库总量**：{len(kept)} 题",
        f"- **无答案补全题数（含原卷空缺）**：{filled_count} 题",
        f"- **原卷错答案校对修正数**：{len(final_corrected_list)} 题",
        "",
        "## 按知识模块分布",
        "",
    ]
    for cat, cnt in by_category_counts.items():
        lines.append(f"- **{cat}**：{cnt} 题")
    lines.extend(["", "## 按题型分布", ""])
    type_names = {"single": "单选题", "boolean": "判断题", "fill": "填空题", "essay": "简答题"}
    for t, cnt in by_type_counts.items():
        lines.append(f"- **{type_names[t]}**：{cnt} 题")
    lines.extend(["", "## 原卷错答案校对修正明细", ""])
    for qid, qtext, note in final_corrected_list:
        lines.append(f"- `{qid}`：{qtext[:45]}... — **{note}**")

    with open(REPORT_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
