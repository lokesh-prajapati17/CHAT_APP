import { Fragment, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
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
      <Box sx={{ flex: 1, background: (theme) => theme.palette.chat.wallpaper }}>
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
        p: (theme) => theme.space.edge,
        background: (theme) => theme.palette.chat.wallpaper,
      }}
    >
      {/* Pushes short conversations to the bottom, next to the input */}
      <Box sx={{ mt: "auto" }} />
      {messages.length === 0 && (
        <Chip label={emptyText} sx={{ my: "auto", mx: "auto", bgcolor: "background.paper" }} />
      )}
      {messages.map((message, index) => {
        const day = formatDay(message.createdAt);
        const showDay = index === 0 || day !== formatDay(messages[index - 1].createdAt);
        return (
          <Fragment key={message._id}>
            {showDay && (
              <Box sx={{ display: "flex", justifyContent: "center", my: (theme) => theme.space.item }}>
                <Chip label={day.toUpperCase()} size="small" sx={{ height: 26, px: 0.5, fontSize: 11.5, bgcolor: "background.paper" }} />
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
