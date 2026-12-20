import axios from "axios";
import { API_BASE_URL } from "@/config";
import { clearSession, getAccessToken } from "./session";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 20000,
  withCredentials: true,
});

/** Every failed call throws this, so `error.message` is always readable. */
class ApiError extends Error {
  constructor(error) {
    super(
      error.response?.data?.message ||
        (error.request && !error.response
          ? "Unable to reach the server. Please check your connection."
          : error.message),
    );
    this.name = "ApiError";
    this.status = error.response?.status ?? 0;
    this.errors = error.response?.data?.errors ?? {}; // one message per form field
    this.isCanceled = axios.isCancel(error);
  }
}

// Calls made before signing in pass `skipAuth: true`.
api.interceptors.request.use(async (config) => {
  if (!config.skipAuth)
    config.headers.Authorization = `Bearer ${await getAccessToken()}`;
  return config;
});

// The server answers { success, message, data }; callers get `data` directly.
api.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    const { config, response } = error;
    // The token was rejected: try once more with a new one.
    if (
      response?.status === 401 &&
      config &&
      !config.skipAuth &&
      !config.retried
    ) {
      clearSession();
      return api({ ...config, retried: true });
    }
    return Promise.reject(new ApiError(error));
  },
);

/** `config` is any axios config, such as `signal`. Form data calls take a plain object. */
const ApiServices = {
  callGet: (url, params, config) => api.get(url, { ...config, params }),
  callPost: (url, data, config) => api.post(url, data, config),
  callPut: (url, data, config) => api.put(url, data, config),
  callDelete: (url, params, config) => api.delete(url, { ...config, params }),
  callFormdataPost: (url, data, config) => api.postForm(url, data, config),
  callFormdataPut: (url, data, config) => api.putForm(url, data, config),
};

export default ApiServices;
