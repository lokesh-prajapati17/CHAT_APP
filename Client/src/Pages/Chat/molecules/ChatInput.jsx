import { useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import TextField from "@mui/material/TextField";
import { useTheme } from "@mui/material/styles";
import {
  AttachIcon,
  EmojiIcon,
  MicIcon,
  SendIcon,
} from "@/Components/atoms/Icons";
import emojiPickerStyle from "@/theme/overrides/emojiPicker";
import { MAX_MESSAGE_LENGTH } from "../Services/constants";
import { comingSoon } from "@/utils/comingSoon";

export default function ChatInput({ onSend }) {
  const tokens = useTheme().palette.chat;
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const inputRef = useRef(null);

  const hasText = text.trim().length > 0;
  const canSend = hasText && !sending;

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
      sx={{
        display: "flex",
        alignItems: "flex-end",
        gap: (theme) => theme.space.row,
        px: (theme) => theme.space.edge,
        py: (theme) => theme.space.item,
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "chat.panel",
      }}
    >
      <IconButton
        aria-label="Insert emoji"
        sx={{ width: 44, height: 44 }}
        onClick={(e) => setEmojiAnchor(e.currentTarget)}
      >
        <EmojiIcon />
      </IconButton>
      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <EmojiPicker
          theme={tokens.mode}
          style={emojiPickerStyle(tokens)}
          onEmojiClick={(emoji) => setText((prev) => prev + emoji.emoji)}
          lazyLoadEmojis
        />
      </Popover>
      <IconButton
        aria-label="Attach file"
        sx={{ width: 44, height: 44 }}
        onClick={comingSoon("Attachments")}
      >
        <AttachIcon sx={{ fontSize: 21 }} />
      </IconButton>
      <TextField
        inputRef={inputRef}
        placeholder="Type a message"
        multiline
        maxRows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        slotProps={{ htmlInput: { maxLength: MAX_MESSAGE_LENGTH } }}
      />
      <IconButton
        type={hasText ? "submit" : "button"}
        aria-label={hasText ? "Send message" : "Record voice message"}
        onClick={hasText ? undefined : comingSoon("Voice messages")}
        disabled={sending}
        sx={{
          flexShrink: 0,
          width: (theme) => theme.sizes.control,
          height: (theme) => theme.sizes.control,
          ml: (theme) => theme.space.row,
          bgcolor: "primary.main",
          color: "primary.contrastText",
          boxShadow: (theme) => `0 8px 20px ${theme.palette.chat.shadow(0.25)}`,
          "&:hover": { bgcolor: "primary.dark" },
          "&.Mui-disabled": {
            bgcolor: "chat.accentSoft",
            color: "chat.onAccent",
            boxShadow: "none",
          },
        }}
      >
        {hasText ? (
          <SendIcon sx={{ fontSize: 20 }} />
        ) : (
          <MicIcon sx={{ fontSize: 20 }} />
        )}
      </IconButton>
    </Box>
  );
}
