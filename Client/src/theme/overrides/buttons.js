const buttons = (t) => ({
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { borderRadius: 14, minHeight: 44 },
      containedPrimary: { boxShadow: `0 8px 20px ${t.shadow(0.22)}` },
    },
  },
  MuiIconButton: {
    styleOverrides: { root: { color: t.muted, borderRadius: 12 } },
  },
});

export default buttons;
