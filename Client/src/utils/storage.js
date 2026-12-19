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

  /** "light", "dark", or null when the user has not chosen yet. */
  getColorMode: () => {
    const mode = localStorage.getItem(COLOR_MODE_KEY);
    return mode === "light" || mode === "dark" ? mode : null;
  },
  setColorMode: (mode) => localStorage.setItem(COLOR_MODE_KEY, mode),
};

export default storage;
