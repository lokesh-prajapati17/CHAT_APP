import { radius } from "../tokens";

/** Paper and popovers. */
const surfaces = (t) => ({
  MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
  MuiPopover: {
    styleOverrides: {
      paper: {
        borderRadius: radius,
        border: `1px solid ${t.line}`,
        boxShadow: `0 10px 30px ${t.shadow(0.18)}`,
      },
    },
  },
});

export default surfaces;
