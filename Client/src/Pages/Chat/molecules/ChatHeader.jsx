import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { UserAvatar } from "@/Components/atoms";
import { PaneHeader } from "@/Components/common";
import {
  BackIcon,
  PhoneIcon,
  SearchIcon,
  VideoIcon,
} from "@/Components/atoms/Icons";
import { comingSoon } from "@/utils/comingSoon";

const buttonSx = { width: 44, height: 44 };

export default function ChatHeader({
  contact,
  online,
  searchOpen,
  onToggleSearch,
  onBack,
}) {
  return (
    <PaneHeader divider>
      {onBack && (
        <IconButton
          edge="start"
          aria-label="Back to contacts"
          onClick={onBack}
          sx={buttonSx}
        >
          <BackIcon />
        </IconButton>
      )}
      <UserAvatar user={contact} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          noWrap
          sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.35 }}
        >
          {contact.username}
        </Typography>
        <Typography
          noWrap
          sx={{
            fontSize: 12.5,
            fontWeight: 600,
            color: online ? "primary.main" : "text.secondary",
          }}
        >
          {online ? "online" : "offline"}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", gap: { xs: 0, md: 0.5 } }}>
        <IconButton
          aria-label="Video call"
          onClick={comingSoon("Video calls")}
          sx={buttonSx}
        >
          <VideoIcon />
        </IconButton>
        <IconButton
          aria-label="Voice call"
          onClick={comingSoon("Voice calls")}
          sx={buttonSx}
        >
          <PhoneIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <IconButton
          edge="end"
          aria-label="Search in chat"
          aria-pressed={searchOpen}
          onClick={onToggleSearch}
          sx={{
            ...buttonSx,
            ...(searchOpen && {
              color: "primary.main",
              bgcolor: "chat.accentSoft",
            }),
          }}
        >
          <SearchIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
    </PaneHeader>
  );
}
