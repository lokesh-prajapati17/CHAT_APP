import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import useMediaQuery from "@mui/material/useMediaQuery";
import { ColorModeContext } from "./ColorModeContext";
import storage from "@/utils/storage";
import themes from "@/theme/theme";

/** Follows the device's light/dark setting until the user picks a mode. */
export default function ColorModeProvider({ children }) {
  const deviceIsDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: true });
  const [savedMode, setSavedMode] = useState(() => storage.getColorMode());
  const mode = savedMode ?? (deviceIsDark ? "dark" : "light");
  const theme = themes[mode];

  const toggleMode = useCallback(() => {
    const next = mode === "dark" ? "light" : "dark";
    storage.setColorMode(next);
    setSavedMode(next);
  }, [mode]);

  // Browser toolbar colour on phones
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme.palette.background.default);
  }, [theme]);

  const value = useMemo(() => ({ mode, isDark: mode === "dark", toggleMode }), [mode, toggleMode]);

  return (
    <ColorModeContext value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext>
  );
}
