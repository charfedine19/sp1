// All API calls use relative /api paths → Vite proxy forwards to localhost:5000
// This avoids CORS errors entirely (no cross-origin request is made by the browser)

const BASE = "/api";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});

const handleResponse = async (res) => {
  let data = {};
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) throw new Error(data.error || data.message || `HTTP ${res.status}`);
  return data;
};

// ─── Auth (named exports) ─────────────────────────────────────────
export const login = async (email, password) => {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
};

export const getMe = async () => {
  const res = await fetch(`${BASE}/auth/me`, { headers: authHeaders() });
  return handleResponse(res);
};

export const logout = async () => {
  // Soft logout (server stateless JWT). Endpoint is optional.
  try {
    await fetch(`${BASE}/auth/logout`, { method: "POST", headers: authHeaders() });
  } catch { /* ignore network errors */ }
};

// ─── Reports / KPIs / Activity / Power BI ─────────────────────────
export const getReports  = () => fetch(`${BASE}/reports`,  { headers: authHeaders() }).then(handleResponse);
export const getKpis     = () => fetch(`${BASE}/kpis`,     { headers: authHeaders() }).then(handleResponse);
export const getActivity = () => fetch(`${BASE}/activity`, { headers: authHeaders() }).then(handleResponse);

export const getPowerBIToken = (reportId) =>
  fetch(`${BASE}/powerbi/token`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ reportId }),
  }).then(handleResponse);

// ─── Namespace exports (used by AuthContext) ──────────────────────
export const authAPI = {
  login,
  logout,
  me: getMe,
};

export const reportsAPI  = { getAll: getReports };
export const kpiAPI      = { getAll: getKpis };
export const activityAPI = { getRecent: getActivity };
export const powerbiAPI  = { getEmbedToken: getPowerBIToken };
