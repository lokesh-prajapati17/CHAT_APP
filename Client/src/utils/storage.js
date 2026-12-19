const USER_KEY = "e-chat-user";
const COLOR_MODE_KEY = "e-chat-color-mode";

const storage = {
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  setUser: (user) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => localStorage.removeItem(USER_KEY),

  /** Last mode used on this device, so the login page matches it after signing out. */
  getColorMode: () => {
    const mode = localStorage.getItem(COLOR_MODE_KEY);
    return mode === "light" || mode === "dark" ? mode : "system";
  },
  setColorMode: (mode) => localStorage.setItem(COLOR_MODE_KEY, mode),
};

export default storage;
