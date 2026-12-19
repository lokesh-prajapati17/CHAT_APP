import { createTheme } from "@mui/material/styles";
import componentOverrides from "./overrides";
import { palettes } from "./tokens";

const createAppTheme = (t) =>
  createTheme({
    palette: {
      mode: t.mode,
      primary: { main: t.accent, dark: t.accentHover, contrastText: t.onAccent },
      secondary: { main: t.muted, contrastText: t.gradient[0] },
      error: { main: t.error, contrastText: t.onError },
      text: { primary: t.text, secondary: t.muted },
      divider: t.line,
      background: { default: t.gradient[1], paper: t.paper },
      action: { selected: t.strong, hover: t.hover },
      // Custom tokens, usable in sx as e.g. bgcolor: "chat.surface"
      chat: t,
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"Manrope", system-ui, -apple-system, "Segoe UI", sans-serif',
      h5: { fontWeight: 800, letterSpacing: "-0.01em" },
      h6: { fontWeight: 800 },
      button: { textTransform: "none", fontWeight: 700 },
    },
    components: componentOverrides(t),
  });

const themes = {
  light: createAppTheme(palettes.light),
  dark: createAppTheme(palettes.dark),
};

export default themes;
