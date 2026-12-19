import { radius, sizes } from "../tokens";

const buttons = (t) => ({
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { borderRadius: radius, minHeight: sizes.control },
      containedPrimary: { boxShadow: `0 8px 20px ${t.shadow(0.22)}` },
    },
  },
  MuiIconButton: {
    styleOverrides: { root: { color: t.muted, borderRadius: radius } },
  },
});

export default buttons;
