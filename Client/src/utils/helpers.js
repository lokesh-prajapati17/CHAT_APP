import { API_BASE_URL } from "@/config";

/** Turns a server-relative path such as "/uploads/x.png" into a full URL. */
export const getAssetUrl = (path) => {
  if (!path) return undefined;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${API_BASE_URL}${path}`;
};

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export const formatDay = (date) => {
  const day = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (day.toDateString() === today.toDateString()) return "Today";
  if (day.toDateString() === yesterday.toDateString()) return "Yesterday";
  return day.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/** Short label for the chat list: "10:18", "Yesterday", "Thu" or "12 Dec". */
export const formatListTime = (date) => {
  const label = formatDay(date);
  if (label === "Today") return formatTime(date);
  if (label === "Yesterday") return label;

  const day = new Date(date);
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  weekAgo.setHours(0, 0, 0, 0);
  return day >= weekAgo
    ? day.toLocaleDateString([], { weekday: "short" })
    : day.toLocaleDateString([], { day: "numeric", month: "short" });
};

/** A group's name, or a person's full name, or the username for accounts that have not set one. */
export const getDisplayName = (chat) => chat?.name || chat?.fullName || chat?.username || "";

/** "Riya Sharma" -> "RS", "Mummy" -> "M" */
export const getInitials = (name = "") =>
  name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

/** "Plan 2026.PDF" -> "pdf" */
export const getExtension = (name) =>
  name.includes(".") ? name.split(".").pop().toLowerCase() : "";

/** "1.4 MB" */
export const formatFileSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const ATTACHMENT_LABELS = { image: "📷 Photo", video: "🎥 Video" };

/** The message in one line. An attachment without text gets a label. */
export const getMessageText = ({ text, deleted, attachment }) => {
  if (deleted) return "This message was deleted";
  if (text || !attachment) return text;
  return ATTACHMENT_LABELS[attachment.kind] ?? `📄 ${attachment.name}`;
};
