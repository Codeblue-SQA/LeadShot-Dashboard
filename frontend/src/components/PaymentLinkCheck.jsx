import { useState } from "react";
import { api } from "../api.js";

export default function PaymentLinkCheck({ projectId, email, onEmailChange }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageModal, setImageModal] = useState(null);

  const handleCheck = async () => {
    if (!email?.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPaymentLinkCheck(projectId, email.trim());
      setData(res);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: "0 24px 24px" }}>
      <div style={{ display: "flex", gap: 12, padding: "20px 0", flexWrap: "wrap" }}>
        <input
          className="text-input"
          value={email || ""}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="Lead email"
          style={{ minWidth: 240 }}
        />
        <button className="btn-run" onClick={handleCheck} disabled={loading || !email?.trim()}>
          {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check"}
        </button>
      </div>
      {/* ...rest unchanged... */}


      {error && <div className="result-bar error">{error}</div>}

      {!data && !loading && !error && (
        <div className="state-empty">Enter an email to check payment link + mockup image status.</div>
      )}

      {data && !data.found && (
        <div className="result-bar error">No matching lead found for this email.</div>
      )}

      {data?.found && (
        <>
          <table className="data-table" style={{ marginBottom: 20 }}>
            <tbody>
              <tr>
                <td style={{ color: "var(--text-dim)", width: "35%" }}>Payment Link Set</td>
                <td className={data.has_payment_link ? "badge-pass" : "badge-fail"}>
                  {data.has_payment_link ? "✓ Yes" : "✕ No"}
                </td>
              </tr>
              {data.payment_link && (
                <tr>
                  <td style={{ color: "var(--text-dim)" }}>Payment Link</td>
                  <td><a href={data.payment_link} target="_blank" rel="noreferrer" style={{ color: "var(--cyan)" }}>{data.payment_link}</a></td>
                </tr>
              )}
              <tr>
                <td style={{ color: "var(--text-dim)" }}>Quote Value</td>
                <td>{data.quote_value || "—"}</td>
              </tr>
              <tr>
                <td style={{ color: "var(--text-dim)" }}>Revised Quote Value</td>
                <td>{data.revised_quote_value || "—"}</td>
              </tr>
              <tr>
                <td style={{ color: "var(--text-dim)" }}>Payment Link Visits</td>
                <td>{data.payment_link_visits}</td>
              </tr>
              <tr>
                <td style={{ color: "var(--text-dim)" }}>Mockup Images Captured</td>
                <td className={data.has_mockup_images ? "badge-pass" : "badge-fail"}>
                  {data.has_mockup_images ? `✓ Yes (${data.mockup_images.length})` : "✕ No"}
                </td>
              </tr>
            </tbody>
          </table>

          {data.mockup_images?.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {data.mockup_images.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Mockup ${i + 1}`}
                  onClick={() => setImageModal(url)}
                  style={{ width: 96, height: 64, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border-soft)", cursor: "pointer" }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {imageModal && (
        <div className="transcript-overlay" onClick={() => setImageModal(null)}>
          <div className="transcript-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 800 }}>
            <div className="transcript-modal-header">
              <h3>Mockup Image</h3>
              <button className="transcript-modal-close" onClick={() => setImageModal(null)}>✕</button>
            </div>
            <div className="transcript-modal-body" style={{ padding: 0 }}>
              <img src={imageModal} alt="Mockup full size" style={{ width: "100%", display: "block" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}