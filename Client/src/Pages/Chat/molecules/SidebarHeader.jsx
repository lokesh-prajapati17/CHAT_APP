import Add from "@mui/icons-material/Add";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { PaneHeader } from "@/Components/common";

export default function SidebarHeader({ onNewChat }) {
  return (
    <PaneHeader>
      <Typography variant="h5" component="h1" sx={{ flex: 1 }}>
        Chats
      </Typography>
      <Tooltip title="New Chat">
        <IconButton edge="end" aria-label="New chat" onClick={onNewChat}>
          <Add />
        </IconButton>
      </Tooltip>
    </PaneHeader>
  );
}
