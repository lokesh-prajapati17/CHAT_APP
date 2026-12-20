import { memo } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Reveal } from "@/Components/atoms";
import { DoubleTickIcon } from "@/Components/atoms/Icons";
import { formatTime } from "@/utils/helpers";
import { transitions } from "@/theme/motion";
import { bubbleRadius, fillGradient } from "@/theme/tokens";

const ENTER = { from: "small", transition: transitions.spring };

const bubbleStyles = {
  in: {
    bgcolor: "chat.inBubble",
    color: "text.primary",
    borderRadius: bubbleRadius.in,
    boxShadow: (theme) => theme.palette.chat.inBubbleShadow,
  },
  out: {
    background: (theme) => fillGradient(theme.palette.chat.outBubble),
    color: "chat.outText",
    borderRadius: bubbleRadius.out,
    boxShadow: (theme) => `0 6px 18px ${theme.palette.chat.glow[0]}`,
  },
};

/** `grouped` moves the bubble closer to the one above, from the same sender. */
function MessageBubble({ message, fromSelf, grouped = false }) {
  // Loaded history uses a plain Box: animating every row would be slow.
  const Row = message.isNew ? Reveal : Box;

  return (
    <Row
      {...(message.isNew && ENTER)}
      sx={{
        display: "flex",
        transformOrigin: fromSelf ? "right bottom" : "left bottom",
        justifyContent: fromSelf ? "flex-end" : "flex-start",
        mt: (theme) => (grouped ? 0.25 : theme.space.item),
      }}
    >
      <Box
        sx={{
          maxWidth: { xs: "85%", md: "min(64%, 560px)" },
          px: 1.5,
          py: 0.75,
          ...bubbleStyles[fromSelf ? "out" : "in"],
        }}
      >
        <Typography
          sx={{
            fontSize: 14.5,
            lineHeight: 1.45,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {message.text}
        </Typography>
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
            color: fromSelf ? "chat.outMuted" : "text.secondary",
          }}
        >
          {formatTime(message.createdAt)}
          {fromSelf && (
            <DoubleTickIcon
              titleAccess={message.readAt ? "Read" : "Sent"}
              sx={{
                transition: "opacity .3s",
                color: "chat.outMuted",
                opacity: message.readAt ? 1 : 0.5,
              }}
            />
          )}
        </Typography>
      </Box>
    </Row>
  );
}

export default memo(MessageBubble);
