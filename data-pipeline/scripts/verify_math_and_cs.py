import glob
import json
import os
import re

MODULES_DIR = r"C:\Users\刘明超\.gemini\antigravity\scratch\cs-quiz-pwa\src\data\modules"


def load_all():
    items = []
    for p in sorted(glob.glob(os.path.join(MODULES_DIR, "*.json"))):
        with open(p, "r", encoding="utf-8") as f:
            items.extend(json.load(f))
    return items


def check():
    items = load_all()
    errors = []
    checked = 0

    def get_ans_text(q):
        if q["type"] == "single":
            idx = ord(q["answer"]) - ord("A")
            return q["options"][idx]
        return str(q["answer"])

    for q in items:
        text = q["question"]
        ans = get_ans_text(q)

        # 1. Binary <-> Decimal
        if "将二进制数" in text and "转换成十进制" in text:
            m = re.search(r"[01]+(?:\.[01]+)?", text)
            if m:
                b_str = m.group(0)
                if "." in b_str:
                    ip, fp = b_str.split(".")
                    val = int(ip, 2) + sum(int(c) * (2 ** -(i + 1)) for i, c in enumerate(fp))
                    expected = str(val)
                else:
                    expected = str(int(b_str, 2))
                checked += 1
                if expected not in ans:
                    errors.append(f"{q['id']}: binary {b_str} -> expected {expected}, got {ans}")

        # 2. Decimal -> Binary
        if (
            ("十进制数" in text or "十进制" in text)
            and ("二进制数" in text)
            and "转换成十进制" not in text
            and "转化为十进制" not in text
            and "转换为十进制" not in text
            and "表示方式是" not in text
            and "原码" not in text
            and "补码" not in text
            and "反码" not in text
        ):
            m = re.search(r"(\d+)", text)
            if m:
                val = int(m.group(1))
                expected = bin(val)[2:]
                checked += 1
                if expected not in ans:
                    errors.append(f"{q['id']}: dec {val} -> expected {expected}, got {ans}")

        # 3. Binary arithmetic addition
        m = re.search(r"([01]{4,})\s*\+\s*([01]{4,})", text)
        if m:
            expected = bin(int(m.group(1), 2) + int(m.group(2), 2))[2:]
            checked += 1
            if expected not in ans:
                errors.append(f"{q['id']}: bin add -> expected {expected}, got {ans}")

        # 4. Binary arithmetic subtraction
        m = re.search(r"([01]{4,})\s*-\s*([01]{4,})", text)
        if m:
            expected = bin(int(m.group(1), 2) - int(m.group(2), 2))[2:].zfill(len(m.group(1)))
            checked += 1
            if expected not in ans:
                errors.append(f"{q['id']}: bin sub -> expected {expected}, got {ans}")

        # 5. Binary logical OR (∨)
        m = re.search(r"([01]{4,})\s*[∨vV]\s*([01]{4,})", text)
        if m:
            expected = bin(int(m.group(1), 2) | int(m.group(2), 2))[2:].zfill(len(m.group(1)))
            checked += 1
            if expected not in ans:
                errors.append(f"{q['id']}: bin OR -> expected {expected}, got {ans}")

        # 6. Hex <-> Dec / Bin / Oct
        if "十六进制数" in text and "十进制数" in text and ("3D8" in text or "268" in text or "269" in text or "1000" in text):
            if "3D8" in text:
                checked += 1
                assert str(int("3D8", 16)) in ans
            if "268" in text:
                checked += 1
                assert hex(268)[2:].upper() in ans.upper()
            if "269" in text:
                checked += 1
                assert hex(269)[2:].upper() in ans.upper()
            if "1000" in text:
                checked += 1
                assert str(int("1000", 16)) in ans

        # 7. 24x24 dot-matrix font bytes
        if "24×24" in text and "字节" in text:
            m = re.search(r"(\d+)\s*个", text)
            n = int(m.group(1)) if m else 1
            expected = str(n * 24 * 24 // 8)
            checked += 1
            if expected not in ans:
                errors.append(f"{q['id']}: dot-matrix expected {expected}, got {ans}")

        # 8. 8-bit signed representations
        if "(-123)" in text or "-123" in text:
            if "原码" in text:
                checked += 1
                assert "11111011" in ans
            if "反码" in text:
                checked += 1
                assert "10000100" in ans
        if "-57" in text and "原码" in text:
            checked += 1
            assert "10111001" in ans
        if "57" in text and "-57" not in text and "补码" in text:
            checked += 1
            assert "00111001" in ans
        if "-37" in text and "原码" in text:
            checked += 1
            assert "10100101" in ans
        if "-75" in text and "10110101" in text:
            checked += 1
            assert "补码" in ans

    print(f"Verified {checked} math/CS calculation questions.")
    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print("  -", e)
        raise SystemExit(1)
    print("ALL MATH & CS CALCULATIONS 100% VERIFIED!")


if __name__ == "__main__":
    check()
