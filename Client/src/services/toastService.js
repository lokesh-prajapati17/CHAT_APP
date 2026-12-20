import { toast } from "react-toastify";
import ToastContent from "@/Components/atoms/ToastContent";

/** Errors stay longest: they are the ones that need reading. */
const DURATIONS = { success: 3000, info: 4000, warning: 5000, error: 6000 };

/** Problems interrupt a screen reader; the rest waits its turn. */
const ROLES = {
  success: "status",
  info: "status",
  warning: "alert",
  error: "alert",
};

const show = (
  type,
  message,
  { title, id = `${type}:${message}`, duration = DURATIONS[type] } = {},
) => {
  const options = {
    type,
    role: ROLES[type],
    data: { title, message },
    autoClose: duration,
  };
  // The same toast again: keep the one on screen instead of stacking copies.
  if (toast.isActive(id)) toast.update(id, options);
  else toast(ToastContent, { ...options, toastId: id });
  return id;
};

/**
 * The only place that shows toasts. Every call takes a message and, if needed:
 * `title`    bold line above the message
 * `duration` in ms, or `false` to stay until closed
 * `id`       toasts with the same id replace each other (default: type + message)
 */
const toastService = {
  success: (message, options) => show("success", message, options),
  info: (message, options) => show("info", message, options),
  warning: (message, options) => show("warning", message, options),
  error: (message, options) => show("error", message, options),

  /**
   * For a failed API call. Says nothing when the call was cancelled, or when
   * the session ended: AuthProvider reports that once for all calls.
   */
  apiError: (error, options) => {
    if (error.isCanceled || error.status === 401) return undefined;
    return show("error", error.message, options);
  },

  dismiss: (id) => toast.dismiss(id),
};

export default toastService;
