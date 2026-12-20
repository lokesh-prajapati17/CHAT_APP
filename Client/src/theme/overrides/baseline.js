/** Page background, scrollbars and theme fades. */
const baseline = (t) => ({
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        background: t.base,
        backgroundAttachment: "fixed",
        color: t.text,
      },
      // Native controls (scrollbars, date pickers)
      ":root": {
        colorScheme: t.mode,
      },
      "@keyframes appear": { from: { opacity: 0 } },
      // Cross-fade between themes, see utils/viewTransition.js
      "::view-transition-old(root), ::view-transition-new(root)": {
        animationDuration: ".25s",
      },
      "*::-webkit-scrollbar": { width: 1, height: 1 },
      "*::-webkit-scrollbar-thumb": {
        background: "rgba(127,127,127,.6)", // strong enough to see at 1px
      },
      // Firefox has no exact width. Chrome would ignore the 1px if it saw this.
      "@supports not selector(::-webkit-scrollbar)": {
        "*": { scrollbarWidth: "thin" },
      },
    },
  },
});

export default baseline;
