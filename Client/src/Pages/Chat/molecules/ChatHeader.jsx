import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { UserAvatar } from "@/Components/atoms";
import { PaneHeader } from "@/Components/common";
import { BackIcon, InfoIcon, SearchIcon } from "@/Components/atoms/Icons";
import { getDisplayName } from "@/utils/helpers";
import OnlineStatus from "./OnlineStatus";

export default function ChatHeader({
  contact,
  online,
  searchOpen,
  onToggleSearch,
  onOpenInfo,
  onBack,
}) {
  return (
    <PaneHeader divider>
      {onBack && (
        <IconButton edge="start" aria-label="Back to contacts" onClick={onBack}>
          <BackIcon />
        </IconButton>
      )}
      <UserAvatar user={contact} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          noWrap
          sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.35 }}
        >
          {getDisplayName(contact)}
        </Typography>
        <OnlineStatus online={online} />
      </Box>
      <Box sx={{ display: "flex", gap: { xs: 0, md: 0.5 } }}>
        <IconButton
          aria-label="Search in chat"
          aria-pressed={searchOpen}
          onClick={onToggleSearch}
          sx={{
            ...(searchOpen && {
              color: "primary.main",
              bgcolor: "chat.accentSoft",
            }),
          }}
        >
          <SearchIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <IconButton edge="end" aria-label="Contact info" onClick={onOpenInfo}>
          <InfoIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
    </PaneHeader>
  );
}
