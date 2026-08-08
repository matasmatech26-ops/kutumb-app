const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const TOKEN_KEY = "kutumb_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

// Builds a "?member=...&month=..." query string, omitting "All"/"all"/falsy
// values so callers can just pass through whatever the UI currently has
// selected without worrying about the "no filter" case themselves.
function buildQuery({ member, month } = {}) {
  const params = new URLSearchParams();
  if (member && member !== "All") params.set("member", member);
  if (month && month !== "all") params.set("month", month);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload, auth: false }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload, auth: false }),
  me: () => request("/auth/me"),

  members: () => request("/members"),
  addMember: (name) => request("/members", { method: "POST", body: { name } }),
  deleteMember: (id) => request(`/members/${id}`, { method: "DELETE" }),

  accounts: () => request("/accounts"),

  incomes: (filters) => request(`/income${buildQuery(filters)}`),
  addIncome: (payload) => request("/income", { method: "POST", body: payload }),
  deleteIncome: (id) => request(`/income/${id}`, { method: "DELETE" }),

  expenses: (filters) => request(`/expenses${buildQuery(filters)}`),
  addExpense: (payload) => request("/expenses", { method: "POST", body: payload }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: "DELETE" }),

  investments: (filters) => request(`/investments${buildQuery(filters)}`),
  addInvestment: (payload) => request("/investments", { method: "POST", body: payload }),
  deleteInvestment: (id) => request(`/investments/${id}`, { method: "DELETE" }),

  loans: () => request("/loans"),
  bills: () => request("/bills"),

  summary: (filters) => request(`/dashboard/summary${buildQuery(filters)}`),

  async exportCsv(filters) {
    const res = await fetch(`${BASE_URL}/export/csv${buildQuery(filters)}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error("Failed to export CSV");
    return res.blob();
  },
};

export { BASE_URL };
