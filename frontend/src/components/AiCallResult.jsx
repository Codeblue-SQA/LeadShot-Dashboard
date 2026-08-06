export default function AiCallResult({ result, loading }) {
  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" />
        <p className="muted">Waiting for the AI call to complete…</p>
      </div>
    );
  }
  if (!result) {
    return <div className="state-empty">Click ▶ Run to test the AI call handoff.</div>;
  }
  if (result.status === "fail" && result.reason === "record_not_found") {
    return (
      <div style={{ padding: 24 }}>
        <div className="result-bar error" style={{ margin: 0 }}>
          Lead record not found in Airtable — submission may have failed.
        </div>
      </div>
    );
  }
  if (result.status === "fail" && result.reason === "call_data_missing") {
    return (
      <div style={{ padding: 24 }}>
        <div className="result-bar error" style={{ margin: 0 }}>
          Lead created, but no call summary or transcript was written back within the wait window.
        </div>
      </div>
    );
  }

  const c = result.call_data || {};
  return (
    <div style={{ padding: 24 }}>
      <div className="result-bar success" style={{ margin: 0, marginBottom: 16 }}>
        AI call completed and data written back
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, fontFamily: "var(--font-mono)", fontSize: 13 }}>
        <div><span style={{ color: "var(--text-faint)" }}>Qualification: </span><span>{c.qualification || "(empty)"}</span></div>
        <div><span style={{ color: "var(--text-faint)" }}>Summary: </span><span>{c.summary || "(empty)"}</span></div>
        <div style={{ whiteSpace: "pre-wrap", background: "var(--bg)", padding: 12, borderRadius: 8, border: "1px solid var(--border-soft)", color: "var(--text-dim)" }}>
          {c.transcript || "(no transcript)"}
        </div>
      </div>
    </div>
  );
}
