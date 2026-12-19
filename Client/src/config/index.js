export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
export const SOCKET_URL = API_BASE_URL;
export const APP_NAME = "E-chat";
export const MAX_IMAGE_SIZE_MB = 5; // must match the server's maxUploadSize
