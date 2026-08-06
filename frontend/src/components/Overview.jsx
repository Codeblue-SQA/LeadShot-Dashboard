// import { useEffect, useState } from "react";
// import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
// import { api } from "../api.js";
// import { PROJECTS, timeAgo } from "../utils.js";
// import StatCard from "./StatCard.jsx";
// import DonutChart from "./DonutChart";
// import CalendarWidget from "./CalendarWidget";
// import { useTheme } from "../context/ThemeContext";

// const TEST_TYPE_LABEL = {
//   run: "Screenshot Run",
//   prospect: "Prospect Mapping",
//   aicall: "AI Call Check",
//   duplicate: "Duplicate Check",
// };
// const { theme } = useTheme();

// // re-read CSS variables whenever the theme changes, so the chart repaints
// const [chartColors, setChartColors] = useState({});
// useEffect(() => {
//   const styles = getComputedStyle(document.documentElement);
//   setChartColors({
//     grid: styles.getPropertyValue("--border-soft").trim(),
//     axis: styles.getPropertyValue("--text-faint").trim(),
//     axisLine: styles.getPropertyValue("--border").trim(),
//     tooltipBg: styles.getPropertyValue("--surface").trim(),
//     tooltipBorder: styles.getPropertyValue("--border").trim(),
//     text: styles.getPropertyValue("--text").trim(),
//     cyan: styles.getPropertyValue("--cyan").trim(),
//     magenta: styles.getPropertyValue("--magenta").trim(),
//     amber: styles.getPropertyValue("--amber").trim(),
//   });
// }, [theme]);

// export default function Overview() {
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     let mounted = true;
//     api.getAnalyticsOverview()
//       .then((d) => { if (mounted) setData(d); })
//       .catch((e) => { if (mounted) setError(e.message); })
//       .finally(() => { if (mounted) setLoading(false); });
//     return () => { mounted = false; };
//   }, []);

//   if (loading) {
//     return (
//       <div className="panel">
//         <div className="state-center">
//           <div className="spinner" />
//           <p className="muted">Loading analytics…</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="panel">
//         <div style={{ padding: 24 }}>
//           <div className="result-bar error">Cannot reach backend — is api.py running? ({error})</div>
//         </div>
//       </div>
//     );
//   }

//   const overall = data.summary.overall || {};
//   const total = overall.total || 0;
//   const passed = overall.passed || 0;
//   const passRate = total ? Math.round((passed / total) * 100) : 0;

//   const chartData = data.summary.by_project.map((row) => {
//     const proj = PROJECTS.find((p) => p.id === row.project_id);
//     return {
//       name: proj ? proj.name.replace(".com", "").replace(".inc", "") : row.project_id,
//       passed: row.passed || 0,
//       failed: row.failed || 0,
//     };
//   });

//   return (
//     <>
//       <div className="stat-grid">
//         <StatCard label="Total Test Runs" value={total} sub="across every project" />
//         <StatCard label="Pass Rate" value={`${passRate}%`} sub={`${passed} of ${total} checks`} accent="cyan" />
//         <StatCard label="Failures Logged" value={overall.failed || 0} sub="mismatches, missing records, timeouts" accent="magenta" />
//         <StatCard label="Errors" value={overall.errored || 0} sub="driver / network failures" accent="amber" />
//       </div>

//       {/* <div className="overview-grid">
//         <div className="panel chart-panel">
//           <h3>Pass / Fail by Project</h3>
//           {chartData.some((c) => c.passed + c.failed > 0) ? (
//             <ResponsiveContainer width="100%" height={260}>
//               <BarChart data={chartData} barGap={4}>
//                 <CartesianGrid strokeDasharray="3 3" stroke="#20232f" vertical={false} />
//                 <XAxis dataKey="name" stroke="#5c6178" fontSize={11} tickLine={false} axisLine={{ stroke: "#262a3a" }} />
//                 <YAxis stroke="#5c6178" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
//                 <Tooltip
//                   contentStyle={{ background: "#131520", border: "1px solid #262a3a", borderRadius: 8, fontSize: 12 }}
//                   labelStyle={{ color: "#edeff5" }}
//                 />
//                 <Bar dataKey="passed" fill="#4de8d4" radius={[4, 4, 0, 0]} />
//                 <Bar dataKey="failed" fill="#ff5da2" radius={[4, 4, 0, 0]} />
//               </BarChart>
//             </ResponsiveContainer>
            
        
//         ) : (
          
//             <div className="state-empty" style={{ margin: 0 }}>No test runs logged yet — run a check from any project panel.</div>
//           )}
//         </div>

//         <div className="panel">
//           <div style={{ padding: "20px 22px 4px" }}>
//             <h3 style={{ fontFamily: "var(--font-display)", fontSize: 14, margin: 0 }}>Project Status</h3>
//           </div>
//           {data.summary.by_project.map((row) => {
//             const proj = PROJECTS.find((p) => p.id === row.project_id);
//             const pct = row.total ? Math.round((row.passed / row.total) * 100) : 0;
//             return (
//               <div className="project-row" key={row.project_id}>
//                 <div>
//                   <div className="name">{proj?.name || row.project_id}</div>
//                   <div className="meta">{row.last_run ? `last run ${timeAgo(row.last_run)}` : "no runs yet"}</div>
//                   <div className="bar-track" style={{ width: 140 }}>
//                     <div className="bar-fill" style={{ width: `${pct}%` }} />
//                   </div>
//                 </div>
//                 <div className="meta">{row.total || 0} runs</div>
//               </div>
//             );
//           })}
//         </div>
//       </div> */}

// <div className="overview-grid">
//         <div className="panel chart-panel">
//           <h3>Pass / Fail by Project</h3>
//           {chartData.some((c) => c.passed + c.failed > 0) ? (
//             <ResponsiveContainer width="100%" height={260}>
//               <BarChart data={chartData} barGap={4}>
//                 <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
//                 <XAxis dataKey="name" stroke={chartColors.axis} fontSize={11} tickLine={false} axisLine={{ stroke: chartColors.axisLine }} />
//                 <YAxis stroke={chartColors.axis} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
//                 <Tooltip
//                   contentStyle={{ background: chartColors.tooltipBg, border: `1px solid ${chartColors.tooltipBorder}`, borderRadius: 8, fontSize: 12 }}
//                   labelStyle={{ color: chartColors.text }}
//                 />
//                 <Bar dataKey="passed" fill={chartColors.cyan} radius={[4, 4, 0, 0]} />
//                 <Bar dataKey="failed" fill={chartColors.magenta} radius={[4, 4, 0, 0]} />
//               </BarChart>
//             </ResponsiveContainer>
//           ) : (
//             <div className="state-empty" style={{ margin: 0 }}>No test runs logged yet — run a check from any project panel.</div>
//           )}
//         </div>

//         <div className="panel">
//           <div style={{ padding: "20px 22px 4px" }}>
//             <h3 style={{ fontFamily: "var(--font-display)", fontSize: 14, margin: 0 }}>Project Status</h3>
//           </div>
//           {data.summary.by_project.map((row) => {
//             const proj = PROJECTS.find((p) => p.id === row.project_id);
//             const pct = row.total ? Math.round((row.passed / row.total) * 100) : 0;
//             return (
//               <div className="project-row" key={row.project_id}>
//                 <div>
//                   <div className="name">{proj?.name || row.project_id}</div>
//                   <div className="meta">{row.last_run ? `last run ${timeAgo(row.last_run)}` : "no runs yet"}</div>
//                   <div className="bar-track" style={{ width: 140 }}>
//                     <div className="bar-fill" style={{ width: `${pct}%` }} />
//                   </div>
//                 </div>
//                 <div className="meta">{row.total || 0} runs</div>
//               </div>
//             );
//           })}
//         </div>
//       </div>

//       <div className="overview-grid" style={{ marginTop: 18 }}>
//         <div className="panel chart-panel">
//           <h3>Status Breakdown</h3>
//           <DonutChart
//             data={[
//               { label: "Pass", value: passed, color: "var(--cyan)" },
//               { label: "Fail", value: overall.failed || 0, color: "var(--magenta)" },
//               { label: "Error", value: overall.errored || 0, color: "var(--amber)" },
//             ]}
//           />
//         </div>

//         <div className="panel chart-panel">
//           <h3>Run Activity</h3>
//           <CalendarWidget
//             activityDates={[...new Set(data.recent.map((r) => r.created_at.slice(0, 10)))]}
//           />
//         </div>
//       </div>


      
//       <div className="panel" style={{ marginTop: 18 }}>
//         <div style={{ padding: "20px 22px 4px" }}>
//           <h3 style={{ fontFamily: "var(--font-display)", fontSize: 14, margin: 0 }}>Recent Activity</h3>
//         </div>
//         {data.recent.length === 0 ? (
//           <div className="state-empty">Nothing logged yet.</div>
//         ) : (
//           <div style={{ padding: "8px 22px 20px" }}>
//             <table className="data-table">
//               <thead>
//                 <tr><th>When</th><th>Project</th><th>Check</th><th>Status</th><th>Detail</th></tr>
//               </thead>
//               <tbody>
//                 {data.recent.map((r) => (
//                   <tr key={r.id}>
//                     <td>{timeAgo(r.created_at)}</td>
//                     <td style={{ color: "var(--text)" }}>{r.project_name}</td>
//                     <td>{TEST_TYPE_LABEL[r.test_type] || r.test_type}</td>
//                     <td className={r.status === "pass" ? "badge-pass" : r.status === "fail" ? "badge-fail" : "badge-pending"}>
//                       {r.status}
//                     </td>
//                     <td>{r.detail}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     </>
//   );
// }




import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api.js";
import { PROJECTS, timeAgo } from "../utils.js";
import StatCard from "./StatCard.jsx";
import DonutChart from "./DonutChart";
import CalendarWidget from "./CalendarWidget";
import { useTheme } from "../context/ThemeContext";

const TEST_TYPE_LABEL = {
  run: "Screenshot Run",
  prospect: "Prospect Mapping",
  aicall: "AI Call Check",
  duplicate: "Duplicate Check",
};

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { theme } = useTheme();

  // re-read CSS variables whenever the theme changes, so the chart repaints
  const [chartColors, setChartColors] = useState({});
  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    setChartColors({
      grid: styles.getPropertyValue("--border-soft").trim(),
      axis: styles.getPropertyValue("--text-faint").trim(),
      axisLine: styles.getPropertyValue("--border").trim(),
      tooltipBg: styles.getPropertyValue("--surface").trim(),
      tooltipBorder: styles.getPropertyValue("--border").trim(),
      text: styles.getPropertyValue("--text").trim(),
      cyan: styles.getPropertyValue("--cyan").trim(),
      magenta: styles.getPropertyValue("--magenta").trim(),
      amber: styles.getPropertyValue("--amber").trim(),
    });
  }, [theme]);

  useEffect(() => {
    let mounted = true;
    api.getAnalyticsOverview()
      .then((d) => { if (mounted) setData(d); })
      .catch((e) => { if (mounted) setError(e.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="panel">
        <div className="state-center">
          <div className="spinner" />
          <p className="muted">Loading analytics…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel">
        <div style={{ padding: 24 }}>
          <div className="result-bar error">Cannot reach backend — is api.py running? ({error})</div>
        </div>
      </div>
    );
  }

  const overall = data.summary.overall || {};
  const total = overall.total || 0;
  const passed = overall.passed || 0;
  const passRate = total ? Math.round((passed / total) * 100) : 0;

  const chartData = data.summary.by_project.map((row) => {
    const proj = PROJECTS.find((p) => p.id === row.project_id);
    return {
      name: proj ? proj.name.replace(".com", "").replace(".inc", "") : row.project_id,
      passed: row.passed || 0,
      failed: row.failed || 0,
    };
  });

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Total Test Runs" value={total} sub="across every project" />
        <StatCard label="Pass Rate" value={`${passRate}%`} sub={`${passed} of ${total} checks`} accent="cyan" />
        <StatCard label="Failures Logged" value={overall.failed || 0} sub="mismatches, missing records, timeouts" accent="magenta" />
        <StatCard label="Errors" value={overall.errored || 0} sub="driver / network failures" accent="amber" />
      </div>

      <div className="overview-grid">
        <div className="panel chart-panel">
          <h3>Pass / Fail by Project</h3>
          {chartData.some((c) => c.passed + c.failed > 0) ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="name" stroke={chartColors.axis} fontSize={11} tickLine={false} axisLine={{ stroke: chartColors.axisLine }} />
                <YAxis stroke={chartColors.axis} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: chartColors.tooltipBg, border: `1px solid ${chartColors.tooltipBorder}`, borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: chartColors.text }}
                />
                <Bar dataKey="passed" fill={chartColors.cyan} radius={[4, 4, 0, 0]} />
                <Bar dataKey="failed" fill={chartColors.magenta} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="state-empty" style={{ margin: 0 }}>No test runs logged yet — run a check from any project panel.</div>
          )}
        </div>

        <div className="panel">
          <div style={{ padding: "20px 22px 4px" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: 14, margin: 0 }}>Project Status</h3>
          </div>
          {data.summary.by_project.map((row) => {
            const proj = PROJECTS.find((p) => p.id === row.project_id);
            const pct = row.total ? Math.round((row.passed / row.total) * 100) : 0;
            return (
              <div className="project-row" key={row.project_id}>
                <div>
                  <div className="name">{proj?.name || row.project_id}</div>
                  <div className="meta">{row.last_run ? `last run ${timeAgo(row.last_run)}` : "no runs yet"}</div>
                  <div className="bar-track" style={{ width: 140 }}>
                    <div className="bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="meta">{row.total || 0} runs</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="overview-grid" style={{ marginTop: 18 }}>
        <div className="panel chart-panel">
          <h3>Status Breakdown</h3>
          <DonutChart
            data={[
              { label: "Pass", value: passed, color: "var(--cyan)" },
              { label: "Fail", value: overall.failed || 0, color: "var(--magenta)" },
              { label: "Error", value: overall.errored || 0, color: "var(--amber)" },
            ]}
          />
        </div>

        <div className="panel chart-panel">
          <h3>Run Activity</h3>
          <CalendarWidget
            activityDates={[...new Set(data.recent.map((r) => r.created_at.slice(0, 10)))]}
          />
        </div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div style={{ padding: "20px 22px 4px" }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 14, margin: 0 }}>Recent Activity</h3>
        </div>
        {data.recent.length === 0 ? (
          <div className="state-empty">Nothing logged yet.</div>
        ) : (
          <div style={{ padding: "8px 22px 20px" }}>
            <table className="data-table">
              <thead>
                <tr><th>When</th><th>Project</th><th>Check</th><th>Status</th><th>Detail</th></tr>
              </thead>
              <tbody>
                {data.recent.map((r) => (
                  <tr key={r.id}>
                    <td>{timeAgo(r.created_at)}</td>
                    <td style={{ color: "var(--text)" }}>{r.project_name}</td>
                    <td>{TEST_TYPE_LABEL[r.test_type] || r.test_type}</td>
                    <td className={r.status === "pass" ? "badge-pass" : r.status === "fail" ? "badge-fail" : "badge-pending"}>
                      {r.status}
                    </td>
                    <td>{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}