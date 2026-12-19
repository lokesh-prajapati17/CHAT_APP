import { backgroundGradient, radius } from "../tokens";

/** Page background, scrollbars and toast colours. */
const baseline = (t) => ({
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        background: backgroundGradient(t),
        backgroundAttachment: "fixed",
        color: t.text,
      },
      // Native controls (scrollbars, date pickers) and react-toastify
      ":root": {
        colorScheme: t.mode,
        "--toastify-font-family": '"Manrope", system-ui, sans-serif',
        "--toastify-color-light": t.paper,
        "--toastify-text-color-light": t.text,
        "--toastify-color-success": t.accent,
        "--toastify-color-info": t.accent,
        "--toastify-color-error": t.error,
        "--toastify-toast-bd-radius": `${radius}px`,
      },
      "*::-webkit-scrollbar": { width: 6 },
      "*::-webkit-scrollbar-thumb": {
        background: "rgba(127,127,127,.35)",
        borderRadius: 6,
      },
    },
  },
});

export default baseline;
