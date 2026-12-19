import { useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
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
  const searchOpen = search !== null;
  const toggleSearch = () => setSearch(searchOpen ? null : "");

  const term = search?.trim().toLowerCase();
  const visibleMessages = term
    ? messages.filter((m) => m.text.toLowerCase().includes(term))
    : messages;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "chat.chatBg",
      }}
    >
      <ChatHeader
        contact={contact}
        online={online}
        searchOpen={searchOpen}
        onToggleSearch={toggleSearch}
        onOpenInfo={() => setInfoOpen(true)}
        onBack={onBack}
      />
      <Expand open={searchOpen}>
        <Box
          sx={{
            px: (theme) => theme.space.edge,
            py: (theme) => theme.space.item,
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "chat.panel",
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
      <ContactInfo
        contact={contact}
        online={online}
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
      />
    </Box>
  );
}
