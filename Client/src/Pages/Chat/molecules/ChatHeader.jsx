import Info from "@mui/icons-material/Info";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { UserAvatar } from "@/Components/atoms";
import { PaneHeader } from "@/Components/common";
import { BackIcon, SearchIcon } from "@/Components/atoms/Icons";
import { getDisplayName } from "@/utils/helpers";
import { getMemberNames, getTypingText } from "../utils/groups";

/** Under the name: who is typing, else the members of a group, else whether the person is online. */
const getStatus = (contact, currentUserId, online, typers) => {
  if (typers?.length) return getTypingText(typers, contact);
  if (contact.isGroup) return getMemberNames(contact, currentUserId);
  return online ? "online" : "offline";
};

/** `typers` are the ids of whoever is typing in this chat. */
export default function ChatHeader({
  contact,
  currentUserId,
  online,
  typers,
  searchOpen,
  onToggleSearch,
  infoOpen,
  onToggleInfo,
  onBack,
}) {
  return (
    <PaneHeader divider>
      {onBack && (
        <IconButton edge="start" aria-label="Back to contacts" onClick={onBack}>
          <BackIcon />
        </IconButton>
      )}
      <ButtonBase
        aria-label={`Contact info of ${getDisplayName(contact)}`}
        aria-expanded={infoOpen}
        onClick={onToggleInfo}
        sx={{
          flex: 1,
          minWidth: 0,
          justifyContent: "flex-start",
          textAlign: "left",
          gap: (theme) => theme.space.item,
          borderRadius: 1,
        }}
      >
        <UserAvatar user={contact} />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            noWrap
            sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.35 }}
          >
            {getDisplayName(contact)}
          </Typography>
          <Typography
            noWrap
            aria-live="polite"
            sx={{
              fontSize: 12.5,
              fontWeight: 600,
              color:
                typers?.length || (online && !contact.isGroup)
                  ? "primary.main"
                  : "text.secondary",
            }}
          >
            {getStatus(contact, currentUserId, online, typers)}
          </Typography>
        </Box>
      </ButtonBase>
      <Box sx={{ display: "flex", gap: { xs: 0, md: 0.5 } }}>
        <IconButton
          edge="end"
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
        <IconButton edge="end" aria-label="Contact info" onClick={onToggleInfo}>
          <Info sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
    </PaneHeader>
  );
}
