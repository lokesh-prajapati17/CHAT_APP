import { Fragment, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import InfiniteScroll from "react-infinite-scroll-component";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import { Reveal } from "@/Components/atoms";
import { ChevronIcon } from "@/Components/atoms/Icons";
import { formatDay } from "@/utils/helpers";
import { describeNotice, getSenderName } from "../utils/groups";
import MessageBubble from "./MessageBubble";
import MessageListSkeleton from "./MessageListSkeleton";

/** How close to the top the next older page starts loading. */
const LOAD_OLDER_THRESHOLD = 300;

/** Scrolled up further than this, the user is reading older messages: new ones do not move the list. */
const READING_OLDER = 200;

/**
 * The list is laid out bottom up (column-reverse): it opens at the newest message, stays at the
 * bottom when the list gets shorter, and stays put when older messages are added above.
 * So the newest message comes first in the markup.
 */
const COLUMN_UP = { display: "flex", flexDirection: "column-reverse" };

/** A group event, such as "Riya added Aman", in the middle of the chat. */
function Notice({ children }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        my: (theme) => theme.space.row,
      }}
    >
      <Chip
        label={children}
        size="small"
        sx={{
          height: "auto",
          maxWidth: "85%",
          py: 0.5,
          fontSize: 12,
          bgcolor: "background.paper",
          color: "text.secondary",
          "& .MuiChip-label": { whiteSpace: "normal", textAlign: "center" },
        }}
      />
    </Box>
  );
}

/**
 * `chat` is the open person or group. In a group, `readUpTo` is the time every other member
 * has read up to (see getReadUpTo); sent messages until then show as read.
 * Other props, such as `onOpenMenu`, go to every MessageBubble. Keep them stable, so only changed bubbles render.
 * Scrolling near the top calls `onLoadOlder` while `hasMore` is true. `olderPagesTried` goes up after each
 * older page, even one that failed, so scrolling up can try again.
 */
export default function MessageList({
  messages,
  chat,
  readUpTo,
  pinnedIds,
  loading,
  hasMore,
  olderPagesTried,
  onLoadOlder,
  currentUserId,
  emptyText,
  ...bubbleProps
}) {
  const scrollId = useId();
  const scrollRef = useRef(null);
  const shownMessageId = useRef(null); // the last message at the previous scroll
  const reduceMotion = useReducedMotion();
  const lastMessageId = messages.at(-1)?._id;

  // While older messages are being read: the newest message when that began. Otherwise null.
  const [readingSince, setReadingSince] = useState(null);
  const sinceIndex = messages.findIndex(({ _id }) => _id === readingSince);
  const newCount =
    sinceIndex < 0
      ? 0
      : messages
          .slice(sinceIndex + 1)
          .filter(({ sender, system }) => !system && sender !== currentUserId)
          .length;

  // The top of a bottom-up list is 0 at the bottom, and negative above it.
  const isReadingOlder = () => scrollRef.current.scrollTop < -READING_OLDER;
  const handleScroll = () =>
    setReadingSince((since) =>
      isReadingOlder() ? (since ?? lastMessageId) : null,
    );
  const scrollToLatest = () =>
    scrollRef.current.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });

  // Go to new messages, but leave someone who is reading older ones where they are.
  const lastFromSelf = messages.at(-1)?.sender === currentUserId;
  useEffect(() => {
    if (loading) return;
    const list = scrollRef.current;
    const isNew =
      shownMessageId.current && lastMessageId !== shownMessageId.current;
    if (isNew && (lastFromSelf || list.scrollTop >= -READING_OLDER)) {
      list.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
    }
    shownMessageId.current = lastMessageId;
  }, [lastMessageId, lastFromSelf, loading, reduceMotion]);

  // InfiniteScroll only loads when its trigger comes into view. If a page does not fill the
  // screen the trigger never leaves it, so keep loading until there is something to scroll.
  // (onLoadOlder does nothing while a page is loading.)
  useEffect(() => {
    const list = scrollRef.current;
    if (loading || !hasMore) return;
    if (list.scrollHeight <= list.clientHeight + LOAD_OLDER_THRESHOLD)
      onLoadOlder();
  }, [loading, hasMore, onLoadOlder, messages.length]);

  if (loading) {
    return (
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <MessageListSkeleton />
      </Box>
    );
  }

  return (
    <Box sx={{ position: "relative", flex: 1, minHeight: 0 }}>
      <Reveal
        ref={scrollRef}
        id={scrollId}
        onScroll={handleScroll}
        sx={{
          ...COLUMN_UP,
          height: "100%",
          boxSizing: "border-box",
          overflowY: "auto",
          px: "18px",
          py: (theme) => theme.space.edge,
          // Messages fade out as they scroll under the header and the message box
          maskImage:
            "linear-gradient(transparent, #000 16px, #000 calc(100% - 10px), transparent)",
        }}
      >
        {messages.length === 0 && (
          <Chip
            label={emptyText}
            sx={{ my: "auto", mx: "auto", bgcolor: "background.paper" }}
          />
        )}
        <InfiniteScroll
          scrollableTarget={scrollId}
          inverse
          dataLength={messages.length + olderPagesTried}
          next={onLoadOlder}
          hasMore={hasMore}
          scrollThreshold={`${LOAD_OLDER_THRESHOLD}px`}
          style={{ ...COLUMN_UP, overflow: "visible" }}
          loader={
            <Box
              role="status"
              aria-label="Loading older messages"
              sx={{ display: "flex", justifyContent: "center", py: 1.5 }}
            >
              <CircularProgress size={22} />
            </Box>
          }
        >
          {messages
            .map((message, index) => {
              const day = formatDay(message.createdAt);
              const previous = messages[index - 1];
              const showDay =
                !previous || day !== formatDay(previous.createdAt);
              const grouped =
                !showDay &&
                !previous.system &&
                previous.sender === message.sender;
              const fromSelf = message.sender === currentUserId;
              const read =
                fromSelf &&
                (readUpTo == null
                  ? Boolean(message.readAt)
                  : new Date(message.createdAt).getTime() <= readUpTo);
              // Bottom up, so the bubble comes before its day chip.
              return (
                <Fragment key={message._id}>
                  {message.system ? (
                    <Notice>
                      {describeNotice(message, chat, currentUserId)}
                    </Notice>
                  ) : (
                    <MessageBubble
                      {...bubbleProps}
                      message={message}
                      currentUserId={currentUserId}
                      fromSelf={fromSelf}
                      grouped={grouped}
                      pinned={pinnedIds.has(message._id)}
                      read={read}
                      author={
                        chat.isGroup && !fromSelf && !grouped
                          ? getSenderName(message.sender, chat, currentUserId)
                          : undefined
                      }
                    />
                  )}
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
                </Fragment>
              );
            })
            .reverse()}
        </InfiniteScroll>
      </Reveal>
      {readingSince && (
        <Reveal
          from="small"
          sx={{ position: "absolute", right: 18, bottom: 12, zIndex: 1 }}
        >
          <Badge badgeContent={newCount} color="primary">
            <IconButton
              aria-label={
                newCount
                  ? `Go to the latest message, ${newCount} new`
                  : "Go to the latest message"
              }
              onClick={scrollToLatest}
              sx={[(theme) => theme.glass.float, { color: "text.primary" }]}
            >
              <ChevronIcon sx={{ fontSize: 20, rotate: "90deg" }} />
            </IconButton>
          </Badge>
        </Reveal>
      )}
    </Box>
  );
}
