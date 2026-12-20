import { Fragment, useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { Loader, Reveal } from "@/Components/atoms";
import { formatDay } from "@/utils/helpers";
import MessageBubble from "./MessageBubble";

export default function MessageList({ messages, loading, currentUserId, emptyText }) {
  const scrollRef = useRef(null);
  const hasOpened = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (loading) return;
    // Open at the latest message; after that, glide to new ones.
    const behavior = hasOpened.current && !reduceMotion ? "smooth" : "instant";
    const list = scrollRef.current;
    list.scrollTo({ top: list.scrollHeight, behavior });
    hasOpened.current = true;
  }, [messages, loading, reduceMotion]);

  if (loading) {
    return (
      <Box sx={{ flex: 1, background: (theme) => theme.palette.chat.wallpaper }}>
        <Loader />
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, background: (theme) => theme.palette.chat.wallpaper }}>
      <Reveal
        ref={scrollRef}
        sx={{
          height: "100%",
          boxSizing: "border-box",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          p: (theme) => theme.space.edge,
        }}
      >
        {/* Pushes short conversations to the bottom, next to the input */}
        <Box sx={{ mt: "auto" }} />
        {messages.length === 0 && (
          <Chip label={emptyText} sx={{ my: "auto", mx: "auto", bgcolor: "background.paper" }} />
        )}
        {messages.map((message, index) => {
          const day = formatDay(message.createdAt);
          const previous = messages[index - 1];
          const showDay = !previous || day !== formatDay(previous.createdAt);
          const grouped = !showDay && previous.sender === message.sender;
          return (
            <Fragment key={message._id}>
              {showDay && (
                <Box sx={{ display: "flex", justifyContent: "center", my: (theme) => theme.space.item }}>
                  <Chip label={day.toUpperCase()} size="small" sx={{ height: 26, px: 0.5, fontSize: 11.5, bgcolor: "background.paper" }} />
                </Box>
              )}
              <MessageBubble message={message} fromSelf={message.sender === currentUserId} grouped={grouped} />
            </Fragment>
          );
        })}
      </Reveal>
    </Box>
  );
}
