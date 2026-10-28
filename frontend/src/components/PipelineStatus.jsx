// import { useState } from "react";
// import { api } from "../api.js";

// function ImageThumbOrLink({ url, index }) {
//   const [failed, setFailed] = useState(false);

//   if (failed) {
//     return (
//       <a
//         href={url}
//         target="_blank"
//         rel="noreferrer"
//         className="btn-run"
//         style={{ display: "inline-block", padding: "4px 14px", fontSize: 13 }}
//       >
//         View Image {index + 1}
//       </a>
//     );
//   }

//   return (
//     <a href={url} target="_blank" rel="noreferrer">
//       <img
//         src={url}
//         alt={`Mockup ${index + 1}`}
//         onError={() => setFailed(true)}
//         style={{ width: 80, height: 56, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border-soft)" }}
//       />
//     </a>
//   );
// }
// function FieldValue({ f, onViewTranscript }) {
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

// if (f.type === "image_list") {
//     if (!f.value || f.value.length === 0) return <span>—</span>;
//     return (
//       <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
//         {f.value.map((url, i) => (
//           <a
//             key={i}
//             href={url}
//             target="_blank"
//             rel="noreferrer"
//             className="btn-run"
//             style={{ display: "inline-block", padding: "4px 14px", fontSize: 13 }}
//           >
//             View Image{f.value.length > 1 ? ` ${i + 1}` : ""}
//           </a>
//         ))}
//       </div>
//     );
//   }

// if (f.type === "image_thumbs") {
//     if (!f.value || f.value.length === 0) return <span>—</span>;
//     return (
//       <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
//         {f.value.map((url, i) => (
//           <ImageThumbOrLink key={i} url={url} index={i} />
//         ))}
//       </div>
//     );
//   }

//   if (f.type === "transcript" && f.value !== "—") {
//     const preview = f.value.length > 45 ? f.value.slice(0, 45) + "…" : f.value;
//     return (
//       <span
//         onClick={() => onViewTranscript(f.value)}
//         style={{ cursor: "pointer", color: "var(--cyan)" }}
//       >
//         {preview} <span style={{ textDecoration: "underline" }}>View</span>
//       </span>
//     );
//   }

//   return <span>{String(f.value ?? "—")}</span>;
// }

// function StageBlock({ stageKey, stage, index, isLast, onViewTranscript }) {
//   const lit = !!stage?.done && !stage.flagged;
//   const flagged = !!stage?.flagged;
//   const nodeClass = lit ? "lit" : flagged ? "flagged" : "";

//   return (
//     <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch" }}>
//       <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
//         <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "0 0 auto" }}>
//           <div className={`pipeline-node ${nodeClass}`}>
//             {stage?.done ? (flagged ? "!" : "✓") : index + 1}
//           </div>
//           {!isLast && <div className="pipeline-connector-vertical" />}
//         </div>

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
//                     <td><FieldValue f={f} onViewTranscript={onViewTranscript} /></td>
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
//   const [modalTranscript, setModalTranscript] = useState(null);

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
//               onViewTranscript={(text) => setModalTranscript({ name: email, text })}
//             />
//           ))}
//         </div>
//       )}

//       {modalTranscript && (
//         <div className="transcript-overlay" onClick={() => setModalTranscript(null)}>
//           <div className="transcript-modal" onClick={(e) => e.stopPropagation()}>
//             <div className="transcript-modal-header">
//               <h3>Transcript — {modalTranscript.name}</h3>
//               <button className="transcript-modal-close" onClick={() => setModalTranscript(null)}>✕</button>
//             </div>
//             <div className="transcript-modal-body">
//               {modalTranscript.text}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }






import { useState } from "react";
import { api } from "../api.js";

function ImageThumbOrLink({ url, index }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="btn-run"
        style={{ display: "inline-block", padding: "4px 14px", fontSize: 13 }}
      >
        View Image {index + 1}
      </a>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img
        src={url}
        alt={`Mockup ${index + 1}`}
        onError={() => setFailed(true)}
        style={{ width: 80, height: 56, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border-soft)" }}
      />
    </a>
  );
}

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

  if (f.type === "link_list") {
    if (!f.value || f.value.length === 0) return <span>—</span>;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {f.value.map((url, i) => (
          <a key={i} href={url} target="_blank" rel="noreferrer" style={{ color: "var(--cyan)", wordBreak: "break-all" }}>
            {url}
          </a>
        ))}
      </div>
    );
  }

  if (f.type === "image_list") {
    if (!f.value || f.value.length === 0) return <span>—</span>;
    return (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {f.value.map((url, i) => (
          <a
            key={i}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="btn-run"
            style={{ display: "inline-block", padding: "4px 14px", fontSize: 13 }}
          >
            View Image{f.value.length > 1 ? ` ${i + 1}` : ""}
          </a>
        ))}
      </div>
    );
  }

  if (f.type === "image_thumbs") {
    if (!f.value || f.value.length === 0) return <span>—</span>;
    return (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", maxWidth: "100%" }}>
        {f.value.map((url, i) => (
          <ImageThumbOrLink key={i} url={url} index={i} />
        ))}
      </div>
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
            <table className="data-table" style={{ marginTop: 8, tableLayout: "fixed", width: "100%" }}>
              <tbody>
                {stage.fields.map((f) => (
                  <tr key={f.label}>
                    <td style={{ color: "var(--text-dim)", width: "35%" }}>{f.label}</td>
                    <td style={{ minWidth: 0 }}><FieldValue f={f} onViewTranscript={onViewTranscript} /></td>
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

// export default function PipelineStatus({ projectId }) {
//   const [email, setEmail] = useState("qatest.blue@gmail.com");
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [modalTranscript, setModalTranscript] = useState(null);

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

  //     {error && <div className="result-bar error" style={{ margin: "16px 24px" }}>{error}</div>}

  //     {!data && !loading && !error && (
  //       <div className="state-empty">Enter an email and check to see where that lead stands across the funnel.</div>
  //     )}

  //     {stages && (
  //       <div style={{ padding: "24px" }}>
  //         {order.map((key, i) => (
  //           <StageBlock
  //             key={key}
  //             stageKey={key}
  //             stage={stages[key]}
  //             index={i}
  //             isLast={i === order.length - 1}
  //             onViewTranscript={(text) => setModalTranscript({ name: email, text })}
  //           />
  //         ))}
  //       </div>
  //     )}

  //     {modalTranscript && (
  //       <div className="transcript-overlay" onClick={() => setModalTranscript(null)}>
  //         <div className="transcript-modal" onClick={(e) => e.stopPropagation()}>
  //           <div className="transcript-modal-header">
  //             <h3>Transcript — {modalTranscript.name}</h3>
  //             <button className="transcript-modal-close" onClick={() => setModalTranscript(null)}>✕</button>
  //           </div>
  //           <div className="transcript-modal-body">
  //             {modalTranscript.text}
  //           </div>
  //         </div>
  //       </div>
  //     )}
  //   </div>
  // );

export default function PipelineStatus({ projectId, email, onEmailChange }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modalTranscript, setModalTranscript] = useState(null);

  const handleCheck = async () => {
    if (!email?.trim()) return;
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
          value={email || ""}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="Lead email"
          style={{ minWidth: 240 }}
        />
        <button className="btn-run" onClick={handleCheck} disabled={loading || !email?.trim()}>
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