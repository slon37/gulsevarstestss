import { useState } from "react";
import { Link } from "react-router-dom";
import { challenge } from "../data";
import { useProgressContext } from "../context/ProgressContext";

export default function HomePage() {
  const { getDayProgress, completedCount } = useProgressContext();
  const [tab, setTab] = useState<"days" | "tests">("days");

  const tests = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <>
      <section className="hero">
        <h1>{challenge.title}</h1>
        <p>{challenge.subtitle} — 30 kunlik IELTS Reading mashqlari. O&apos;qing, javob bering, progressingizni kuzating.</p>
        <div className="stats-row">
          <div className="stat">
            <div className="stat-value">{challenge.totalDays}</div>
            <div className="stat-label">Kun</div>
          </div>
          <div className="stat">
            <div className="stat-value">10</div>
            <div className="stat-label">To&apos;liq test</div>
          </div>
          <div className="stat">
            <div className="stat-value">{completedCount}</div>
            <div className="stat-label">Tugallangan</div>
          </div>
        </div>
      </section>

      <div className="tabs">
        <button
          type="button"
          className={`tab ${tab === "days" ? "active" : ""}`}
          onClick={() => setTab("days")}
        >
          Kunlik (30)
        </button>
        <button
          type="button"
          className={`tab ${tab === "tests" ? "active" : ""}`}
          onClick={() => setTab("tests")}
        >
          To&apos;liq testlar (10)
        </button>
      </div>

      {tab === "tests" ? (
        <>
          <h2 className="section-title">IELTS to&apos;liq testlar (3 passage)</h2>
          <div className="tests-grid">
            {tests.map((t) => {
              const days = challenge.days.filter((d) => d.testGroup === t);
              const titles = days.map((d) => d.passages[0]?.title).filter(Boolean);
              return (
                <Link key={t} to={`/test/${t}`} className="test-card">
                  <div className="day-num">Test {t}</div>
                  <h3 style={{ margin: "0.5rem 0" }}>
                    Kun {days[0]?.day}–{days[days.length - 1]?.day}
                  </h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 }}>
                    {titles.slice(0, 3).join(" • ") || "3 ta reading passage"}
                  </p>
                </Link>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <h2 className="section-title">Barcha kunlar</h2>
          <div className="days-grid">
            {challenge.days.map((day) => {
              const p = day.passages[0];
              const prog = getDayProgress(day.day);
              return (
                <Link
                  key={day.day}
                  to={`/day/${day.day}`}
                  className={`day-card ${prog.completed ? "done" : ""}`}
                >
                  <span className="day-num">Kun {day.day}</span>
                  <span className="day-title">{p?.title || `Passage ${day.day}`}</span>
                  <span className="day-meta">
                    Test {day.testGroup} • {p?.questions?.length || 0} savol guruhi
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
