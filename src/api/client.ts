import axios from "axios";

const TOKEN_KEY = "rs_admin_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function apiBase(): string {
  return (
    import.meta.env.VITE_API_BASE_URL?.trim() ||
    "http://127.0.0.1:8000"
  ).replace(/\/$/, "");
}

export const api = axios.create({
  baseURL: apiBase(),
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const t = getToken();
  if (t) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});
