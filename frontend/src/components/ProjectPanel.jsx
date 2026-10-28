import { useState, useEffect, useCallback } from "react";
import { api } from "../api.js";
import { TABS } from "../utils.js";
import ScreenshotGrid from "./ScreenshotGrid.jsx";
import ProspectResult from "./ProspectResult.jsx";
import AiCallResult from "./AiCallResult.jsx";
import DuplicateCheckForm from "./DuplicateCheckForm.jsx";
import PipelineStatus from "./PipelineStatus.jsx";
import JourneyResult from "./JourneyResults.jsx";
import SpamCheckResult from "./SpamCheckResult.jsx";
import Lightbox from "./Lightbox.jsx";
import TodayLeadsTable from "./TodayLeadsTable.jsx";
import PaymentLinkCheck from "./PaymentLinkCheck.jsx";

export default function ProjectPanel({ project }) {
  const [tab, setTab] = useState("auto");
  const [imgs, setImgs] = useState({ auto: [], formfilling: [], after: [] });
  const [loading, setLoading] = useState({ auto: false, formfilling: false, after: false });
  const [running, setRunning] = useState(false);
  const [runMsg, setRunMsg] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [leadEmail, setLeadEmail] = useState("");

  // const [prospectResult, setProspectResult] = useState(null);
  // const [prospectLoading, setProspectLoading] = useState(false);
  const [aiCallResult, setAiCallResult] = useState(null);
  const [aiCallLoading, setAiCallLoading] = useState(false);

  const fetchTab = useCallback(async (key) => {
    setLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const data = key === "auto"
        ? await api.getAutoScreenshots(project.folder)
        : await api.getScreenshots(project.folder, key);
      setImgs((prev) => ({ ...prev, [key]: Array.isArray(data) ? data : [] }));
    } catch {
      setImgs((prev) => ({ ...prev, [key]: [] }));
    }
    setLoading((prev) => ({ ...prev, [key]: false }));
  }, [project.folder]);

  useEffect(() => {
    fetchTab("auto");
    fetchTab("formfilling");
    fetchTab("after");
    // setProspectResult(null);
    setAiCallResult(null);
    setRunMsg(null);
  }, [fetchTab]);

  const handleRun = async () => {
    setRunning(true);


    if (tab === "aicall") {
      setAiCallLoading(true);
      setRunMsg({ type: "info", msg: "submitting lead and waiting for AI call + transcript…" });
      try {
        const data = await api.runAiCallTest(project.id);
        setAiCallResult(data);
        setRunMsg(data.status === "pass"
          ? { type: "success", msg: "AI call fired and data written back" }
          : { type: "error", msg: "AI call check failed" });
      } catch {
        setRunMsg({ type: "error", msg: "Cannot reach backend. Is api.py running?" });
      }
      setAiCallLoading(false);
      setRunning(false);
      return;
    }

    if (tab === "pipeline" || tab === "duplicate") {
      setRunning(false);
      return; // these tabs run themselves
    }

    setRunMsg({ type: "info", msg: "filling form and taking screenshots…" });
    try {
      const data = await api.runProject(project.id);
      if (data.error) {
        setRunMsg({ type: "error", msg: data.error });
      } else {
        const s = data.submitted ? "Form submitted!" : "Submit attempted";
        setRunMsg({ type: "success", msg: `${s} Screenshots saved.` });
        fetchTab("auto");
        fetchTab("formfilling");
        fetchTab("after");
      }
    } catch {
      setRunMsg({ type: "error", msg: "Cannot reach backend. Is api.py running?" });
    }
    setRunning(false);
  };

  const totalCount = Object.values(imgs).reduce((a, b) => a + b.length, 0);
  const currentTab = TABS.find((t) => t.key === tab);
  // const showRunButton = tab !== "pipeline" && tab !== "duplicate" && tab !== "journey" && tab !== "spam" && tab !== "prospect";
 const showRunButton = tab !== "pipeline" && tab !== "duplicate" && tab !== "journey" && tab !== "spam" && tab !== "prospect" && tab !== "paymentlink";
  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>{project.name}</h2>
          <a href={project.url} target="_blank" rel="noreferrer" className="url-link">{project.url}</a>
        </div>
        <div className="header-right">
          <div className="pill-row">
            <div className="pill"><span className="dot" style={{ background: "var(--cyan)" }} />{imgs.auto.length}</div>
            <div className="pill"><span className="dot" style={{ background: "var(--amber)" }} />{imgs.formfilling.length}</div>
            <div className="pill"><span className="dot" style={{ background: "var(--magenta)" }} />{imgs.after.length}</div>
            <div className="pill" style={{ color: "var(--text-faint)" }}>{totalCount} total</div>
          </div>
          {showRunButton && (
            <button className="btn-run" onClick={handleRun} disabled={running}>
              {running ? <><span className="spinner-sm" /> Running…</> : "▶ Run"}
            </button>
          )}
        </div>
      </div>

      {runMsg && showRunButton && (
        <div className={`result-bar ${runMsg.type}`}>{runMsg.msg}</div>
      )}

      <div className="tab-row">
        {TABS.map((t) => (
          <button key={t.key} className={`tab-btn ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
            {!["prospect", "aicall", "duplicate", "pipeline", "journey", "spam"].includes(t.key) && (
              <span className={`tab-count ${imgs[t.key]?.length ? "has-items" : ""}`}>{imgs[t.key]?.length ?? 0}</span>
            )}
          </button>
        ))}
        <button className="btn-ghost" style={{ marginLeft: "auto" }} onClick={() => { fetchTab("auto"); fetchTab("formfilling"); fetchTab("after"); }}>
          ↻ Refresh
        </button>
      </div>

      <div className="tab-desc">{currentTab?.desc}</div>

      {/* {tab === "prospect" && <ProspectResult result={prospectResult} loading={prospectLoading} />} */}
      {tab === "prospect" && <ProspectResult projectId={project.id} />}
     {tab === "aicall" && (
  <>
    <AiCallResult result={aiCallResult} loading={aiCallLoading} />
    <TodayLeadsTable projectId={project.id} />
  </>
)}
      {tab === "duplicate" && <DuplicateCheckForm projectUrl={project.url} email={leadEmail} onEmailChange={setLeadEmail} />}
      {tab === "pipeline" && <PipelineStatus projectId={project.id} email={leadEmail} onEmailChange={setLeadEmail}/>}
      {tab === "journey" && <JourneyResult projectId={project.id} email={leadEmail} onEmailChange={setLeadEmail} />}
      {tab === "spam" && <SpamCheckResult projectId={project.id} email={leadEmail} onEmailChange={setLeadEmail}/>}
      {tab === "paymentlink" && <PaymentLinkCheck projectId={project.id} email={leadEmail} onEmailChange={setLeadEmail}/>}
      {["auto", "formfilling", "after"].includes(tab) && (
        <ScreenshotGrid images={imgs[tab]} loading={loading[tab]} onSelect={setLightbox} />
      )}

      <Lightbox img={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
