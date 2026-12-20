import { radius } from "../tokens";

/** Paper and popovers. */
const surfaces = () => ({
  MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
  MuiPopover: { styleOverrides: { paper: { borderRadius: radius } } },
});

export default surfaces;
