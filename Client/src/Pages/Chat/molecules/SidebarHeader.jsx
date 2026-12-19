import { useState } from "react";
import { Link } from "react-router";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import { PaneHeader } from "@/Components/common";
import useAuth from "@/hooks/useAuth";
import useSettings from "@/hooks/useSettings";
import { SETTINGS_PATHS } from "@/Pages/Settings/Services/constants";
import { Add } from "@mui/icons-material";
import { Tooltip } from "@mui/material";

const buttonSx = { width: 44, height: 44 };

export default function SidebarHeader({ onNewChat }) {
  const { logout } = useAuth();
  const { isDark, toggleMode } = useSettings();
  const [menuAnchor, setMenuAnchor] = useState(null);

  const switchMode = () => {
    setMenuAnchor(null);
    toggleMode();
  };

  return (
    <PaneHeader>
      <Typography variant="h5" component="h1" sx={{ flex: 1 }}>
        Chats
      </Typography>
      <Box sx={{ display: "flex", gap: 0.25 }}>
        <Tooltip title="New Chat">
          <IconButton>
            <Add />
          </IconButton>
        </Tooltip>
      </Box>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem component={Link} to={SETTINGS_PATHS.HOME}>
          Settings
        </MenuItem>
        <MenuItem onClick={switchMode}>
          {isDark ? "Light mode" : "Dark mode"}
        </MenuItem>
        <MenuItem onClick={logout}>Logout</MenuItem>
      </Menu>
    </PaneHeader>
  );
}
