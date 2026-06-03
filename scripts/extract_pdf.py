"""Extract 30-Day Reading Challenge from PDF using TOC page numbers."""
import json
import re
from pathlib import Path

from pypdf import PdfReader

PDF_PATH = Path(r"c:\Users\User\Desktop\30 - Day Reading Challenge(3).pdf")
OUT_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "challenge.json"

# Book page numbers from contents (1-indexed)
DAY_START_PAGES = [
    6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70, 74, 79,
    83, 87, 91, 95, 99, 103, 107, 111, 115, 118, 123,
]
ANSWERS_START_PAGE = 129
WORD_LIST_START_PAGE = 248

FOOTER = re.compile(
    r"(IEL\s*TS ZONE|30 - Day Reading Challenge|\+97 130 68 22 @ieltszone_uz|^\s*\d{1,3}\s*$)",
    re.M,
)


def detect_type(instr: str) -> str:
    u = instr.upper()
    if "TRUE" in u and "FALSE" in u and "NOT GIVEN" in u:
        return "tfng"
    if "LIST OF HEADINGS" in u or "CORRECT HEADING" in u:
        return "headings"
    if "CHOOSE TWO" in u or "CHOOSE THREE" in u:
        return "multi_select"
    if "CHOOSE THE CORRECT LETTER" in u or re.search(r"\n[A-D]\s", instr):
        return "mcq"
    if "COMPLETE THE" in u or "FILL IN" in u or "FLOW CHART" in u or "TABLE" in u:
        return "gap_fill"
    if "MATCH" in u:
        return "matching"
    if "ANSWER THE QUESTIONS" in u:
        return "short_answer"
    if "WHICH PARAGRAPH" in u:
        return "paragraph"
    return "open"


def parse_items(instr: str, q1: int, q2: int, qtype: str) -> list:
    items = []
    if qtype == "tfng":
        for m in re.finditer(r"(?m)^(\d+)\s+(.+)$", instr):
            n = int(m.group(1))
            if q1 <= n <= q2:
                t = m.group(2).strip()
                if t and not t.upper().startswith("TRUE"):
                    items.append({"num": n, "text": t, "type": "tfng"})
    else:
        for m in re.finditer(r"(?m)^(\d+)\s+(.+)$", instr):
            n = int(m.group(1))
            if q1 <= n <= q2:
                t = m.group(2).strip()
                if len(t) > 3 and "answer sheet" not in t.lower()[:40]:
                    items.append({"num": n, "text": t, "type": qtype})
    if not items:
        items = [{"num": n, "type": qtype} for n in range(q1, q2 + 1)]
    return items


def parse_answers(text: str) -> dict:
    by_day = {}
    day_splits = list(re.finditer(r"DAY\s+(\d+)\s+READING", text, re.I))
    for i, dm in enumerate(day_splits):
        day_num = int(dm.group(1))
        start = dm.start()
        end = day_splits[i + 1].start() if i + 1 < len(day_splits) else len(text)
        block = text[start:end]
        ans = {}
        for m in re.finditer(
            r"Q\s*(\d+)\.\s*(.*?)\n\s*Answer:\s*([^\n]+)",
            block,
            re.I | re.S,
        ):
            num = int(m.group(1))
            answer = m.group(3).strip()
            answer = re.split(r"\s+Part of the passage", answer, flags=re.I)[0].strip()
            answer = re.split(r"\s+Explanation:", answer, flags=re.I)[0].strip()
            ans[str(num)] = {
                "answer": answer[:300],
                "hint": re.sub(r"\s+", " ", m.group(2))[:200],
            }
        if ans:
            by_day[day_num] = ans
    return by_day


def clean(text: str) -> str:
    text = text.replace("\u2013", "-").replace("\u2014", "-").replace("\ufffd", "")
    text = FOOTER.sub("", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def book_page_to_pdf_index(book_page: int, page_map: list) -> int:
    """Map printed book page number to PDF page index (search only in main content)."""
    for idx, printed in enumerate(page_map):
        if idx >= 5 and printed == book_page:
            return idx
    return max(5, book_page)


reader = PdfReader(str(PDF_PATH))
raw_pages = [p.extract_text() or "" for p in reader.pages]

# Build page number map from footers (standalone numbers)
page_map = []
for i, raw in enumerate(raw_pages):
    nums = re.findall(r"(?m)^\s*(\d{1,3})\s*$", raw)
    page_map.append(int(nums[-1]) if nums else i)

# TOC titles
toc_text = raw_pages[2] + "\n" + raw_pages[3]
toc = {}
for m in re.finditer(
    r"Reading Passage (\d): [\"']?(.+?)[\"']?\s*\n\s*DAY (\d+)",
    toc_text,
    re.I,
):
    d, p = int(m.group(3)), int(m.group(1))
    toc.setdefault(d, {})[p] = m.group(2).strip()

# Also parse passage titles in order for each day from TOC
day_passage_titles = {}
passage_list = re.findall(r"Reading Passage (\d): [\"']?(.+?)[\"']?\s*", toc_text, re.I)
day_num = 0
passage_idx = 0
for line in toc_text.split("\n"):
    dm = re.match(r"DAY (\d+)", line.strip())
    if dm:
        day_num = int(dm.group(1))
        day_passage_titles[day_num] = {}
        passage_idx = 0
if not day_passage_titles:
    # Assign titles sequentially (3 per day)
    for i, (pnum, title) in enumerate(passage_list):
        d = i // 3 + 1
        if d <= 30:
            day_passage_titles.setdefault(d, {})[int(pnum)] = title.strip()

# One title per challenge day (30 passages total)
for i, (pnum, title) in enumerate(passage_list):
    day = i + 1
    if day <= 30:
        day_passage_titles.setdefault(day, {})[1] = title.strip()

answers_by_day = {}
days_data = []

for day_num in range(1, 31):
    start_book_page = DAY_START_PAGES[day_num - 1]
    end_book_page = (
        DAY_START_PAGES[day_num] if day_num < 30 else ANSWERS_START_PAGE
    )

    start_idx = book_page_to_pdf_index(start_book_page, page_map)
    end_idx = book_page_to_pdf_index(end_book_page, page_map)

    block = "\n".join(clean(raw_pages[i]) for i in range(start_idx, end_idx))

    passages = []
    passage_markers = list(re.finditer(r"READING PASSAGE (\d+)", block, re.I))
    pnum = int(passage_markers[0].group(1)) if passage_markers else 1
    body = re.sub(r"READING PASSAGE \d+\s*", "", block, flags=re.I)

    q_idx = re.search(r"\nQuestions?\s+\d", body, re.I)
    if q_idx:
        passage_raw = body[: q_idx.start()]
        questions_raw = body[q_idx.start() :]
    else:
        passage_raw = body
        questions_raw = ""

    plines = [ln.strip() for ln in passage_raw.split("\n") if ln.strip()]
    title = day_passage_titles.get(day_num, {}).get(1, "") or ""
    if not title or title == "?":
        title = ""
    text_lines = []
    title_found = bool(title)

    for ln in plines:
        if re.match(r"You should spend about", ln, re.I):
            continue
        if re.match(r"which are based on Reading", ln, re.I):
            continue
        if re.match(r"Passage \d below", ln, re.I):
            continue
        if re.match(r"^Day \d+$", ln, re.I):
            continue
        if re.match(r"^\d+$", ln):
            continue
        if not title_found and len(ln) < 100 and not ln.endswith("."):
            title = ln
            title_found = True
            continue
        text_lines.append(ln)

    passage_text = "\n\n".join(text_lines)
    if not title:
        for ln in text_lines[:8]:
            if 4 < len(ln) < 90 and not ln.startswith(("A ", "B ", "C ", "D ", "In ")):
                title = ln
                break

    groups = []
    for qm in re.finditer(
        r"Questions?\s+(\d+)\s*-\s*(\d+)\s*(.*?)(?=\nQuestions?\s+\d+\s*-|\Z)",
        questions_raw,
        re.I | re.S,
    ):
        q1, q2 = int(qm.group(1)), int(qm.group(2))
        instr = qm.group(3).strip()
        qtype = detect_type(instr)
        items = parse_items(instr, q1, q2, qtype)
        groups.append(
            {
                "range": [q1, q2],
                "instruction": instr[:1500],
                "type": qtype,
                "items": items,
            }
        )

    passages.append(
        {
            "number": pnum,
            "title": title or f"Reading Passage {pnum}",
            "text": passage_text,
            "questions": groups,
        }
    )

    days_data.append(
        {
            "day": day_num,
            "testGroup": (day_num - 1) // 3 + 1,
            "passages": passages,
        }
    )

# Answers
ans_start_idx = book_page_to_pdf_index(ANSWERS_START_PAGE, page_map)
wl_start_idx = book_page_to_pdf_index(WORD_LIST_START_PAGE, page_map)
answers_text = "\n".join(clean(raw_pages[i]) for i in range(ans_start_idx, wl_start_idx))
answers_by_day = parse_answers(answers_text)

for d in days_data:
    d["answers"] = answers_by_day.get(d["day"], {})

# Word lists
word_lists = []
wl_text = "\n".join(clean(raw_pages[i]) for i in range(wl_start_idx, len(raw_pages)))
for wm in re.finditer(
    r"Day (\d+)\s*\(Reading Passage (\d+):\s*([^)]+)\)\s*\nWord list:(.*?)(?=\nDay \d+\s*\(Reading Passage|\Z)",
    wl_text,
    re.I | re.S,
):
    words = []
    for word_m in re.finditer(
        r"(\d+)\s+([^\(]+)\(([^)]+)\)\s*-\s*([^\n]+)\n\s*Example:\s*([^\n]+)",
        wm.group(4),
    ):
        words.append(
            {
                "num": int(word_m.group(1)),
                "word": word_m.group(2).strip(),
                "pos": word_m.group(3).strip(),
                "definition": word_m.group(4).strip(),
                "example": word_m.group(5).strip(),
            }
        )
    word_lists.append(
        {
            "day": int(wm.group(1)),
            "passage": int(wm.group(2)),
            "title": wm.group(3).strip(),
            "words": words,
        }
    )

OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
output = {
    "title": "30-Day Reading Challenge",
    "subtitle": "IELTS ZONE - IELTS Reading Practice",
    "totalDays": 30,
    "days": days_data,
    "wordLists": word_lists,
}
OUT_PATH.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Days: {len(days_data)}")
for d in days_data[:5]:
    pinfo = [(p["number"], p["title"][:35], len(p["text"])) for p in d["passages"]]
    print(f"  Day {d['day']}: {pinfo}, answers={len(d.get('answers',{}))}")
print(f"Word lists: {len(word_lists)}")
