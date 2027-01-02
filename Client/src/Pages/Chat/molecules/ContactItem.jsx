import { memo } from "react";
import Box from "@mui/material/Box";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { Reveal, UserAvatar } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import { transitions } from "@/theme/motion";
import { fillGradient } from "@/theme/tokens";
import {
  formatListTime,
  getDisplayName,
  getMessageText,
} from "@/utils/helpers";
import {
  describeNotice,
  firstName,
  getSenderName,
  getTypingText,
} from "../utils/groups";

const rowSx = { display: "flex", justifyContent: "space-between", gap: 1 };

/** "You: hi", "Riya: hi" in a group, or a group notice. */
const getPreview = (chat, currentUserId) => {
  const { lastMessage } = chat;
  if (!lastMessage)
    return chat.isGroup
      ? `${chat.members.length} members`
      : `@${chat.username}`;
  if (lastMessage.system)
    return describeNotice(lastMessage, chat, currentUserId);
  const text = getMessageText(lastMessage);
  if (!chat.isGroup)
    return lastMessage.sender === chat._id ? text : `You: ${text}`;
  return `${firstName(getSenderName(lastMessage.sender, chat, currentUserId))}: ${text}`;
};

/** A person or a group in a list. `online` is for people; `typers` are the ids of whoever is typing there. */
function ContactItem({ contact, selected, online, typers, onSelect }) {
  const { sizes } = useTheme();
  const { user } = useAuth();
  const { lastMessage, unreadCount } = contact;
  const typing = typers?.length > 0;
  const preview = typing
    ? getTypingText(typers, contact)
    : getPreview(contact, user?._id);

  return (
    <ListItemButton
      selected={selected}
      onClick={() => onSelect(contact)}
      sx={{ gap: (theme) => theme.space.edge }}
    >
      <UserAvatar user={contact} size={sizes.avatar.md} online={online} />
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
              color: typing
                ? "primary.main"
                : unreadCount
                  ? "text.primary"
                  : "text.secondary",
              fontWeight: typing || unreadCount ? 700 : undefined,
            }}
          >
            {preview}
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
                background: (theme) => fillGradient(theme.palette.chat.fill),
                color: "chat.onFill",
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
