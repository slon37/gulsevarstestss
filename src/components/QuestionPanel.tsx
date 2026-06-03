import type { AnswerEntry, DayProgress, Passage } from "../types";

interface Props {
  passage: Passage;
  answers: Record<string, AnswerEntry>;
  progress: DayProgress;
  onAnswer: (qNum: number, value: string) => void;
  onCheck: (qNum: number, correct: boolean) => void;
  showAnswers: boolean;
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[()[\].,;:!?'"`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function checkMatch(user: string, correct: string): boolean {
  const u = normalize(user);
  const c = normalize(correct);
  if (!u) return false;
  if (u === c) return true;
  if (c.includes(u) || u.includes(c)) return true;
  const cParts = c.split(/\s*[/|]\s*/);
  return cParts.some((p) => normalize(p) === u || p.includes(u));
}

export default function QuestionPanel({
  passage,
  answers,
  progress,
  onAnswer,
  onCheck,
  showAnswers,
}: Props) {
  const handleCheck = (qNum: number) => {
    const key = String(qNum);
    const userAns = progress.answers[key] ?? "";
    const correctAns = answers[key]?.answer ?? "";
    const ok = checkMatch(userAns, correctAns);
    onCheck(qNum, ok);
  };

  const checkAll = () => {
    passage.questions.forEach((g) => {
      for (let n = g.range[0]; n <= g.range[1]; n++) {
        handleCheck(n);
      }
    });
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
        <h2 style={{ margin: 0, fontSize: "1rem" }}>Savollar</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={checkAll}>
          Barchasini tekshirish
        </button>
      </div>

      {passage.questions.map((group, gi) => (
        <div key={gi} className="question-group">
          <div className="q-instruction">
            <strong>
              Questions {group.range[0]}–{group.range[1]}
            </strong>
            {group.instruction && (
              <>
                <br />
                {group.instruction.slice(0, 600)}
                {group.instruction.length > 600 ? "…" : ""}
              </>
            )}
          </div>

          {group.items.map((item) => {
            const qNum = item.num;
            const key = String(qNum);
            const userVal = progress.answers[key] ?? "";
            const checked = key in progress.checked;
            const isCorrect = progress.checked[key];
            const correctEntry = answers[key];

            return (
              <div
                key={qNum}
                className={`q-item ${checked ? (isCorrect ? "correct" : "wrong") : ""}`}
              >
                <div className="q-text">
                  <span className="q-num">{qNum}</span>
                  {item.text || `Savol ${qNum}`}
                </div>

                {group.type === "tfng" ? (
                  <div className="tfng-options">
                    {["TRUE", "FALSE", "NOT GIVEN"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`tfng-btn ${userVal === opt ? "selected" : ""}`}
                        onClick={() => onAnswer(qNum, opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    className="q-input"
                    type="text"
                    placeholder="Javobingiz..."
                    value={userVal}
                    onChange={(e) => onAnswer(qNum, e.target.value)}
                  />
                )}

                <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
                  <button type="button" className="btn btn-sm" onClick={() => handleCheck(qNum)}>
                    Tekshirish
                  </button>
                </div>

                {(showAnswers || checked) && correctEntry && (
                  <div className="answer-reveal">
                    <strong>To&apos;g&apos;ri javob:</strong> {correctEntry.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
