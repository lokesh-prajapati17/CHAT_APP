import { radius } from "../tokens";

/** Paper, and everything that floats over the page. */
const surfaces = (t, glass) => ({
  MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
  MuiPopover: {
    styleOverrides: { paper: { borderRadius: radius, ...glass.float } },
  },
  MuiDialog: {
    styleOverrides: {
      paper: {
        "&:not(.MuiDialog-paperFullScreen)": { borderRadius: 24, ...glass.float },
      },
      paperFullScreen: { background: t.base },
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      root: { "&:not(.MuiBackdrop-invisible)": glass.backdrop },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        padding: "6px 10px",
        borderRadius: 10,
        backgroundColor: t.text,
        color: t.bg,
        fontSize: 12.5,
        fontWeight: 600,
      },
    },
  },
});

export default surfaces;
