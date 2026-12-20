import { Link } from "react-router";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { BackIcon } from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import { SETTINGS_PATHS } from "../Services/constants";

/** Title bar and scrolling body around the open section. */
export default function SettingsPanel({ section }) {
  const { label, Component } = section;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: (theme) => theme.palette.chat.base,
      }}
    >
      <PaneHeader divider>
        <IconButton
          edge="start"
          component={Link}
          to={SETTINGS_PATHS.HOME}
          aria-label="Back to settings"
          sx={{ display: { md: "none" } }}
        >
          <BackIcon />
        </IconButton>
        <Typography variant="h6" component="h2">
          {label}
        </Typography>
      </PaneHeader>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          p: (theme) => theme.space.edge,
        }}
      >
        <Component />
      </Box>
    </Box>
  );
}
