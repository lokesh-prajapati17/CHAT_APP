import { useCallback, useEffect, useMemo, useRef } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import useMediaQuery from "@mui/material/useMediaQuery";
import { SettingsContext } from "./SettingsContext";
import useAuth from "@/hooks/useAuth";
import createAppTheme from "@/theme/theme";
import { keepKnownChoices } from "@/theme/tokens";
import toastService from "@/services/toastService";
import storage from "@/utils/storage";
import { withViewTransition } from "@/utils/viewTransition";
import { DEFAULT_SETTINGS, mergeSettings } from "@/utils/settings";
import userApiServices from "@/Pages/User/Services/userApiServices";

/**
 * Settings live on the signed-in user, so there is no second copy to keep in
 * sync. This provider turns them into a theme and saves changes.
 */
export default function SettingsProvider({ children }) {
  const { user, updateUser } = useAuth();
  const userId = user?._id;
  const savedSettings = user?.settings;
  const deviceIsDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: true });

  const settings = useMemo(() => {
    const merged = mergeSettings(
      DEFAULT_SETTINGS,
      userId
        ? savedSettings
        : { appearance: { ...storage.getColors(), mode: storage.getColorMode() } }
    );
    return { ...merged, appearance: keepKnownChoices(merged.appearance, DEFAULT_SETTINGS.appearance) };
  }, [userId, savedSettings]);

  const { mode: savedMode, theme: themeKey, accent, chatColor, wallpaper } = settings.appearance;
  const deviceMode = deviceIsDark ? "dark" : "light";
  const mode = savedMode === "system" ? deviceMode : savedMode;
  const theme = useMemo(
    () => createAppTheme({ mode, theme: themeKey, accent, chatColor, wallpaper }),
    [mode, themeKey, accent, chatColor, wallpaper]
  );

  useEffect(() => storage.setColorMode(savedMode), [savedMode]);
  useEffect(
    () => storage.setColors({ theme: themeKey, accent, chatColor }),
    [themeKey, accent, chatColor]
  );

  // Browser toolbar colour on phones
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme.palette.background.default);
  }, [theme]);

  // Requests run one at a time, so quick clicks are saved in the order they were made.
  const saves = useRef({ queue: Promise.resolve(), pending: 0, confirmed: null });

  /** Shows `patch` at once, then settles on what the server stored. Resolves to true when saved. */
  const updateSettings = useCallback(
    (patch) => {
      const current = saves.current;
      const setSettings = (update) =>
        updateUser((prev) => (prev?._id === userId ? { ...prev, settings: update(prev.settings) } : prev));

      if (current.pending === 0) current.confirmed = settings;
      current.pending += 1;
      const shown = withViewTransition(() =>
        setSettings((prev) => mergeSettings(mergeSettings(DEFAULT_SETTINGS, prev), patch))
      );

      current.queue = current.queue
        .then(() => shown)
        .then(() => userApiServices.updateSettings(patch))
        .then((updatedUser) => {
          current.confirmed = updatedUser.settings;
          return true;
        })
        .catch((error) => {
          toastService.apiError(error, { title: "Setting not saved" });
          return false;
        })
        .finally(() => {
          current.pending -= 1;
          if (current.pending === 0) setSettings(() => current.confirmed);
        });
      return current.queue;
    },
    [userId, settings, updateUser]
  );

  const value = useMemo(
    () => ({
      settings,
      mode,
      deviceMode,
      isDark: mode === "dark",
      toggleMode: () => updateSettings({ appearance: { mode: mode === "dark" ? "light" : "dark" } }),
      updateSettings,
    }),
    [settings, mode, deviceMode, updateSettings]
  );

  return (
    <SettingsContext value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </SettingsContext>
  );
}
