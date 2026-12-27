import { radius, sizes } from "../tokens";

const buttons = (t, glass) => ({
  // Everything that can be pressed gives a little under the finger.
  MuiButtonBase: {
    styleOverrides: {
      root: {
        "&&": {
          transition:
            "background-color .2s, border-color .2s, box-shadow .2s, color .2s, scale .16s ease-out",
        },
        "&:active": { scale: "0.97" },
        "@media (prefers-reduced-motion: reduce)": {
          "&:active": { scale: "none" },
        },
      },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { borderRadius: radius, minHeight: sizes.control },
    },
    variants: [
      {
        props: { variant: "contained", color: "primary" },
        style: {
          "&:not(.Mui-disabled)": glass.button,
        },
      },
    ],
  },
  MuiIconButton: {
    styleOverrides: {
      root: {
        width: sizes.control,
        height: sizes.control,
        color: t.muted,
        borderRadius: radius,
      },
    },
  },
});

export default buttons;
