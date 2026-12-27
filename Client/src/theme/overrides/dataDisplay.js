import { radius } from "../tokens";

/** Lists, badges, chips and avatars. */
const dataDisplay = (t, glass) => ({
  MuiListItemButton: {
    styleOverrides: {
      root: {
        ...glass.row,
      },
    },
  },
  MuiListItemIcon: { styleOverrides: { root: { minWidth: 36 } } },
  MuiListItemText: { styleOverrides: { root: { margin: 0 } } },
  MuiBadge: { styleOverrides: { badge: { fontWeight: 800, fontSize: 11.5 } } },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: radius,
        backgroundColor: t.surface,
        color: t.muted,
        fontWeight: 700,
        letterSpacing: "0.08em",
      },
    },
  },
  MuiSkeleton: {
    defaultProps: { animation: "wave" },
    styleOverrides: {
      root: {
        "@media (prefers-reduced-motion: reduce)": {
          "&::after": { animation: "none" },
        },
      },
    },
  },
  MuiAvatar: {
    styleOverrides: {
      root: {
        fontWeight: 800,
        border: `1px solid ${t.line}`,
        // Also where a component sets another background, so the text stays readable
        "&&": { backgroundColor: t.avatar[0], color: t.avatar[1] },
      },
    },
  },
});

export default dataDisplay;
