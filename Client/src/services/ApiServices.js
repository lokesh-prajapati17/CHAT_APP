import axios from "axios";
import axiosService from "./axiosService";

/**
 * Error thrown by every ApiServices call, so callers can rely on a single
 * shape: `error.message` is always human readable.
 */
export class ApiError extends Error {
  constructor({
    message,
    status = 0,
    data = null,
    isCanceled = false,
    isNetworkError = false,
  }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.isCanceled = isCanceled;
    this.isNetworkError = isNetworkError;
  }
}

const normalizeError = (error) => {
  if (axios.isCancel(error)) {
    return new ApiError({ message: "Request canceled", isCanceled: true });
  }
  if (error.response) {
    const { status, data } = error.response;
    return new ApiError({
      status,
      data,
      message: data?.message || `Request failed with status ${status}`,
    });
  }
  if (error.request) {
    return new ApiError({
      message: "Unable to reach the server. Please check your connection.",
      isNetworkError: true,
    });
  }
  return new ApiError({ message: error.message || "Something went wrong" });
};

/**
 * The server wraps payloads as { success, message, data }. Callers get
 * `data` directly; the raw axios response is returned when
 * `config.rawResponse` is true.
 */
const request = async (promise, { rawResponse } = {}) => {
  try {
    const response = await promise;
    if (rawResponse) return response;
    const body = response.data;
    return body && typeof body === "object" && "data" in body
      ? body.data
      : body;
  } catch (error) {
    throw normalizeError(error);
  }
};

/** Accepts a FormData instance or a plain object (files, arrays and primitives). */
const toFormData = (payload = {}) => {
  if (payload instanceof FormData) return payload;
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(key, item));
    } else if (value instanceof Blob) {
      formData.append(key, value);
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, value);
    }
  });
  return formData;
};

const splitConfig = ({ rawResponse, ...axiosConfig } = {}) => [
  axiosConfig,
  { rawResponse },
];

const ApiServices = {
  callGet: (url, params, config) => {
    const [axiosConfig, options] = splitConfig(config);
    return request(axiosService.get(url, { ...axiosConfig, params }), options);
  },

  callPost: (url, data, config) => {
    const [axiosConfig, options] = splitConfig(config);
    return request(axiosService.post(url, data, axiosConfig), options);
  },

  callPut: (url, data, config) => {
    const [axiosConfig, options] = splitConfig(config);
    return request(axiosService.put(url, data, axiosConfig), options);
  },

  callDelete: (url, params, config) => {
    const [axiosConfig, options] = splitConfig(config);
    return request(
      axiosService.delete(url, { ...axiosConfig, params }),
      options,
    );
  },

  // Content-Type (with boundary) is set by the browser for FormData bodies.
  callFormdataPost: (url, data, config) => {
    const [axiosConfig, options] = splitConfig(config);
    return request(
      axiosService.post(url, toFormData(data), axiosConfig),
      options,
    );
  },

  callFormdataPut: (url, data, config) => {
    const [axiosConfig, options] = splitConfig(config);
    return request(
      axiosService.put(url, toFormData(data), axiosConfig),
      options,
    );
  },
};

export default ApiServices;
