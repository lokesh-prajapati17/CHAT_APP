import { useState } from "react";
import { AnimatePresence } from "motion/react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Expand } from "@/Components/atoms";
import ChatHeader from "./ChatHeader";
import ContactInfo from "./ContactInfo";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

export default function ChatWindow({
  contact,
  online,
  messages,
  loading,
  currentUserId,
  onSend,
  onBack,
}) {
  const [search, setSearch] = useState(null); // null while the search bar is closed
  const [infoOpen, setInfoOpen] = useState(false);
  // Wide screens show contact info next to the chat, smaller ones on top of it.
  const isWide = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const searchOpen = search !== null;
  const toggleSearch = () => setSearch(searchOpen ? null : "");

  const searchFromInfo = () => {
    if (!isWide) setInfoOpen(false);
    setSearch(search ?? "");
  };

  const term = search?.trim().toLowerCase();
  const visibleMessages = term
    ? messages.filter((m) => m.text.toLowerCase().includes(term))
    : messages;

  return (
    <Box sx={{ position: "relative", display: "flex", height: "100%" }}>
      <Box
        inert={infoOpen && !isWide}
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          background: (theme) => theme.palette.chat.base,
        }}
      >
        <ChatHeader
          contact={contact}
          online={online}
          searchOpen={searchOpen}
          onToggleSearch={toggleSearch}
          infoOpen={infoOpen}
          onToggleInfo={() => setInfoOpen(!infoOpen)}
          onBack={onBack}
        />
        <Expand open={searchOpen}>
          <Box
            sx={{
              px: (theme) => theme.space.edge,
              py: (theme) => theme.space.item,
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: "chat.bar",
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
          </Box>
        </Expand>
        <MessageList
          messages={visibleMessages}
          loading={loading}
          currentUserId={currentUserId}
          emptyText={
            term
              ? "No messages match your search"
              : "No messages yet. Say hello! 👋"
          }
        />
        <ChatInput onSend={onSend} />
      </Box>
      <AnimatePresence initial={false}>
        {infoOpen && (
          <ContactInfo
            key={isWide ? "beside" : "over"}
            contact={contact}
            overlay={!isWide}
            onSearch={searchFromInfo}
            onClose={() => setInfoOpen(false)}
          />
        )}
      </AnimatePresence>
    </Box>
  );
}
