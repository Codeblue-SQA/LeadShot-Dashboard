import { useEffect, useState } from "react";
import { api } from "../api.js";
import { formatAirtableDate } from "../utils.js";

export default function TodayLeadsTable({ projectId }) {
  const [leads, setLeads] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalTranscript, setModalTranscript] = useState(null);
  const [filter, setFilter] = useState("all"); // "all" | "called" | "pending"

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.getLeadsToday(projectId)
      .then((d) => { if (mounted) setLeads(d.leads || []); })
      .catch((e) => { if (mounted) setError(e.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [projectId]);

  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" />
        <p className="muted">Loading today's leads…</p>
      </div>
    );
  }

  if (error) {
    return <div className="result-bar error" style={{ margin: 24 }}>Cannot reach backend. ({error})</div>;
  }

  if (!leads.length) {
    return <div className="state-empty">No leads created today yet.</div>;
  }

  const calledCount = leads.filter((l) => l.has_transcript).length;
  const pendingCount = leads.length - calledCount;

  const filteredLeads =
    filter === "called" ? leads.filter((l) => l.has_transcript) :
    filter === "pending" ? leads.filter((l) => !l.has_transcript) :
    leads;

  return (
    <div style={{ padding: "0 24px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div className="result-bar info" style={{ margin: 0, flex: 1, minWidth: 240 }}>
          {leads.length} lead{leads.length !== 1 ? "s" : ""} today — {calledCount} called ({pendingCount} pending)
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className={`tab-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({leads.length})
          </button>
          <button
            className={`tab-btn ${filter === "called" ? "active" : ""}`}
            onClick={() => setFilter("called")}
          >
            Called ({calledCount})
          </button>
          <button
            className={`tab-btn ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            Pending ({pendingCount})
          </button>
        </div>
      </div>

      {filteredLeads.length === 0 ? (
        <div className="state-empty">No leads match this filter.</div>
      ) : (
        <table className="data-table today-leads-table">
          <thead>
            <tr>
              <th style={{ width: "18%" }}>Name</th>
              <th style={{ width: "20%" }}>Record Source</th>
              <th style={{ width: "17%" }}>AI Trigger</th>
              <th style={{ width: "13%" }}>Created</th>
              <th style={{ width: "32%" }}>Transcript</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map((l) => (
              <tr key={l.id}>
                <td style={{ color: "var(--text)" }}>{l.name}</td>
                <td className="truncate-cell">{l.record_source || "—"}</td>
                <td className="truncate-cell">{l.trigger_for_ai_call || "—"}</td>
                <td>{formatAirtableDate(l.created_at)}</td>
                <td className="truncate-cell">
                  {l.transcript ? (
                    <span
                      onClick={() => setModalTranscript({ name: l.name, text: l.transcript })}
                      style={{ cursor: "pointer", color: "var(--cyan)" }}
                    >
                      {l.transcript.slice(0, 36)}… <span style={{ textDecoration: "underline" }}>View</span>
                    </span>
                  ) : (
                    <span style={{ color: "var(--text-faint)" }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalTranscript && (
        <div className="transcript-overlay" onClick={() => setModalTranscript(null)}>
          <div className="transcript-modal" onClick={(e) => e.stopPropagation()}>
            <div className="transcript-modal-header">
              <h3>Transcript — {modalTranscript.name}</h3>
              <button className="transcript-modal-close" onClick={() => setModalTranscript(null)}>✕</button>
            </div>
            <div className="transcript-modal-body">
              {modalTranscript.text}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}