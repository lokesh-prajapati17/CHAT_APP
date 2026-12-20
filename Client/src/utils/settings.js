/** Same groups and defaults as the server's User model. */
export const DEFAULT_SETTINGS = {
  appearance: {
    mode: "system",
    theme: "violet",
    accent: "theme",
    chatColor: "theme",
    wallpaper: "default",
  },
};

/** Applies a partial change such as { appearance: { mode: "dark" } }. */
export const mergeSettings = (settings, patch = {}) =>
  Object.entries(patch).reduce(
    (merged, [group, values]) => ({
      ...merged,
      [group]: { ...merged[group], ...values },
    }),
    settings,
  );
