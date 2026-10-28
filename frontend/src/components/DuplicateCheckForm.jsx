// import { useState } from "react";
// import { api } from "../api.js";

// export default function DuplicateCheckForm({ projectUrl }) {
//   const [showFrame, setShowFrame] = useState(false);
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [results, setResults] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const handleCheck = async () => {
//     if (!email.trim()) return;
//     setLoading(true);
//     setResults(null);
//     try {
//       const data = await api.checkDuplicates(name, email);
//       setResults(data.results || []);
//     } catch {
//       setResults([]);
//     }
//     setLoading(false);
//   };

//   return (
//     <div style={{ padding: 24 }}>
//       {!showFrame && (
//         <button className="btn-run" onClick={() => setShowFrame(true)}>▶ Load Form to Fill</button>
//       )}

//       {showFrame && (
//         <div style={{ marginBottom: 20 }}>
//           <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
//             <span style={{ fontSize: 12, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
//               Fill and submit the form below, then enter the same details underneath to check for duplicates.
//             </span>
//             <a href={projectUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>
//               Open in new tab ↗
//             </a>
//           </div>
//           <iframe
//             src={projectUrl}
//             title="lead-form"
//             style={{ width: "100%", height: 600, border: "1px solid var(--border-soft)", borderRadius: 8, background: "#fff" }}
//           />
//         </div>
//       )}

//       <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
//         <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
//         <input className="text-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={{ minWidth: 220 }} />
//         <button className="btn-run" onClick={handleCheck} disabled={loading || !email.trim()}>
//           {loading ? <><span className="spinner-sm" /> Checking…</> : "▶ Check Across Bases"}
//         </button>
//       </div>

//       {results && (
//         <table className="data-table">
//           <thead>
//             <tr><th>Project</th><th>Result</th><th>Matched Name(s)</th></tr>
//           </thead>
//           <tbody>
//             {results.map((r) => (
//               <tr key={r.project_id}>
//                 <td style={{ color: "var(--text-dim)" }}>{r.project}</td>
//                 <td className={r.found ? "badge-fail" : "badge-pass"}>
//                   {r.skipped ? "— not configured" : r.found ? `Found (${r.count})` : "Not found"}
//                 </td>
//                 <td>
//                   {r.matched_names?.length ? r.matched_names.map((n, i) => <div key={i}>{n}</div>) : "—"}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}
//     </div>
//   );
// }







import { useState } from "react";

// Manual test tab: the live lead page is embedded so you can fill and
// submit it by hand and see right here whether the page works.
export default function DuplicateCheckForm({ projectUrl }) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
          
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-ghost" onClick={() => setReloadKey((k) => k + 1)}>↻ Reload form</button>
          <a className="btn-ghost" href={projectUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
            Open in new tab ↗
          </a>
        </div>
      </div>

      <iframe
        key={reloadKey}
        src={projectUrl}
        title="lead-form"
        style={{ width: "100%", height: 700, border: "1px solid var(--border-soft)", borderRadius: 8, background: "#fff" }}
      />
    </div>
  );
}
