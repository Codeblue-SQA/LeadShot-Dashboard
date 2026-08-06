export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.error || detail;
    } catch {
      /* non-json error body */
    }
    throw new Error(detail);
  }
  return res.json();
}

// export const api = {
//   getProjects: () => request("/projects"),
//   getScreenshots: (folder, label) =>
//     request(`/screenshots/${folder}?label=${label}`),
//   getAutoScreenshots: (folder) => request(`/screenshots-auto/${folder}`),
//   runProject: (id) => request(`/run/${id}`, { method: "POST" }),
//   runProspectTest: (id) => request(`/api/test/prospect/${id}`, { method: "POST" }),
//   runAiCallTest: (id) => request(`/api/test/aicall/${id}`, { method: "POST" }),
//   checkDuplicates: (name, email) =>
//     request(`/api/check-duplicate-across-bases`, {
//       method: "POST",
//       body: JSON.stringify({ name, email }),
//     }),
//   getPipeline: (projectId, email) =>
//     request(`/api/leads/pipeline/${projectId}?email=${encodeURIComponent(email)}`),
//   getAnalyticsOverview: () => request("/api/analytics/overview"),
//   getRuns: (projectId, limit = 50) =>
//     request(`/api/analytics/runs?project_id=${projectId || ""}&limit=${limit}`),

// getLeadInfo: (projectId, email) =>
//   fetch(`${API_URL}/api/lead-info/${projectId}?email=${encodeURIComponent(email)}`)
//     .then((res) => res.json()),
// };


export const api = {
  getProjects: () => request("/projects"),
  getScreenshots: (folder, label) =>
    request(`/screenshots/${folder}?label=${label}`),
  getAutoScreenshots: (folder) => request(`/screenshots-auto/${folder}`),
  runProject: (id) => request(`/run/${id}`, { method: "POST" }),
  runProspectTest: (id) => request(`/api/test/prospect/${id}`, { method: "POST" }),
  runAiCallTest: (id) => request(`/api/test/aicall/${id}`, { method: "POST" }),
  checkDuplicates: (name, email) =>
    request(`/api/check-duplicate-across-bases`, {
      method: "POST",
      body: JSON.stringify({ name, email }),
    }),
  getPipeline: (projectId, email) =>
    request(`/api/leads/pipeline/${projectId}?email=${encodeURIComponent(email)}`),
  getAnalyticsOverview: () => request("/api/analytics/overview"),
  getRuns: (projectId, limit = 50) =>
    request(`/api/analytics/runs?project_id=${projectId || ""}&limit=${limit}`),
  getLeadInfo: (projectId, email) =>
    request(`/api/lead-info/${projectId}?email=${encodeURIComponent(email)}`),
  getLeadsToday: (projectId) => request(`/api/leads/today/${projectId}`),
};
