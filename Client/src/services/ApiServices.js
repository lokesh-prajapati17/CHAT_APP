import axios from "axios";
import { API_BASE_URL } from "@/config";

const api = axios.create({ baseURL: `${API_BASE_URL}/api`, timeout: 20000 });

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
    this.isCanceled = axios.isCancel(error);
  }
}

// The server answers { success, message, data }; callers get `data` directly.
api.interceptors.response.use(
  (response) => response.data.data,
  (error) => Promise.reject(new ApiError(error)),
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
