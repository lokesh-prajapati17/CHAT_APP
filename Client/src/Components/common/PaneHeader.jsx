import Box from "@mui/material/Box";

/** Top bar of a pane. Same height on every page; see-through, over the pane's background. */
export default function PaneHeader({ children }) {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
        gap: (theme) => theme.space.item,
        height: (theme) => theme.sizes.header,
        px: "18px",
      }}
    >
      {children}
    </Box>
  );
}
