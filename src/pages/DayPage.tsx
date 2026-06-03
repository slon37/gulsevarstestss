import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PassageReader from "../components/PassageReader";
import QuestionPanel from "../components/QuestionPanel";
import { getDay } from "../data";
import { useProgressContext } from "../context/ProgressContext";
import { useTimer } from "../hooks/useTimer";

export default function DayPage() {
  const { dayNum } = useParams();
  const day = getDay(Number(dayNum));
  const {
    getDayProgress,
    saveAnswer,
    markChecked,
    markDayComplete,
    addTime,
    resetDay,
  } = useProgressContext();

  const [view, setView] = useState<"read" | "questions" | "split">("split");
  const [fontSize, setFontSize] = useState(1.05);
  const [showAnswers, setShowAnswers] = useState(false);
  const [mobileTab, setMobileTab] = useState<"read" | "questions">("read");

  const timer = useTimer(20, () => day && addTime(day.day, 1));

  if (!day) {
    return (
      <div>
        <p>Kun topilmadi.</p>
        <Link to="/">Bosh sahifaga</Link>
      </div>
    );
  }

  const passage = day.passages[0];
  const progress = getDayProgress(day.day);

  if (!passage?.text) {
    return (
      <div>
        <p>Ushbu kun uchun matn yuklanmagan.</p>
        <Link to="/">Orqaga</Link>
      </div>
    );
  }

  const layoutClass =
    view === "split" ? "practice-layout split" : "practice-layout";

  return (
    <>
      <nav className="breadcrumb">
        <Link to="/">Bosh</Link>
        <span>/</span>
        <span>Kun {day.day}</span>
      </nav>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.4rem" }}>{passage.title}</h1>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Test guruhi {day.testGroup} • Passage {passage.number}
          </p>
        </div>
        <div className="toolbar">
          <span className={`timer ${timer.secondsLeft < 300 ? "warning" : ""}`}>
            ⏱ {timer.fmt(timer.secondsLeft)}
          </span>
          {!timer.running ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={timer.start}>
              Boshlash
            </button>
          ) : (
            <button type="button" className="btn btn-sm" onClick={timer.pause}>
              Pauza
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={() => timer.reset(20)}>
            Qayta
          </button>
        </div>
      </div>

      <div className="toolbar" style={{ marginBottom: "1rem" }}>
        <div className="view-toggle hide-mobile">
          {(["read", "questions", "split"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={view === v ? "active" : ""}
              onClick={() => setView(v)}
            >
              {v === "read" ? "O'qish" : v === "questions" ? "Savollar" : "Ikkalasi"}
            </button>
          ))}
        </div>
        <label style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          Shrift
          <input
            type="range"
            min={0.85}
            max={1.35}
            step={0.05}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
          />
        </label>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setShowAnswers((s) => !s)}
        >
          {showAnswers ? "Javoblarni yashirish" : "Javoblarni ko'rsatish"}
        </button>
        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={() => markDayComplete(day.day)}
        >
          Tugallandi ✓
        </button>
        <button type="button" className="btn btn-sm" onClick={() => resetDay(day.day)}>
          Tozalash
        </button>
      </div>

      <div className="mobile-tabs hide-desktop">
        <button
          type="button"
          className={mobileTab === "read" ? "active" : ""}
          onClick={() => setMobileTab("read")}
        >
          Matn
        </button>
        <button
          type="button"
          className={mobileTab === "questions" ? "active" : ""}
          onClick={() => setMobileTab("questions")}
        >
          Savollar
        </button>
      </div>

      <div className={layoutClass}>
        {(view === "read" || view === "split") && (
          <section
            className={`panel ${mobileTab !== "read" ? "hide-mobile" : ""} ${view === "read" ? "" : ""}`}
            style={view !== "split" && mobileTab === "questions" ? { display: "none" } : undefined}
          >
            <div className="panel-header">
              <h2>Reading Passage</h2>
            </div>
            <div className="panel-body">
              <PassageReader title={passage.title} text={passage.text} fontSize={fontSize} />
            </div>
          </section>
        )}

        {(view === "questions" || view === "split") && (
          <section
            className="panel"
            style={mobileTab !== "questions" && view === "split" ? undefined : mobileTab === "read" ? { display: "none" } : undefined}
          >
            <div className="panel-header">
              <h2>Questions</h2>
            </div>
            <div className="panel-body">
              <QuestionPanel
                passage={passage}
                answers={day.answers}
                progress={progress}
                onAnswer={(n, v) => saveAnswer(day.day, n, v)}
                onCheck={(n, ok) => markChecked(day.day, n, ok)}
                showAnswers={showAnswers}
              />
            </div>
          </section>
        )}
      </div>

      <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {day.day > 1 && (
          <Link to={`/day/${day.day - 1}`} className="btn">
            ← Kun {day.day - 1}
          </Link>
        )}
        {day.day < 30 && (
          <Link to={`/day/${day.day + 1}`} className="btn btn-primary">
            Kun {day.day + 1} →
          </Link>
        )}
      </div>
    </>
  );
}
