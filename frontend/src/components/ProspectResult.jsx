import { useState, useEffect } from "react";
import { api } from "../api.js";
import { formatAirtableDate } from "../utils.js";

export default function ProspectResult({ projectId }) {
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const loadHistory = () => {
    setLoading(true);
    api.getProspectHistory(projectId)
      .then((d) => setHistory(d.history || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHistory();
    setExpandedId(null);
  }, [projectId]);

  const handleRun = async () => {
    setRunning(true);
    try {
      await api.runProspectTest(projectId);
      loadHistory();
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" />
        <p className="muted">Loading prospect checks…</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "0 24px 24px" }}>
      <div style={{ padding: "20px 0" }}>
        <button className="btn-run" onClick={handleRun} disabled={running}>
          {running ? <><span className="spinner-sm" /> Running…</> : "▶ Run Prospect Check"}
        </button>
      </div>

      {(!history || history.length === 0) && (
        <div className="state-empty">No prospect checks yet — click Run to test the field mapping.</div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
        {history?.map((run) => {
          const isOpen = expandedId === run.id;
          return (
            <div
              key={run.id}
              className="screenshot-card"
              style={{ gridColumn: isOpen ? "1 / -1" : undefined, cursor: "pointer" }}
              onClick={() => setExpandedId(isOpen ? null : run.id)}
            >
              {run.form_screenshot && (
                <img
                  src={run.form_screenshot}
                  alt="Prospect check"
                  style={{ width: "100%", height: 160, objectFit: "cover", objectPosition: "top", borderRadius: "8px 8px 0 0" }}
                />
              )}
              <div style={{ padding: 12 }}>
                <div className={`result-bar ${run.status === "pass" ? "success" : "error"}`} style={{ margin: 0, marginBottom: 8, fontSize: 12 }}>
                  {run.detail}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{formatAirtableDate(run.checked_at)}</div>
              </div>

              {isOpen && (
                <div style={{ padding: "0 16px 16px" }} onClick={(e) => e.stopPropagation()}>
                  <table className="data-table" style={{ marginBottom: 16 }}>
                    <thead>
                      <tr><th>Field</th><th>Expected</th><th>Actual</th><th></th></tr>
                    </thead>
                    <tbody>
                      {Object.entries(run.fields || {}).map(([field, v]) => (
                        <tr key={field}>
                          <td style={{ color: "var(--text-dim)" }}>{field}</td>
                          <td>{v.expected || "(empty)"}</td>
                          <td className={v.matched ? "badge-pass" : "badge-fail"}>{v.actual || "(empty)"}</td>
                          <td className={v.matched ? "badge-pass" : "badge-fail"}>{v.matched ? "✓" : "✕"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {Object.keys(run.airtable_fields || {}).length > 0 && (
                    <>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Full Airtable Record</div>
                      <table className="data-table">
                        <tbody>
                          {Object.entries(run.airtable_fields).map(([k, v]) => (
                            <tr key={k}>
                              <td style={{ color: "var(--text-dim)", width: "35%" }}>{k}</td>
                              <td>{v === "" || v == null ? "—" : String(v)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}