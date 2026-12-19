import { backgroundGradient } from "../tokens";

/** Page background, scrollbars and theme fades. */
const baseline = (t) => ({
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        background: backgroundGradient(t),
        backgroundAttachment: "fixed",
        color: t.text,
      },
      // Native controls (scrollbars, date pickers)
      ":root": {
        colorScheme: t.mode,
      },
      "@keyframes appear": { from: { opacity: 0 } },
      // Cross-fade between themes, see utils/viewTransition.js
      "::view-transition-old(root), ::view-transition-new(root)": { animationDuration: ".25s" },
      "*::-webkit-scrollbar": { width: 6 },
      "*::-webkit-scrollbar-thumb": {
        background: "rgba(127,127,127,.35)",
        borderRadius: 6,
      },
    },
  },
});

export default baseline;
