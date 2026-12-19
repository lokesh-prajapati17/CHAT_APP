import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import { MoreIcon, PencilIcon } from "@/Components/atoms/Icons";
import useAuth from "@/hooks/useAuth";
import useColorMode from "@/hooks/useColorMode";

const buttonSx = { width: 44, height: 44 };

export default function SidebarHeader({ onNewChat, onOpenProfile }) {
  const { logout } = useAuth();
  const { isDark, toggleMode } = useColorMode();
  const [menuAnchor, setMenuAnchor] = useState(null);

  const openProfile = () => {
    setMenuAnchor(null);
    onOpenProfile();
  };

  const switchMode = () => {
    setMenuAnchor(null);
    toggleMode();
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        pl: 2.75,
        pr: 2,
        pt: 2.5,
        pb: 1.5,
      }}
    >
      <Typography variant="h5" component="h1" sx={{ fontSize: { xs: 28, md: 24 } }}>
        Chats
      </Typography>
      <Box sx={{ display: "flex", gap: 0.25 }}>
        <IconButton aria-label="New chat" onClick={onNewChat} sx={buttonSx}>
          <PencilIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <IconButton aria-label="Open menu" onClick={(e) => setMenuAnchor(e.currentTarget)} sx={buttonSx}>
          <MoreIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
        <MenuItem onClick={openProfile}>Profile</MenuItem>
        <MenuItem onClick={switchMode}>{isDark ? "Light mode" : "Dark mode"}</MenuItem>
        <MenuItem onClick={logout}>Logout</MenuItem>
      </Menu>
    </Box>
  );
}
