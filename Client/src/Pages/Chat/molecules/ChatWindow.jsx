import Box from "@mui/material/Box";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

export default function ChatWindow({ contact, messages, loading, currentUserId, onSend, onBack }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: "background.default" }}>
      <ChatHeader contact={contact} onBack={onBack} />
      <MessageList messages={messages} loading={loading} currentUserId={currentUserId} />
      <ChatInput onSend={onSend} />
    </Box>
  );
}
