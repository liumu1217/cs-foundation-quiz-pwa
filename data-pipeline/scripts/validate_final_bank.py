import glob
import json
import os
import re

MODULES_DIR = r"C:\Users\刘明超\.gemini\antigravity\scratch\cs-quiz-pwa\src\data\modules"

VALID_ICONS = {
    "save", "print", "print-preview", "spell-check", "cut", "copy", "paste",
    "format-painter", "undo", "draw-table", "insert-table", "insert-excel",
    "text-direction", "columns", "doc-map", "show-hide", "zoom", "help",
    "bold", "underline", "italic", "char-border", "char-shading", "char-scale",
    "align-justify", "align-center", "align-right", "align-distribute",
    "list-number", "list-bullet", "indent-dec", "indent-inc", "font-color",
    "new-doc", "open-doc"
}

PLACEHOLDERS = ["待补充", "TODO", "FIXME", "暂无解析"]


def main():
    files = sorted(glob.glob(os.path.join(MODULES_DIR, "*.json")))
    assert len(files) >= 6, f"Expected at least 6 module files, found {len(files)}"

    seen_ids = set()
    total = 0
    errors = []

    for fpath in files:
        with open(fpath, "r", encoding="utf-8") as f:
            items = json.load(f)
        for q in items:
            total += 1
            qid = q.get("id", "")
            if not qid or qid in seen_ids:
                errors.append(f"Duplicate or empty id: {qid}")
            seen_ids.add(qid)

            if not q.get("question"):
                errors.append(f"{qid}: empty question")
            if not q.get("explanation"):
                errors.append(f"{qid}: empty explanation")
            for p in PLACEHOLDERS:
                if p in str(q.get("explanation", "")) or p in str(q.get("answer", "")):
                    errors.append(f"{qid}: placeholder '{p}' found")

            qtype = q.get("type")
            if qtype == "single":
                opts = q.get("options", [])
                if len(opts) < 3 or len(opts) > 4:
                    errors.append(f"{qid}: single options len={len(opts)}")
                if q.get("answer") not in ["A", "B", "C", "D"]:
                    errors.append(f"{qid}: invalid single answer {q.get('answer')}")
            elif qtype == "boolean":
                if not isinstance(q.get("answer"), bool):
                    errors.append(f"{qid}: boolean answer not bool: {q.get('answer')}")
            elif qtype in ("fill", "essay"):
                if not isinstance(q.get("answer"), str) or not q["answer"].strip():
                    errors.append(f"{qid}: empty fill/essay answer")
            else:
                errors.append(f"{qid}: unknown type {qtype}")

            # Check all [icon:xxx] tags
            combined_text = q["question"] + " " + " ".join(q.get("options", []))
            for icon_key in re.findall(r"\[icon:([a-z0-9-]+)\]", combined_text):
                if icon_key not in VALID_ICONS:
                    errors.append(f"{qid}: unregistered icon key '{icon_key}'")

    if errors:
        print("VALIDATION FAILED:")
        for e in errors[:20]:
            print("  -", e)
        raise SystemExit(1)

    print(f"QA VALIDATION PASSED: {total} unique questions across {len(files)} module files, 0 errors.")


if __name__ == "__main__":
    main()
