import Box from "@mui/material/Box";
import MessageBubble from "@/Pages/Chat/molecules/MessageBubble";

const SENT_AT = new Date().toISOString();
const SAMPLE_MESSAGES = [
  { _id: "1", text: "Hey! How does this look?", createdAt: SENT_AT },
  { _id: "2", text: "Looks great 👌", createdAt: SENT_AT, readAt: SENT_AT, fromSelf: true },
];

/** Sample chat using the current theme, so a choice shows before opening a chat. */
export default function ChatPreview() {
  return (
    <Box
      role="img"
      aria-label="Chat preview"
      sx={{
        height: (theme) => theme.sizes.preview,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        px: (theme) => theme.space.edge,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        background: (theme) => theme.palette.chat.wallpaper,
      }}
    >
      {SAMPLE_MESSAGES.map(({ fromSelf = false, ...message }) => (
        <MessageBubble key={message._id} message={message} fromSelf={fromSelf} />
      ))}
    </Box>
  );
}
