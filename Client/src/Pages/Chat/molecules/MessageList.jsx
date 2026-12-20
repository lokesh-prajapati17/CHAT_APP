import { Fragment, useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { Reveal } from "@/Components/atoms";
import { formatDay } from "@/utils/helpers";
import MessageBubble from "./MessageBubble";
import MessageListSkeleton from "./MessageListSkeleton";

/** Other props, such as `onOpenMenu`, go to every MessageBubble. Keep them stable, so only changed bubbles render. */
export default function MessageList({
  messages,
  loading,
  currentUserId,
  emptyText,
  ...bubbleProps
}) {
  const scrollRef = useRef(null);
  const atBottom = useRef(true);
  const shownMessageId = useRef(null); // the last message at the previous scroll
  const reduceMotion = useReducedMotion();
  const lastMessageId = messages.at(-1)?._id;

  // Go to new messages. Other changes, such as a reaction, only keep the bottom in view.
  useEffect(() => {
    if (loading) return;
    const isNew = lastMessageId !== shownMessageId.current;
    if (!isNew && !atBottom.current) return;
    const behavior =
      shownMessageId.current && !reduceMotion ? "smooth" : "instant";
    const list = scrollRef.current;
    list.scrollTo({ top: list.scrollHeight, behavior });
    shownMessageId.current = lastMessageId;
  }, [messages, lastMessageId, loading, reduceMotion]);

  // The reply and search bars make the list shorter: keep the bottom in view then too.
  useEffect(() => {
    if (loading) return undefined;
    const list = scrollRef.current;
    const observer = new ResizeObserver(() => {
      if (atBottom.current) list.scrollTop = list.scrollHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [loading]);

  const handleScroll = ({ currentTarget: list }) => {
    atBottom.current =
      list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  };

  if (loading) {
    return (
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          background: (theme) => theme.palette.chat.wallpaper,
        }}
      >
        <MessageListSkeleton />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        background: (theme) => theme.palette.chat.wallpaper,
      }}
    >
      <Reveal
        ref={scrollRef}
        onScroll={handleScroll}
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
          <Chip
            label={emptyText}
            sx={{ my: "auto", mx: "auto", bgcolor: "background.paper" }}
          />
        )}
        {messages.map((message, index) => {
          const day = formatDay(message.createdAt);
          const previous = messages[index - 1];
          const showDay = !previous || day !== formatDay(previous.createdAt);
          const grouped = !showDay && previous.sender === message.sender;
          return (
            <Fragment key={message._id}>
              {showDay && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    my: (theme) => theme.space.item,
                  }}
                >
                  <Chip
                    label={day.toUpperCase()}
                    size="small"
                    sx={{
                      height: 26,
                      px: 0.5,
                      fontSize: 11.5,
                      bgcolor: "background.paper",
                    }}
                  />
                </Box>
              )}
              <MessageBubble
                {...bubbleProps}
                message={message}
                currentUserId={currentUserId}
                fromSelf={message.sender === currentUserId}
                grouped={grouped}
              />
            </Fragment>
          );
        })}
      </Reveal>
    </Box>
  );
}
