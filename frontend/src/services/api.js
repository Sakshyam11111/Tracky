import axios from "axios";

export const TOKEN_KEY = "trackly_token";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((r) => r, (error) => {
  const isAuthCall = error.config?.url?.startsWith("/auth/");
  if (error.response?.status === 401 && !isAuthCall) {
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event("trackly:logout"));
  }
  return Promise.reject(error);
});

export const errorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || (error?.request ? "Cannot reach the server" : fallback);

export default api;
