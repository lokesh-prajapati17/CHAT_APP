import Box from "@mui/material/Box";

/** Top bar of a pane. Same height and side spacing on every page. */
export default function PaneHeader({ divider = false, children }) {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
        gap: (theme) => theme.space.item,
        height: (theme) => theme.sizes.header,
        px: (theme) => theme.space.edge,
        ...(divider && {
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "chat.bar",
        }),
      }}
    >
      {children}
    </Box>
  );
}
