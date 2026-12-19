import { Fragment, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import { Loader } from "@/Components/atoms";
import { formatDay } from "@/utils/helpers";
import MessageBubble from "./MessageBubble";

export default function MessageList({ messages, loading, currentUserId, emptyText }) {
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
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        px: { xs: 1.5, md: "7%" },
        pt: 2.5,
        pb: 1.25,
      }}
    >
      {/* Pushes short conversations to the bottom, next to the input */}
      <Box sx={{ mt: "auto" }} />
      {messages.length === 0 && (
        <Typography sx={{ color: "text.secondary", my: "auto", textAlign: "center" }}>
          {emptyText}
        </Typography>
      )}
      {messages.map((message, index) => {
        const day = formatDay(message.createdAt);
        const showDay = index === 0 || day !== formatDay(messages[index - 1].createdAt);
        return (
          <Fragment key={message._id}>
            {showDay && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 0.75, mb: 1.75 }}>
                <Chip label={day.toUpperCase()} size="small" sx={{ height: 26, px: 0.5, fontSize: 11.5 }} />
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
