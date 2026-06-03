import { NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { challenge } from "../data";
import { useProgressContext } from "../context/ProgressContext";

export default function Layout() {
  const { completedCount } = useProgressContext();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    return (localStorage.getItem("theme") as "light" | "dark") || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <NavLink to="/" className="logo">
            <span className="logo-icon">📖</span>
            <span>30-Day Reading</span>
          </NavLink>
          <nav className="nav-links hide-mobile">
            <NavLink to="/" className="nav-link" end>
              Kunlar
            </NavLink>
            <NavLink to="/words" className="nav-link">
              So&apos;zlar
            </NavLink>
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="hide-mobile" style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              {completedCount}/{challenge.totalDays} tugallangan
            </span>
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-label="Mavzuni almashtirish"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
