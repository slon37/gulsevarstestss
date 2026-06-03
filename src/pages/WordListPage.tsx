import { useState } from "react";
import { Link } from "react-router-dom";
import { challenge } from "../data";

export default function WordListPage() {
  const [filterDay, setFilterDay] = useState<number | "all">("all");
  const lists =
    filterDay === "all"
      ? challenge.wordLists
      : challenge.wordLists.filter((w) => w.day === filterDay);

  const days = [...new Set(challenge.wordLists.map((w) => w.day))].sort((a, b) => a - b);

  return (
    <>
      <nav className="breadcrumb">
        <Link to="/">Bosh</Link>
        <span>/</span>
        <span>So&apos;zlar ro&apos;yxati</span>
      </nav>

      <h1 style={{ marginTop: 0 }}>Word List</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "1.25rem" }}>
        Har bir passage dan ajratilgan foydali so&apos;zlar va iboralar.
      </p>

      <div className="tabs" style={{ marginBottom: "1.5rem" }}>
        <button
          type="button"
          className={`tab ${filterDay === "all" ? "active" : ""}`}
          onClick={() => setFilterDay("all")}
        >
          Hammasi
        </button>
        {days.map((d) => (
          <button
            key={d}
            type="button"
            className={`tab ${filterDay === d ? "active" : ""}`}
            onClick={() => setFilterDay(d)}
          >
            Kun {d}
          </button>
        ))}
      </div>

      {lists.length === 0 ? (
        <p>So&apos;zlar ro&apos;yxati topilmadi.</p>
      ) : (
        lists.map((group) => (
          <section key={`${group.day}-${group.passage}`} style={{ marginBottom: "2rem" }}>
            <h2 className="section-title">
              Kun {group.day} — {group.title}
            </h2>
            <div className="word-grid">
              {group.words.map((w) => (
                <div key={w.num} className="word-card">
                  <h4>
                    {w.num}. {w.word}
                  </h4>
                  <span className="word-pos">({w.pos})</span>
                  <p style={{ margin: "0.5rem 0 0" }}>{w.definition}</p>
                  <p className="word-example">Example: {w.example}</p>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}
