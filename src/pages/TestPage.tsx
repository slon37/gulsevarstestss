import { Link, useParams } from "react-router-dom";
import { getTestDays } from "../data";
import { useProgressContext } from "../context/ProgressContext";

export default function TestPage() {
  const { testNum } = useParams();
  const test = Number(testNum);
  const days = getTestDays(test);
  const { getDayProgress } = useProgressContext();

  if (!days.length) {
    return (
      <div>
        <p>Test topilmadi.</p>
        <Link to="/">Bosh sahifa</Link>
      </div>
    );
  }

  const allDone = days.every((d) => getDayProgress(d.day).completed);

  return (
    <>
      <nav className="breadcrumb">
        <Link to="/">Bosh</Link>
        <span>/</span>
        <span>Test {test}</span>
      </nav>

      <h1 style={{ marginTop: 0 }}>Test {test}</h1>
      <p style={{ color: "var(--text-muted)" }}>
        Ushbu testda 3 ta reading passage bor (Kun {days.map((d) => d.day).join(", ")}).
        Har birini ~20 daqiqada bajaring.
      </p>

      {allDone && (
        <div
          style={{
            padding: "1rem",
            background: "var(--success-soft)",
            borderRadius: "var(--radius)",
            marginBottom: "1rem",
          }}
        >
          🎉 Tabriklaymiz! Test {test} tugallandi.
        </div>
      )}

      <div className="tests-grid">
        {days.map((day, i) => {
          const p = day.passages[0];
          const prog = getDayProgress(day.day);
          return (
            <Link key={day.day} to={`/day/${day.day}`} className={`test-card ${prog.completed ? "done" : ""}`}>
              <div className="day-num">Passage {i + 1}</div>
              <h3 style={{ margin: "0.5rem 0" }}>{p?.title || `Kun ${day.day}`}</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 }}>
                Kun {day.day} • {prog.completed ? "Tugallangan ✓" : "Boshlash →"}
              </p>
            </Link>
          );
        })}
      </div>

      <Link to="/" className="btn" style={{ marginTop: "1rem", display: "inline-block" }}>
        ← Barcha testlar
      </Link>
    </>
  );
}
