import { Fragment, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import { Loader } from "@/Components/atoms";
import { formatDay } from "@/utils/helpers";
import MessageBubble from "./MessageBubble";

export default function MessageList({ messages, loading, currentUserId }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  if (loading) {
    return (
      <Box sx={{ flex: 1 }}>
        <Loader />
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 1.5, md: 3 }, py: 2 }}>
      {messages.length === 0 && (
        <Typography color="text.secondary" sx={{ mt: 4, textAlign: "center" }}>
          No messages yet. Say hello! 👋
        </Typography>
      )}
      {messages.map((message, index) => {
        const day = formatDay(message.createdAt);
        const showDay = index === 0 || day !== formatDay(messages[index - 1].createdAt);
        return (
          <Fragment key={message._id}>
            {showDay && (
              <Box sx={{ display: "flex", justifyContent: "center", my: 1.5 }}>
                <Chip label={day} size="small" />
              </Box>
            )}
            <MessageBubble message={message} fromSelf={message.sender === currentUserId} />
          </Fragment>
        );
      })}
      <div ref={bottomRef} />
    </Box>
  );
}
