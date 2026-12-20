import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Reveal } from "@/Components/atoms";
import NavRail, { BottomNav } from "./NavRail";

/**
 * Navigation, a list and the open item side by side. Phones show one pane at
 * a time: the list, or the item when `showDetail` is true.
 * Leave out `sidebar` to give the item the full width.
 * A new `sidebarKey` or `detailKey` starts that pane fresh and animates it in.
 */
export default function SplitLayout({
  sidebar,
  sidebarKey,
  sidebarFrom = "left",
  showDetail,
  detailKey,
  children,
}) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  return (
    <Box
      sx={{
        display: "flex",
        height: "100%",
        overflow: "clip",
        bgcolor: "chat.panel",
      }}
    >
      {!isMobile && <NavRail />}
      {sidebar && (!isMobile || !showDetail) && (
        <Box
          component="aside"
          sx={{
            width: (theme) => (isMobile ? "100%" : theme.sizes.sidebar),
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            borderRight: isMobile ? 0 : 1,
            borderColor: "divider",
            overflow: "clip", // unlike "hidden", focusing a field cannot scroll it
          }}
        >
          <Reveal
            key={sidebarKey}
            from={sidebarFrom}
            sx={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {sidebar}
          </Reveal>
          {isMobile && <BottomNav />}
        </Box>
      )}
      {(!isMobile || showDetail) && (
        <Box
          component="section"
          sx={{ flex: 1, minWidth: 0, overflow: "clip" }}
        >
          <Reveal
            key={detailKey}
            from={isMobile ? "right" : "fade"}
            sx={{ height: "100%" }}
          >
            {children}
          </Reveal>
        </Box>
      )}
    </Box>
  );
}
