import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { SwapPane } from "@/Components/atoms";
import NavRail, { BottomNav } from "./NavRail";

/**
 * Navigation, a list and the open item side by side. Phones show one pane at
 * a time: the list, or the item when `showDetail` is true.
 * Leave out `sidebar` to give the item the full width.
 * A new `sidebarKey` or `detailKey` starts that pane fresh and animates the change.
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

  const layout = (
    <Box
      sx={[
        {
          display: "flex",
          height: "100%",
          boxSizing: "border-box",
          overflow: "clip",
          background: (theme) => theme.palette.chat.base,
        },
        (theme) => theme.glass.appFrame,
      ]}
    >
      {!isMobile && <NavRail />}
      {sidebar && (!isMobile || !showDetail) && (
        <Box
          component="aside"
          sx={[
            {
              width: (theme) => (isMobile ? "100%" : theme.sizes.sidebar),
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              borderRight: isMobile ? 0 : 1,
              borderColor: "divider",
              overflow: "clip", // unlike "hidden", focusing a field cannot scroll it
            },
            (theme) => theme.glass.aside,
          ]}
        >
          <SwapPane appear paneKey={sidebarKey} from={sidebarFrom}>
            {sidebar}
          </SwapPane>
          {isMobile && <BottomNav />}
        </Box>
      )}
      {(!isMobile || showDetail) && (
        <Box
          component="section"
          sx={{ flex: 1, minWidth: 0, overflow: "clip" }}
        >
          <SwapPane
            appear
            paneKey={detailKey}
            from={isMobile ? "right" : "fade"}
            sx={{ height: "100%" }}
          >
            {children}
          </SwapPane>
        </Box>
      )}
    </Box>
  );

  return (
    <Box
      sx={[
        { height: "100%", boxSizing: "border-box" },
        (theme) => theme.glass.page,
      ]}
    >
      {layout}
    </Box>
  );
}
