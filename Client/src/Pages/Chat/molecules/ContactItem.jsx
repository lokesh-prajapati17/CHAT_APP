import { memo } from "react";
import Box from "@mui/material/Box";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { UserAvatar } from "@/Components/atoms";
import { formatListTime } from "@/utils/helpers";

const rowSx = { display: "flex", justifyContent: "space-between", gap: 1 };

function ContactItem({ contact, selected, onSelect }) {
  const { sizes } = useTheme();
  const { lastMessage, unreadCount } = contact;
  const sentByMe = lastMessage && lastMessage.sender !== contact._id;
  const preview = lastMessage
    ? `${sentByMe ? "You: " : ""}${lastMessage.text}`
    : "Tap to start a chat";

  return (
    <ListItemButton
      selected={selected}
      onClick={() => onSelect(contact._id)}
      sx={{ gap: (theme) => theme.space.edge }}
    >
      <UserAvatar user={contact} size={sizes.avatar.md} />
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 0.25,
        }}
      >
        <Box sx={{ ...rowSx, alignItems: "baseline" }}>
          <Typography noWrap sx={{ fontSize: 15, fontWeight: 700 }}>
            {contact.username}
          </Typography>
          {lastMessage && (
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: "nowrap",
                color: unreadCount ? "primary.main" : "text.secondary",
              }}
            >
              {formatListTime(lastMessage.createdAt)}
            </Typography>
          )}
        </Box>
        <Box sx={{ ...rowSx, alignItems: "center", minHeight: 20 }}>
          <Typography noWrap sx={{ fontSize: 13.5, color: "text.secondary" }}>
            {preview}
          </Typography>
          {unreadCount > 0 && (
            <Box
              component="span"
              role="img"
              aria-label={`${unreadCount} unread`}
              sx={{
                flexShrink: 0,
                minWidth: 20,
                height: 20,
                px: 0.75,
                boxSizing: "border-box",
                borderRadius: 1,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontSize: 11.5,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Box>
          )}
        </Box>
      </Box>
    </ListItemButton>
  );
}

export default memo(ContactItem);
