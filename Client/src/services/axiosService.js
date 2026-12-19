import axios from "axios";
import { API_BASE_URL } from "@/config";

/**
 * Single configured axios instance used by ApiServices.
 * Add cross-cutting request/response behaviour (auth headers, refresh
 * tokens, logging) in the interceptors below.
 */
const axiosService = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 20000,
  headers: { Accept: "application/json" },
});

axiosService.interceptors.request.use((config) => {
  // e.g. config.headers.Authorization = `Bearer ${token}` once JWT auth is added
  return config;
});

axiosService.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export default axiosService;
