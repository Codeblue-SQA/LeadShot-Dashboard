import { useState } from "react";
import { api } from "../api.js";

export default function JourneyResult({ projectId }) {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await api.getLeadInfo(projectId, email.trim());
      setResult(data);
    } catch {
      setResult({ found: false, error: true });
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <input
          className="text-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          style={{ minWidth: 260 }}
        />
        <button className="btn-run" onClick={handleCheck} disabled={loading || !email.trim()}>
          {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check Journey"}
        </button>
      </div>

      {result && (
        result.error ? (
          <div className="result-bar error">Cannot reach backend. Is api.py running?</div>
        ) : !result.found ? (
          <div className="result-bar error">Record not found in Airtable — submission may have failed, or the webhook is delayed.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Journey</th><th>Payment Link Visits</th></tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ color: "var(--text)" }}>{result.journey || "—"}</td>
                <td>{result.payment_link_visits ?? "—"}</td>
              </tr>
            </tbody>
          </table>
        )
      )}
    </div>
  );
}