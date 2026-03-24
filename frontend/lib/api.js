const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000/api/v1";
const TOKEN_KEY = "workflow_ops_token";
const REFRESH_TOKEN_KEY = "workflow_ops_refresh_token";

export function getAuthToken() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function setAuthToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

function getRefreshToken() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(REFRESH_TOKEN_KEY) || "";
}

function setRefreshToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

async function rawRequest(path, options = {}) {
  const token = getAuthToken();
  const baseHeaders = { "Content-Type": "application/json" };
  if (token) baseHeaders.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      ...baseHeaders,
      ...(options.headers || {}),
    },
    ...options,
  });
  const text = await res.text();
  const payload = text ? safeParseJson(text) : {};

  return { ok: res.ok, status: res.status, payload };
}

export async function api(path, options = {}) {
  const first = await rawRequest(path, options);
  if (first.ok) return first.payload;

  // Attempt silent refresh once on auth failures.
  if (first.status === 401 && !path.startsWith("/auth/")) {
    const refreshed = await refreshSession();
    if (refreshed) {
      const second = await rawRequest(path, options);
      if (second.ok) return second.payload;
      throw new Error(second.payload?.message || `Request failed (${second.status})`);
    }
  }

  throw new Error(first.payload?.message || `Request failed (${first.status})`);
}

function safeParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

export { API_BASE };

export async function login(email, password) {
  const payload = await api("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (payload?.accessToken) setAuthToken(payload.accessToken);
  if (payload?.refreshToken) setRefreshToken(payload.refreshToken);
  return payload;
}

export async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  const response = await rawRequest("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) {
    clearAuthToken();
    return false;
  }
  if (response.payload?.accessToken) setAuthToken(response.payload.accessToken);
  if (response.payload?.refreshToken) setRefreshToken(response.payload.refreshToken);
  return true;
}

export async function logout() {
  const refreshToken = getRefreshToken();
  if (refreshToken) {
    await rawRequest("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  }
  clearAuthToken();
}

