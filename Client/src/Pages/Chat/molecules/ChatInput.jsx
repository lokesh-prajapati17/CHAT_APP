import { useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import TextField from "@mui/material/TextField";
import SendIcon from "@mui/icons-material/Send";
import EmojiIcon from "@mui/icons-material/EmojiEmotionsOutlined";
import { MAX_MESSAGE_LENGTH } from "../Services/constants";

export default function ChatInput({ onSend }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const inputRef = useRef(null);

  const canSend = text.trim().length > 0 && !sending;

  const submit = async (event) => {
    event?.preventDefault();
    if (!canSend) return;
    setSending(true);
    const sent = await onSend(text.trim());
    setSending(false);
    if (sent) setText("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) submit(event);
  };

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{ display: "flex", alignItems: "flex-end", gap: 1, p: 1.5, borderTop: 1, borderColor: "divider", bgcolor: "background.paper" }}
    >
      <IconButton aria-label="Insert emoji" onClick={(e) => setEmojiAnchor(e.currentTarget)}>
        <EmojiIcon />
      </IconButton>
      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <EmojiPicker onEmojiClick={(emoji) => setText((prev) => prev + emoji.emoji)} lazyLoadEmojis />
      </Popover>
      <TextField
        inputRef={inputRef}
        size="small"
        placeholder="Type a message"
        multiline
        maxRows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        slotProps={{ htmlInput: { maxLength: MAX_MESSAGE_LENGTH } }}
      />
      <IconButton type="submit" color="primary" aria-label="Send message" disabled={!canSend}>
        <SendIcon />
      </IconButton>
    </Box>
  );
}
