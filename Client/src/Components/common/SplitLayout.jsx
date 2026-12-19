import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import NavRail, { BottomNav } from "./NavRail";

/**
 * Navigation, a list and the open item side by side. Phones show one pane at
 * a time: the list, or the item when `showDetail` is true.
 */
export default function SplitLayout({ sidebar, showDetail, children }) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  return (
    <Box sx={{ display: "flex", height: "100%", overflow: "hidden", bgcolor: "chat.panel" }}>
      {!isMobile && <NavRail />}
      {(!isMobile || !showDetail) && (
        <Box
          component="aside"
          sx={{
            width: (theme) => (isMobile ? "100%" : theme.sizes.sidebar),
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            borderRight: isMobile ? 0 : 1,
            borderColor: "divider",
          }}
        >
          {sidebar}
          {isMobile && <BottomNav />}
        </Box>
      )}
      {(!isMobile || showDetail) && (
        <Box component="section" sx={{ flex: 1, minWidth: 0 }}>
          {children}
        </Box>
      )}
    </Box>
  );
}
