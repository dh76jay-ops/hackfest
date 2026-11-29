const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Server se connect nahi ho paya. Baad mein try karo.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && auth) logout();
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

export const signup = (name, email, password) =>
  request("/api/signup", { method: "POST", body: { name, email, password } });

export async function login(email, password) {
  const data = await request("/api/login", { method: "POST", body: { email, password } });
  localStorage.setItem("token", data.token);
  localStorage.setItem("userName", data.name || "");
  localStorage.setItem("role", data.role || "user");
  return data;
}

export function logout() {
  ["token", "userName", "role"].forEach((k) => localStorage.removeItem(k));
}

export const isLoggedIn = () => !!localStorage.getItem("token");
export const isAdmin = () => localStorage.getItem("role") === "admin";

export const registerForHackathon = (form) =>
  request("/api/register", { method: "POST", body: form });

export const sendFeedback = (form) =>
  request("/api/feedback", { method: "POST", body: form });

export const getAdminData = async () => {
  const [stats, users, registrations, feedback] = await Promise.all([
    request("/api/admin/stats", { auth: true }),
    request("/api/admin/users", { auth: true }),
    request("/api/admin/registrations", { auth: true }),
    request("/api/admin/feedback", { auth: true }),
  ]);
  return { stats, users, registrations, feedback };
};