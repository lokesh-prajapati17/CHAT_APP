import { memo } from "react";
import Box from "@mui/material/Box";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { Reveal, UserAvatar } from "@/Components/atoms";
import { transitions } from "@/theme/motion";
import {
  formatListTime,
  getDisplayName,
  getMessageText,
} from "@/utils/helpers";

const rowSx = { display: "flex", justifyContent: "space-between", gap: 1 };

function ContactItem({ contact, selected, typing = false, onSelect }) {
  const { sizes } = useTheme();
  const { lastMessage, unreadCount } = contact;
  const sentByMe = lastMessage && lastMessage.sender !== contact._id;
  const preview = lastMessage
    ? `${sentByMe ? "You: " : ""}${getMessageText(lastMessage)}`
    : `@${contact.username}`;

  return (
    <ListItemButton
      selected={selected}
      onClick={() => onSelect(contact)}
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
            {getDisplayName(contact)}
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
          <Typography
            noWrap
            sx={{
              fontSize: 13.5,
              color: typing ? "primary.main" : "text.secondary",
              fontWeight: typing ? 600 : undefined,
            }}
          >
            {typing ? "typing…" : preview}
          </Typography>
          {unreadCount > 0 && (
            <Reveal
              key={unreadCount} // pops again for every new message
              from="small"
              transition={transitions.spring}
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
            </Reveal>
          )}
        </Box>
      </Box>
    </ListItemButton>
  );
}

export default memo(ContactItem);
