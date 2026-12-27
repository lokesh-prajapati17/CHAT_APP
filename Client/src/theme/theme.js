import { createTheme } from "@mui/material/styles";
import componentOverrides from "./overrides";
import createGlass from "./glass";
import { createTokens, radius, sizes, space } from "./tokens";

/** Builds the MUI theme for one set of appearance settings. */
const createAppTheme = (appearance) => {
  const t = createTokens(appearance);
  const glass = createGlass(t);
  return createTheme({
    glass,
    sizes,
    space,
    palette: {
      mode: t.mode,
      primary: {
        main: t.accent,
        contrastText: t.onAccent,
      },
      secondary: { main: t.muted, contrastText: t.bg },
      error: { main: t.error, contrastText: t.onError },
      success: { main: t.success },
      warning: { main: t.warning },
      text: { primary: t.text, secondary: t.muted },
      divider: t.line,
      background: { default: t.bg, paper: t.paper },
      action: { selected: t.active, hover: t.active },
      // Custom tokens, usable in sx as e.g. bgcolor: "chat.surface"
      chat: t,
    },
    shape: { borderRadius: radius },
    typography: {
      fontFamily: '"Manrope", system-ui, -apple-system, "Segoe UI", sans-serif',
      h5: { fontWeight: 800, letterSpacing: "-0.01em" },
      h6: { fontWeight: 800 },
      button: { textTransform: "none", fontWeight: 700 },
    },
    components: componentOverrides(t, glass),
  });
};

export default createAppTheme;
