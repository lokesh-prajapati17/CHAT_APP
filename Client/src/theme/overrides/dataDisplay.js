/** Lists, badges, chips and avatars. */
const dataDisplay = (t) => ({
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: 14,
        "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: t.strong },
      },
    },
  },
  MuiBadge: { styleOverrides: { badge: { fontWeight: 800, fontSize: 11.5 } } },
  MuiChip: {
    styleOverrides: {
      root: { backgroundColor: t.surface, color: t.muted, fontWeight: 700, letterSpacing: "0.08em" },
    },
  },
  MuiAvatar: {
    styleOverrides: {
      root: { backgroundColor: t.avatarBg, color: t.text, fontWeight: 800, border: `1px solid ${t.line}` },
    },
  },
});

export default dataDisplay;
