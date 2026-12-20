export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/$/, "");
export const SOCKET_URL = API_BASE_URL;
export const APP_NAME = "Talknest"; // also in index.html
export const LOGO_URL = "/logo.svg"; // in public/, shared with the browser tab
export const MAX_IMAGE_SIZE_MB = 5; // must match the server's maxAvatarSize
export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]; // must match the server's upload.js
