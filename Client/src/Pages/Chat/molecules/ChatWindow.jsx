import { lazy, Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { Expand } from "@/Components/atoms";
import { CloseIcon } from "@/Components/atoms/Icons";
import useFileDrop from "@/hooks/useFileDrop";
import useOverlay from "@/hooks/useOverlay";
import toastService from "@/services/toastService";
import ChatHeader from "./ChatHeader";
import ContactInfo from "./ContactInfo";
import DeleteDialog from "./DeleteDialog";
import DropOverlay from "./DropOverlay";
import ForwardDialog from "./ForwardDialog";
import MessageList from "./MessageList";
import MessageMenu from "./MessageMenu";
import PinnedBar from "./PinnedBar";
import QuotedMessage from "./QuotedMessage";
import { getReadUpTo, isAllowed } from "../utils/groups";

// The editor is large: it downloads in the background, so the chat list does not wait for it.
const chatInput = import("./ChatInput");
const ChatInput = lazy(() => chatInput);

/** Resolves to the row of a message once it is on screen, or null after a few frames. */
const findRow = async (messageId, frames = 30) => {
  for (let i = 0; i < frames; i += 1) {
    const row = document.getElementById(messageId);
    if (row) return row;
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  return null;
};

export default function ChatWindow({
  contact,
  online,
  typers,
  contacts,
  groupActions,
  onOpenChat,
  messages,
  pinnedMessages,
  loading,
  hasMore,
  olderPagesTried,
  onLoadOlder,
  currentUserId,
  onSend,
  onForward,
  onReact,
  onToggleStar,
  onDelete,
  onTogglePin,
  onTyping,
  onBack,
}) {
  const [search, setSearch] = useState(null); // null while the search bar is closed
  const [infoOpen, setInfoOpen] = useState(false);
  const menu = useOverlay(); // of { message, anchorEl }
  const [replyToId, setReplyToId] = useState(null);
  const forwarding = useOverlay(); // of a message
  const deleting = useOverlay(); // of a message
  // Looked up, so the reply ends if that message is deleted
  const replyTo = messages.find(
    ({ _id, deleted }) => _id === replyToId && !deleted,
  );
  const { accentSoft } = useTheme().palette.chat;
  const reduceMotion = useReducedMotion();
  // Wide screens show contact info next to the chat, smaller ones on top of it.
  const isWide = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const searchOpen = search !== null;
  const toggleSearch = () => setSearch(searchOpen ? null : "");

  const searchFromInfo = () => {
    if (!isWide) setInfoOpen(false);
    setSearch(search ?? "");
  };

  // Read when jumping, so `jumpTo` stays the same and the bubbles do not render again.
  const loadOlder = useRef(onLoadOlder);
  useLayoutEffect(() => {
    loadOlder.current = onLoadOlder;
  });

  /** Shows a message of this chat, loading older ones if needed, and highlights it for a moment. */
  const jumpTo = useCallback(
    async (messageId) => {
      // The search or the info panel may be hiding it.
      flushSync(() => {
        setSearch(null);
        if (!isWide) setInfoOpen(false);
      });
      if (!(await loadOlder.current(messageId))) {
        toastService.info("That message is no longer in this chat");
        return;
      }
      const row = await findRow(messageId);
      row?.scrollIntoView({
        block: "center",
        behavior: reduceMotion ? "instant" : "smooth",
      });
      row?.animate(
        { backgroundColor: [accentSoft, accentSoft, "transparent"] },
        1800,
      );
    },
    [isWide, reduceMotion, accentSoft],
  );

  const chatRef = useRef(null);
  const inputRef = useRef(null);
  const isDropping = useFileDrop(chatRef, ({ files, skipped }) => {
    if (skipped) toastService.error("Folders cannot be sent. Drop the files in them.");
    if (files.length) inputRef.current?.addFiles(files);
  });

  const send = async (content) => {
    const sent = await onSend({ ...content, replyTo: replyTo?._id });
    if (sent) setReplyToId(null);
    return sent;
  };

  const people = { currentUserId, contact };
  const isGroup = Boolean(contact.isGroup);
  const readUpTo = isGroup ? getReadUpTo(contact, currentUserId) : null;
  const canSend = !isGroup || isAllowed(contact, currentUserId, "sendMessages");
  const pinnedIds = useMemo(
    () => new Set(pinnedMessages.map(({ _id }) => _id)),
    [pinnedMessages],
  );
  const term = search?.trim().toLowerCase();
  const visibleMessages = term
    ? messages.filter(
        (m) => !m.system && `${m.text} ${m.attachment?.name ?? ""}`.toLowerCase().includes(term),
      )
    : messages;

  return (
    <Box sx={{ position: "relative", display: "flex", height: "100%" }}>
      <Box
        ref={chatRef}
        inert={infoOpen && !isWide}
        sx={{
          position: "relative",
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          background: (theme) => theme.palette.chat.base,
        }}
      >
        <ChatHeader
          contact={contact}
          currentUserId={currentUserId}
          online={online}
          typers={typers}
          searchOpen={searchOpen}
          onToggleSearch={toggleSearch}
          infoOpen={infoOpen}
          onToggleInfo={() => setInfoOpen(!infoOpen)}
          onBack={onBack}
        />
        <Expand open={pinnedMessages.length > 0}>
          <PinnedBar
            key={pinnedMessages.map(({ _id }) => _id).join()}
            pinned={pinnedMessages}
            {...people}
            onJump={jumpTo}
            onUnpin={(messageId) => onTogglePin(messageId, false)}
          />
        </Expand>
        <Expand open={searchOpen}>
          <Box
            sx={{
              px: (theme) => theme.space.edge,
              py: (theme) => theme.space.item,
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: "chat.bar",
              display: "flex",
              alignItems: "center",
              gap: 1,
              pt: 1,
            }}
          >
            <TextField
              autoFocus
              size="small"
              placeholder="Search in this chat"
              value={search ?? ""}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && toggleSearch()}
              slotProps={{ htmlInput: { "aria-label": "Search in this chat" } }}
            />
            <IconButton onClick={toggleSearch}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Expand>
        <MessageList
          messages={visibleMessages}
          chat={contact}
          readUpTo={readUpTo}
          pinnedIds={pinnedIds}
          loading={loading}
          // A search only looks through the messages loaded so far.
          hasMore={hasMore && !term}
          olderPagesTried={olderPagesTried}
          onLoadOlder={onLoadOlder}
          {...people}
          onOpenMenu={menu.show}
          onReact={onReact}
          onJump={jumpTo}
          emptyText={
            term
              ? "No messages match your search"
              : "No messages yet. Say hello! 👋"
          }
        />
        <Expand open={Boolean(replyTo)}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: (theme) => theme.space.edge,
              pt: 1,
              bgcolor: "chat.bar",
            }}
          >
            <QuotedMessage message={replyTo} {...people} sx={{ flex: 1 }} />
            <IconButton
              aria-label="Cancel reply"
              onClick={() => setReplyToId(null)}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Expand>
        <Suspense
          fallback={
            <Box sx={{ p: 1.5, bgcolor: "chat.bar" }}>
              <Skeleton variant="rounded" sx={{ height: (theme) => theme.sizes.control }} />
            </Box>
          }
        >
          {canSend ? (
            <ChatInput
              ref={inputRef}
              onSend={send}
              replyToId={replyTo?._id}
              onTyping={onTyping}
            />
          ) : (
            <Box
              role="status"
              sx={{
                p: 2,
                textAlign: "center",
                fontSize: 14,
                color: "text.secondary",
                borderTop: 1,
                borderColor: "divider",
                bgcolor: "chat.bar",
              }}
            >
              Only admins can send messages
            </Box>
          )}
        </Suspense>
        <DropOverlay open={isDropping} />
      </Box>
      {menu.value && (
        <MessageMenu
          {...menu.value}
          {...menu.props}
          pinned={pinnedIds.has(menu.value.message._id)}
          onTogglePin={onTogglePin}
          currentUserId={currentUserId}
          onReact={onReact}
          onReply={({ _id }) => setReplyToId(_id)}
          onForward={forwarding.show}
          onToggleStar={onToggleStar}
          onDelete={deleting.show}
        />
      )}
      {forwarding.value && (
        <ForwardDialog
          groups={contacts.filter(
            (chat) => chat.isGroup && isAllowed(chat, currentUserId, "sendMessages"),
          )}
          onForward={(chats) => onForward(forwarding.value._id, chats)}
          {...forwarding.props}
        />
      )}
      {deleting.value && (
        <DeleteDialog
          message={deleting.value}
          fromSelf={deleting.value.sender === currentUserId}
          onDelete={onDelete}
          {...deleting.props}
        />
      )}
      <AnimatePresence initial={false}>
        {infoOpen && (
          <ContactInfo
            key={isWide ? "beside" : "over"}
            contact={contact}
            currentUserId={currentUserId}
            overlay={!isWide}
            messages={messages}
            groupActions={groupActions}
            onOpenChat={onOpenChat}
            onJump={jumpTo}
            onSearch={searchFromInfo}
            onClose={() => setInfoOpen(false)}
          />
        )}
      </AnimatePresence>
    </Box>
  );
}
