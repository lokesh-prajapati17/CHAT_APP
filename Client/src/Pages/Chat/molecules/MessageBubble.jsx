import { memo } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { DoubleTickIcon } from "@/Components/atoms/Icons";
import { formatTime } from "@/utils/helpers";
import { bubbleGradient } from "@/theme/tokens";

const bubbleStyles = {
  in: {
    bgcolor: "chat.inBubble",
    color: "text.primary",
    border: 1,
    borderColor: "divider",
    borderRadius: 1,
  },
  out: {
    background: (theme) => bubbleGradient(theme.palette.chat.outBubble),
    color: "chat.outText",
    borderRadius: 1,
    boxShadow: (theme) => `0 6px 18px ${theme.palette.chat.shadow(0.1)}`,
  },
};

function MessageBubble({ message, fromSelf }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: fromSelf ? "flex-end" : "flex-start",
        mb: (theme) => theme.space.row,
      }}
    >
      <Box
        sx={{
          maxWidth: { xs: "85%", md: "64%" },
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
                color: message.readAt ? "primary.main" : "chat.outMuted",
                opacity: message.readAt ? 1 : 0.55,
              }}
            />
          )}
        </Typography>
      </Box>
    </Box>
  );
}

export default memo(MessageBubble);
