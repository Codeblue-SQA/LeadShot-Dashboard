// import { useState } from "react";
// import { api } from "../api.js";

// const STEP_ORDER = [
//   { key: "submitted", label: "Submitted", node: "1" },
//   { key: "qualified", label: "AI Qualified", node: "2" },
//   { key: "duplicate_checked", label: "Duplicate Checked", node: "3" },
// ];

// export default function PipelineStatus({ projectId }) {
//   const [email, setEmail] = useState("qatest.blue@gmail.com");
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleCheck = async () => {
//     if (!email.trim()) return;
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await api.getPipeline(projectId, email.trim());
//       setData(res);
//     } catch (e) {
//       setError(e.message);
//     }
//     setLoading(false);
//   };

//   const stages = data?.stages;

//   return (
//     <div>
//       <div style={{ display: "flex", gap: 12, padding: "20px 24px 0", flexWrap: "wrap" }}>
//         <input
//           className="text-input"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           placeholder="Lead email"
//           style={{ minWidth: 240 }}
//         />
//         <button className="btn-run" onClick={handleCheck} disabled={loading || !email.trim()}>
//           {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check Status"}
//         </button>
//       </div>

//       {error && <div className="result-bar error">{error}</div>}

//       {!data && !loading && !error && (
//         <div className="state-empty">Enter an email and check to see where that lead stands across the funnel.</div>
//       )}

//       {stages && (
//         <>
//           <div className="pipeline">
//             {STEP_ORDER.map((step) => {
//               const s = stages[step.key];
//               const flagged = step.key === "duplicate_checked" && s?.done && s.detail === "Flagged as duplicate";
//               const lit = !!s?.done && !flagged;
//               return (
//                 <div key={step.key} className={`pipeline-step ${lit ? "lit" : ""} ${flagged ? "flagged" : ""}`}>
//                   <div className="pipeline-node">{s?.done ? (flagged ? "!" : "✓") : step.node}</div>
//                   <div className="pipeline-label">{step.label}</div>
//                   <div className="pipeline-detail">{s?.detail || "Pending"}</div>
//                 </div>
//               );
//             })}
//           </div>

//           {stages.duplicate_checked?.found_elsewhere?.length > 0 && (
//             <div style={{ padding: "0 24px 20px" }}>
//               <div className="result-bar error">
//                 Also found in: {stages.duplicate_checked.found_elsewhere.map((f) => `${f.project} (${f.count})`).join(", ")}
//               </div>
//             </div>
//           )}

//           {data.record && (
//             <div style={{ padding: "4px 24px 24px" }}>
//               <table className="data-table">
//                 <thead><tr><th>Airtable Field</th><th>Value</th></tr></thead>
//                 <tbody>
//                   {Object.entries(data.record.fields || {}).map(([k, v]) => (
//                     <tr key={k}>
//                       <td style={{ color: "var(--text-dim)" }}>{k}</td>
//                       <td>{String(v ?? "(empty)")}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }




// import { useState } from "react";
// import { api } from "../api.js";

// export default function PipelineStatus({ projectId }) {
//   const [email, setEmail] = useState("qatest.blue@gmail.com");
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [activeStage, setActiveStage] = useState(null);

//   const handleCheck = async () => {
//     if (!email.trim()) return;
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await api.getPipeline(projectId, email.trim());
//       setData(res);
//       setActiveStage(res?.order?.[0] || null);
//     } catch (e) {
//       setError(e.message);
//     }
//     setLoading(false);
//   };

//   const stages = data?.stages;
//   const order = data?.order || [];
//   const active = activeStage ? stages?.[activeStage] : null;

//   return (
//     <div>
//       <div style={{ display: "flex", gap: 12, padding: "20px 24px 0", flexWrap: "wrap" }}>
//         <input
//           className="text-input"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           placeholder="Lead email"
//           style={{ minWidth: 240 }}
//         />
//         <button className="btn-run" onClick={handleCheck} disabled={loading || !email.trim()}>
//           {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check Status"}
//         </button>
//       </div>

//       {error && <div className="result-bar error">{error}</div>}

//       {!data && !loading && !error && (
//         <div className="state-empty">Enter an email and check to see where that lead stands across the funnel.</div>
//       )}

//       {stages && (
//         <>
//           <div className="pipeline">
//             {order.map((key, i) => {
//               const s = stages[key];
//               const lit = !!s?.done && !s.flagged;
//               const flagged = !!s?.flagged;
//               return (
//                 <div
//                   key={key}
//                   className={`pipeline-step ${lit ? "lit" : ""} ${flagged ? "flagged" : ""} ${activeStage === key ? "active" : ""}`}
//                   onClick={() => setActiveStage(key)}
//                   style={{ cursor: "pointer" }}
//                 >
//                   <div className="pipeline-node">{s?.done ? (flagged ? "!" : "✓") : i + 1}</div>
//                   <div className="pipeline-label">{s?.label}</div>
//                   <div className="pipeline-detail">{s?.detail || "Pending"}</div>
//                 </div>
//               );
//             })}
//           </div>

//           {stages.duplicate_check?.found_elsewhere?.length > 0 && (
//             <div style={{ padding: "0 24px 20px" }}>
//               <div className="result-bar error">
//                 Also found in: {stages.duplicate_check.found_elsewhere.map((f) => `${f.project} (${f.count})`).join(", ")}
//               </div>
//             </div>
//           )}

//           {active && (
//             <div style={{ padding: "4px 24px 24px" }}>
//               <table className="data-table">
//                 <thead><tr><th colSpan={2}>{active.label} — Fields</th></tr></thead>
//                <tbody>
//   {active.fields.length === 0 && (
//     <tr><td colSpan={2} style={{ color: "var(--text-dim)" }}>No fields for this stage.</td></tr>
//   )}
//   {active.fields.map((f) => (
//     <tr key={f.label}>
//       <td style={{ color: "var(--text-dim)", width: "35%" }}>{f.label}</td>
//       <td>
//         {f.type === "link" && f.value !== "—" ? (
//           <a href={f.value} target="_blank" rel="noreferrer" style={{ color: "var(--cyan)" }}>
//             {f.value}
//           </a>
//         ) : f.type === "image" && f.value !== "—" ? (
//           <a href={f.value} target="_blank" rel="noreferrer" className="btn-run" style={{ display: "inline-block", padding: "4px 12px" }}>
//             View Image
//           </a>
//         ) : f.type === "transcript" && f.value !== "—" ? (
//           <div style={{ whiteSpace: "pre-wrap", maxWidth: 600 }}>{f.value}</div>
//         ) : (
//           String(f.value ?? "—")
//         )}
//       </td>
//     </tr>
//   ))}
// </tbody>
//               </table>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }









// import { useState } from "react";
// import { api } from "../api.js";

// function FieldValue({ f }) {
//   if (f.type === "link" && f.value !== "—") {
//     return (
//       <a href={f.value} target="_blank" rel="noreferrer" style={{ color: "var(--cyan)" }}>
//         {f.value}
//       </a>
//     );
//   }

//   if (f.type === "image" && f.value !== "—") {
//     return (
//       <a href={f.value} target="_blank" rel="noreferrer" className="btn-run" style={{ display: "inline-block", padding: "4px 14px", fontSize: 13 }}>
//         View Image
//       </a>
//     );
//   }

//   if (f.type === "transcript" && f.value !== "—") {
//     return (
//       <div style={{ whiteSpace: "pre-wrap", maxWidth: 640, lineHeight: 1.5 }}>
//         {f.value}
//       </div>
//     );
//   }

//   return <span>{String(f.value ?? "—")}</span>;
// }
// function StageBlock({ stageKey, stage, index, isLast }) {
//   const lit = !!stage?.done && !stage.flagged;
//   const flagged = !!stage?.flagged;
//   const nodeClass = lit ? "lit" : flagged ? "flagged" : "";

//   return (
//     <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch" }}>
//       <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
//         {/* node + connecting line column */}
//         <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "0 0 auto" }}>
//           <div className={`pipeline-node ${nodeClass}`}>
//             {stage?.done ? (flagged ? "!" : "✓") : index + 1}
//           </div>
//           {!isLast && <div className="pipeline-connector-vertical" />}
//         </div>

//         {/* label + detail + fields card */}
//         <div style={{ flex: 1, paddingBottom: isLast ? 0 : 24 }}>
//           <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
//             <span style={{ fontWeight: 600, fontSize: 15, color: "var(--text)" }}>{stage.label}</span>
//             <span
//               style={{
//                 fontSize: 12,
//                 color: flagged ? "var(--pink, #e0568a)" : lit ? "var(--cyan)" : "var(--text-dim)",
//               }}
//             >
//               {stage.detail}
//             </span>
//           </div>

//           {stage.fields?.length > 0 && (
//             <table className="data-table" style={{ marginTop: 8 }}>
//               <tbody>
//                 {stage.fields.map((f) => (
//                   <tr key={f.label}>
//                     <td style={{ color: "var(--text-dim)", width: "35%" }}>{f.label}</td>
//                     <td><FieldValue f={f} /></td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}

//           {stageKey === "duplicate_check" && stage.found_elsewhere?.length > 0 && (
//             <div className="result-bar error" style={{ marginTop: 10 }}>
//               Also found in: {stage.found_elsewhere.map((f) => `${f.project} (${f.count})`).join(", ")}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function PipelineStatus({ projectId }) {
//   const [email, setEmail] = useState("qatest.blue@gmail.com");
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleCheck = async () => {
//     if (!email.trim()) return;
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await api.getPipeline(projectId, email.trim());
//       setData(res);
//     } catch (e) {
//       setError(e.message);
//     }
//     setLoading(false);
//   };

//   const stages = data?.stages;
//   const order = data?.order || [];

//   return (
//     <div>
//       <div style={{ display: "flex", gap: 12, padding: "20px 24px 0", flexWrap: "wrap" }}>
//         <input
//           className="text-input"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           placeholder="Lead email"
//           style={{ minWidth: 240 }}
//         />
//         <button className="btn-run" onClick={handleCheck} disabled={loading || !email.trim()}>
//           {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check Status"}
//         </button>
//       </div>

//       {error && <div className="result-bar error" style={{ margin: "16px 24px" }}>{error}</div>}

//       {!data && !loading && !error && (
//         <div className="state-empty">Enter an email and check to see where that lead stands across the funnel.</div>
//       )}

//       {stages && (
//         <div style={{ padding: "24px" }}>
//           {order.map((key, i) => (
//             <StageBlock
//               key={key}
//               stageKey={key}
//               stage={stages[key]}
//               index={i}
//               isLast={i === order.length - 1}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }





import { useState } from "react";
import { api } from "../api.js";

function FieldValue({ f, onViewTranscript }) {
  if (f.type === "link" && f.value !== "—") {
    return (
      <a href={f.value} target="_blank" rel="noreferrer" style={{ color: "var(--cyan)" }}>
        {f.value}
      </a>
    );
  }

  if (f.type === "image" && f.value !== "—") {
    return (
      <a href={f.value} target="_blank" rel="noreferrer" className="btn-run" style={{ display: "inline-block", padding: "4px 14px", fontSize: 13 }}>
        View Image
      </a>
    );
  }

  if (f.type === "transcript" && f.value !== "—") {
    const preview = f.value.length > 45 ? f.value.slice(0, 45) + "…" : f.value;
    return (
      <span
        onClick={() => onViewTranscript(f.value)}
        style={{ cursor: "pointer", color: "var(--cyan)" }}
      >
        {preview} <span style={{ textDecoration: "underline" }}>View</span>
      </span>
    );
  }

  return <span>{String(f.value ?? "—")}</span>;
}

function StageBlock({ stageKey, stage, index, isLast, onViewTranscript }) {
  const lit = !!stage?.done && !stage.flagged;
  const flagged = !!stage?.flagged;
  const nodeClass = lit ? "lit" : flagged ? "flagged" : "";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "0 0 auto" }}>
          <div className={`pipeline-node ${nodeClass}`}>
            {stage?.done ? (flagged ? "!" : "✓") : index + 1}
          </div>
          {!isLast && <div className="pipeline-connector-vertical" />}
        </div>

        <div style={{ flex: 1, paddingBottom: isLast ? 0 : 24 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
            <span style={{ fontWeight: 600, fontSize: 15, color: "var(--text)" }}>{stage.label}</span>
            <span
              style={{
                fontSize: 12,
                color: flagged ? "var(--pink, #e0568a)" : lit ? "var(--cyan)" : "var(--text-dim)",
              }}
            >
              {stage.detail}
            </span>
          </div>

          {stage.fields?.length > 0 && (
            <table className="data-table" style={{ marginTop: 8 }}>
              <tbody>
                {stage.fields.map((f) => (
                  <tr key={f.label}>
                    <td style={{ color: "var(--text-dim)", width: "35%" }}>{f.label}</td>
                    <td><FieldValue f={f} onViewTranscript={onViewTranscript} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {stageKey === "duplicate_check" && stage.found_elsewhere?.length > 0 && (
            <div className="result-bar error" style={{ marginTop: 10 }}>
              Also found in: {stage.found_elsewhere.map((f) => `${f.project} (${f.count})`).join(", ")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PipelineStatus({ projectId }) {
  const [email, setEmail] = useState("qatest.blue@gmail.com");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modalTranscript, setModalTranscript] = useState(null);

  const handleCheck = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPipeline(projectId, email.trim());
      setData(res);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const stages = data?.stages;
  const order = data?.order || [];

  return (
    <div>
      <div style={{ display: "flex", gap: 12, padding: "20px 24px 0", flexWrap: "wrap" }}>
        <input
          className="text-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Lead email"
          style={{ minWidth: 240 }}
        />
        <button className="btn-run" onClick={handleCheck} disabled={loading || !email.trim()}>
          {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check Status"}
        </button>
      </div>

      {error && <div className="result-bar error" style={{ margin: "16px 24px" }}>{error}</div>}

      {!data && !loading && !error && (
        <div className="state-empty">Enter an email and check to see where that lead stands across the funnel.</div>
      )}

      {stages && (
        <div style={{ padding: "24px" }}>
          {order.map((key, i) => (
            <StageBlock
              key={key}
              stageKey={key}
              stage={stages[key]}
              index={i}
              isLast={i === order.length - 1}
              onViewTranscript={(text) => setModalTranscript({ name: email, text })}
            />
          ))}
        </div>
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