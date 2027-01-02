import { memo } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { Reveal } from "@/Components/atoms";
import {
  ChevronIcon,
  DoubleTickIcon,
  ForwardIcon,
  PinIcon,
  StarIcon,
  TickIcon,
} from "@/Components/atoms/Icons";
import { formatTime, getAttachments, getMessageText } from "@/utils/helpers";
import useLongPress from "@/hooks/useLongPress";
import { transitions } from "@/theme/motion";
import { getPersonColor } from "@/theme/personColor";
import { bubbleRadius, fillGradient } from "@/theme/tokens";
import FormattedText from "./FormattedText";
import MessageAttachments from "./MessageAttachments";
import MessageReactions from "./MessageReactions";
import QuotedMessage from "./QuotedMessage";

const ENTER = { from: "small", transition: transitions.spring };

const getBubbleStyle =
  (fromSelf) =>
  ({ glass, palette: { chat } }) =>
    fromSelf
      ? {
          background: fillGradient(chat.outBubble),
          color: chat.outText,
          border: `1px solid ${chat.bubbleLine}`,
          borderRadius: bubbleRadius.out,
        }
      : { ...glass.bubbleIn, color: chat.text, borderRadius: bubbleRadius.in };

/**
 * `grouped` moves the bubble closer to the one above, from the same sender.
 * `author` names the sender above the text, in groups. `read` shows the two green ticks.
 * The menu opens from the arrow, with a right click or by holding a finger on the bubble.
 * Without `onOpenMenu` the bubble is only for show, as in previews.
 */
function MessageBubble({
  message,
  fromSelf,
  grouped = false,
  pinned = false,
  author,
  read = Boolean(message.readAt),
  currentUserId,
  contact,
  onOpenMenu,
  onReact,
  onJump,
}) {
  const { replyTo, reactions = [] } = message;
  const attachments = getAttachments(message);
  const longPress = useLongPress(
    onOpenMenu && ((anchorEl) => onOpenMenu({ message, anchorEl })),
  );
  // Loaded history uses a plain Box: animating every row would be slow.
  const Row = message.isNew ? Reveal : Box;
  const mutedColor = fromSelf ? "chat.outMuted" : "text.secondary";

  return (
    <Row
      {...(message.isNew && ENTER)}
      id={message._id} // target of ChatWindow's jumpTo
      sx={{
        display: "flex",
        transformOrigin: fromSelf ? "right bottom" : "left bottom",
        flexDirection: fromSelf ? "row-reverse" : "row",
        alignItems: "center",
        gap: 0.5,
        borderRadius: 1,
        pb: reactions.length ? 2 : 0, // room for the chips below the bubble
        "&:hover .message-menu, .message-menu:focus-visible": { opacity: 1 },
        mt: (theme) => (grouped ? 0.25 : theme.space.item),
      }}
    >
      <Box
        {...longPress}
        sx={[
          {
            position: "relative",
            // Holding a finger on it opens the menu (with Copy) instead of selecting text
            "@media (hover: none)": {
              WebkitTouchCallout: "none",
              userSelect: "none",
            },
            minWidth: 0,
            maxWidth: { xs: "85%", md: "min(64%, 560px)" },
            px: 1.5,
            py: 0.75,
          },
          getBubbleStyle(fromSelf),
        ]}
      >
        {author && (
          <Typography
            noWrap
            sx={{
              fontSize: 12.5,
              fontWeight: 800,
              color: (theme) =>
                getPersonColor(message.sender).getName(theme.palette.mode),
              lineHeight: 1.5,
            }}
          >
            {author}
          </Typography>
        )}
        {message.forwarded && (
          <Typography
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              fontSize: 11.5,
              fontStyle: "italic",
              color: mutedColor,
            }}
          >
            <ForwardIcon sx={{ fontSize: 13 }} />
            Forwarded
          </Typography>
        )}
        {replyTo && (
          <QuotedMessage
            component={ButtonBase}
            message={replyTo}
            currentUserId={currentUserId}
            contact={contact}
            onClick={() => onJump(replyTo._id)}
            sx={{ width: "100%", mb: 0.5 }}
          />
        )}
        {attachments.length > 0 && <MessageAttachments attachments={attachments} />}
        {/* The time follows a short text on its line, and goes below a long one */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            columnGap: 1.25,
          }}
        >
        {(message.text || message.deleted) && (
          <Typography
            sx={{
              fontSize: 14.5,
              lineHeight: 1.45,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              ...(message.deleted && {
                fontStyle: "italic",
                color: mutedColor,
              }),
            }}
          >
            <FormattedText
              text={getMessageText(message)}
              formats={message.formats}
            />
          </Typography>
        )}
        <Typography
          component="p"
          sx={{
            fontSize: 11,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 0.5,
            mt: 0.25,
            ml: "auto",
            color: mutedColor,
          }}
        >
          {pinned && <PinIcon titleAccess="Pinned" sx={{ fontSize: 12 }} />}
          {message.starred && (
            <StarIcon
              titleAccess="Starred"
              sx={{ fontSize: 12, fill: "currentColor" }}
            />
          )}
          {formatTime(message.createdAt)}
          {/* One tick until it is read, then two green ones */}
          {fromSelf &&
            (read ? (
              <DoubleTickIcon
                titleAccess="Read"
                sx={{ color: "chat.readTick" }}
              />
            ) : (
              <TickIcon titleAccess="Sent" sx={{ color: "chat.outMuted" }} />
            ))}
        </Typography>
        </Box>
        {reactions.length > 0 && (
          <MessageReactions
            reactions={reactions}
            side={fromSelf ? "right" : "left"}
            contact={contact}
            onReact={(emoji) => onReact(message, emoji)}
            sx={{
              position: "absolute",
              top: "calc(100% - 8px)",
              [fromSelf ? "right" : "left"]: 8,
            }}
          />
        )}
      </Box>
      {onOpenMenu && (
        <IconButton
          className="message-menu"
          aria-label="Message options"
          aria-haspopup="true"
          onClick={(event) =>
            onOpenMenu({ message, anchorEl: event.currentTarget })
          }
          sx={{
            flexShrink: 0,
            width: 32,
            height: 32,
            opacity: 0.45, // quiet on touch screens, where it always shows
            "@media (hover: hover)": { opacity: 0 },
          }}
        >
          <ChevronIcon sx={{ fontSize: 16, rotate: "90deg" }} />
        </IconButton>
      )}
    </Row>
  );
}

export default memo(MessageBubble);
