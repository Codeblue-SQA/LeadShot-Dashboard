export default function ProspectResult({ result, loading }) {
  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" />
        <p className="muted">Checking Airtable mapping…</p>
      </div>
    );
  }
  if (!result) {
    return <div className="state-empty">Click ▶ Run to test the field mapping.</div>;
  }
  if (result.status === "fail" && result.reason === "record_not_found") {
    return (
      <div style={{ padding: 24 }}>
        <div className="result-bar error" style={{ margin: 0 }}>
          Record not found in Airtable — submission may have failed, or the webhook is delayed.
        </div>
      </div>
    );
  }

  const fields = result.fields || {};
  const hasMismatch = result.status === "fail";

  return (
    <div style={{ padding: 24 }}>
      {result.form_screenshot && (
        <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
          <img src={result.form_screenshot} alt="filled form" style={{ width: "48%", borderRadius: 8, border: "1px solid var(--border-soft)" }} />
          <img src={result.airtable_screenshot} alt="airtable record" style={{ width: "48%", borderRadius: 8, border: "1px solid var(--border-soft)" }} />
        </div>
      )}
      <div className={`result-bar ${hasMismatch ? "error" : "success"}`} style={{ margin: 0, marginBottom: 16 }}>
        {hasMismatch ? "Mapping issues found" : "All fields mapped correctly"}
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Field</th>
            <th>Expected (submitted)</th>
            <th>Actual (in Airtable)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(fields).map(([field, v]) => (
            <tr key={field}>
              <td style={{ color: "var(--text-dim)" }}>{field}</td>
              <td style={{ color: "var(--text)" }}>{v.expected || "(empty)"}</td>
              <td className={v.matched ? "badge-pass" : "badge-fail"}>{v.actual || "(empty)"}</td>
              <td className={v.matched ? "badge-pass" : "badge-fail"}>{v.matched ? "✓" : "✕"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
