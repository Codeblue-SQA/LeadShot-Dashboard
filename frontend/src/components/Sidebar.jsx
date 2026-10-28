import { PROJECTS } from "../utils.js";
import { useTheme } from "../context/ThemeContext";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button onClick={toggleTheme} className="theme-toggle">
      {theme === "dark" ? " Light Mode" : " Dark Mode"}
    </button>
  );
}
export default function Sidebar({ view, active, onSelectView, onSelectProject }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <span className="bulb" />
          LeadShot
        </div>
        <div className="brand-tag">LEAD STATUS PIPELINE</div>
      </div>

      <ThemeToggle />   {/* ← add this */}

      <div className="nav-group-label">Overview</div>
    
      <button
        className={`nav-item ${view === "overview" ? "active" : ""}`}
        onClick={onSelectView}
      >
        <span className="nav-dot" />
        Analytics
      </button>

      <div className="nav-group-label">Projects</div>
      {PROJECTS.map((p) => (
        <button
          key={p.id}
          className={`nav-item ${view === "project" && active === p.id ? "active" : ""}`}
          onClick={() => onSelectProject(p.id)}
        >
          <span className="nav-dot" />
          {p.name}
        </button>
      ))}

      <div className="sidebar-footer">
        <p className="label">Test Data </p>
        <p className="row">Codeblue Test</p>
        <p className="row">zainabbashir.codeblue@gmail.com</p>
        <p className="row">+1 (111) 111-1111</p>
        <p className="row">CodeBlue.png</p>
      </div>
    </aside>

    
  );
}
