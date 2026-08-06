import { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import ProjectPanel from "./components/ProjectPanel.jsx";
import Overview from "./components/Overview.jsx";
import { PROJECTS } from "./utils.js";

export default function App() {
  const [view, setView] = useState("overview"); 
  const [active, setActive] = useState(PROJECTS[0].id);

  const project = PROJECTS.find((p) => p.id === active);

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        active={active}
        onSelectView={() => setView("overview")}
        onSelectProject={(id) => { setActive(id); setView("project"); }}
      />
      <main className="main">
        <div className="topbar">
          <div>
            <p className="eyebrow">Lead Status Pipeline </p>
            <h1>{view === "overview" ? "Analytics Overview" : project?.name}</h1>
            <p className="sub">
              {view === "overview"
                ? "Pass rates, recent activity, and status across every connected project."
                : "Automated lead-page monitoring & form submission testing."}
            </p>
          </div>
          <span className="live-pill"><span className="live-dot" /> LIVE</span>
        </div>

        {view === "overview" ? <Overview /> : project && <ProjectPanel key={project.id} project={project} />}
      </main>
    </div>
  );
}
