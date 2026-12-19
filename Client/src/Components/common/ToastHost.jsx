import { ToastContainer } from "react-toastify";
import CheckCircle from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import InfoIcon from "@mui/icons-material/Info";
import WarningIcon from "@mui/icons-material/Warning";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";

const ICONS = { success: CheckCircle, info: InfoIcon, warning: WarningIcon, error: ErrorIcon };

/** Palette colour of each type; info uses the app's accent. */
const COLORS = { success: "success", info: "primary", warning: "warning", error: "error" };

const MAX_VISIBLE = 3; // the rest wait their turn

function ToastIcon({ type }) {
  const Icon = ICONS[type];
  return <Icon sx={{ fontSize: 24, color: `${COLORS[type]}.main` }} />;
}

const getStyles = ({ palette, shape, sizes, typography }) => ({
  "& .Toastify__toast-container": {
    // Below the header, so its buttons stay reachable
    top: `calc(${sizes.header}px + 12px + env(safe-area-inset-top))`,
    right: { xs: 12, sm: 16 },
    left: { xs: 12, sm: "auto" },
    width: { xs: "auto", sm: 380 },
  },
  "& .Toastify__toast": {
    width: "100%",
    minHeight: 56,
    mb: 1.25,
    p: "14px 44px 14px 16px", // room for the close button
    fontFamily: typography.fontFamily,
    color: "text.primary",
    bgcolor: "background.paper", // opaque, so it reads on any page or wallpaper
    border: "1px solid",
    overflow: "hidden", // keeps the progress bar inside the rounded corners
    borderRadius: `${shape.borderRadius}px`,
    boxShadow: `0 12px 32px ${palette.chat.shadow(0.22)}`,
    "@media (prefers-reduced-motion: reduce)": { animationDuration: "1ms" },
  },
  ...Object.fromEntries(
    Object.entries(COLORS).flatMap(([type, color]) => {
      const { main } = palette[color];
      return [
        [`& .Toastify__toast--${type}`, { borderColor: `color-mix(in srgb, ${main} 45%, transparent)` }],
        [`& .Toastify__progress-bar--${type}`, { background: main }],
      ];
    }),
  ),
  "& .Toastify__toast-icon": { width: 24, mr: 1.5 },
  "& .Toastify__close-button": {
    position: "absolute",
    top: "50%",
    right: 8,
    transform: "translateY(-50%)",
    width: 32,
    height: 32,
    display: "grid",
    placeItems: "center",
    borderRadius: "10px",
    color: "text.secondary",
    opacity: 1,
    "&:hover, &:focus-visible": { bgcolor: "action.hover", color: "text.primary" },
  },
  "& .Toastify__progress-bar--wrp, & .Toastify__progress-bar": { borderRadius: 0 },
  "& .Toastify__progress-bar--wrp": { height: 3 },
});

/** Where toasts appear. Render once, inside the theme; show them with toastService. */
export default function ToastHost() {
  const isPhone = useMediaQuery((theme) => theme.breakpoints.down("sm"));

  return (
    <Box sx={getStyles}>
      <ToastContainer
        position="top-right"
        icon={ToastIcon}
        limit={MAX_VISIBLE}
        newestOnTop
        closeOnClick={false} // lets people select and copy an error
        draggable={isPhone} // swipe away
        draggablePercent={40}
      />
    </Box>
  );
}
