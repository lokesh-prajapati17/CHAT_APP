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
        <IconButton
          aria-label="New chat"
          onClick={onNewChat}
          sx={[
            {
              width: 40,
              height: 40,
            },
            (theme) => theme.glass.button,
          ]}
        >
          <Add sx={{ fontSize: 20 }} />
        </IconButton>
      </Tooltip>
    </PaneHeader>
  );
}
