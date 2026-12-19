/** Paper, dialogs, menus and popovers. */
const surfaces = (t) => ({
  MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
  MuiDialog: {
    styleOverrides: { paper: { borderRadius: 22, border: `1px solid ${t.line}` } },
  },
  MuiMenu: {
    styleOverrides: {
      paper: { borderRadius: 14, border: `1px solid ${t.line}`, boxShadow: `0 18px 40px ${t.shadow(0.14)}` },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        borderRadius: 10,
        margin: "2px 6px",
        "&:hover, &.Mui-focusVisible": { backgroundColor: t.accentSoft },
        "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: t.accentSoft, color: t.accent, fontWeight: 700 },
      },
    },
  },
  MuiPopover: { styleOverrides: { paper: { borderRadius: 14 } } },
});

export default surfaces;
