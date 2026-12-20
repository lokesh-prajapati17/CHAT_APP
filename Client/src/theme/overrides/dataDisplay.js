import { radius } from "../tokens";

/** Lists, badges, chips and avatars. */
const dataDisplay = (t) => ({
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: radius,
        padding: "8px 12px",
        "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: t.active },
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
        backgroundColor: t.field,
        color: t.text,
        fontWeight: 800,
        border: `1px solid ${t.line}`,
      },
    },
  },
});

export default dataDisplay;
