import { AnimatePresence } from "motion/react";
import { lazy, Suspense, useRef, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import TextField from "@mui/material/TextField";
import { useTheme } from "@mui/material/styles";
import { Loader, MotionBox } from "@/Components/atoms";
import {
  AttachIcon,
  EmojiIcon,
  MicIcon,
  SendIcon,
} from "@/Components/atoms/Icons";
import { entrances, SHOWN, transitions } from "@/theme/motion";
import emojiPickerStyle from "@/theme/overrides/emojiPicker";
import { fillGradient } from "@/theme/tokens";
import { MAX_MESSAGE_LENGTH } from "../Services/constants";
import { comingSoon } from "@/utils/comingSoon";

const PICKER_SIZE = { width: 350, height: 450 };

// Large package: downloaded the first time the picker opens.
const EmojiPicker = lazy(() => import("emoji-picker-react"));

export default function ChatInput({ onSend }) {
  const tokens = useTheme().palette.chat;
  const [{ text, sending, emojiAnchor }, setState] = useState({
    text: "",
    sending: false,
    emojiAnchor: null,
  });
  const updateState = (patch) => setState((prev) => ({ ...prev, ...patch }));
  const inputRef = useRef(null);

  const hasText = text.trim().length > 0;

  const submit = async (event) => {
    event.preventDefault();
    if (!hasText || sending) return;
    updateState({ sending: true });
    const sent = await onSend(text.trim());
    updateState({ sending: false, ...(sent && { text: "" }) });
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
        bgcolor: "chat.bar",
      }}
    >
      <IconButton
        aria-label="Insert emoji"
        onClick={(e) => updateState({ emojiAnchor: e.currentTarget })}
      >
        <EmojiIcon />
      </IconButton>
      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => updateState({ emojiAnchor: null })}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box sx={{ width: PICKER_SIZE.width, height: PICKER_SIZE.height }}>
          <Suspense fallback={<Loader />}>
            <EmojiPicker
              {...PICKER_SIZE}
              theme={tokens.mode}
              style={emojiPickerStyle(tokens)}
              onEmojiClick={({ emoji }) =>
                setState((prev) => ({ ...prev, text: prev.text + emoji }))
              }
              lazyLoadEmojis
            />
          </Suspense>
        </Box>
      </Popover>
      <IconButton aria-label="Attach file" onClick={comingSoon("Attachments")}>
        <AttachIcon sx={{ fontSize: 21 }} />
      </IconButton>
      <TextField
        inputRef={inputRef}
        placeholder="Type a message"
        multiline
        maxRows={4}
        value={text}
        onChange={(e) => updateState({ text: e.target.value })}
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
          borderRadius: "50%",
          ml: (theme) => theme.space.row,
          background: fillGradient(tokens.fill),
          color: "chat.onFill",
          boxShadow: `0 6px 18px ${tokens.glow[0]}`,
          "&:hover": { background: fillGradient(tokens.fill), filter: "brightness(1.08)" },
          "&.Mui-disabled": {
            background: tokens.accentSoft,
            color: "text.secondary",
            boxShadow: "none",
          },
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <MotionBox
            key={hasText ? "send" : "mic"}
            component="span"
            initial={entrances.small}
            animate={SHOWN}
            exit={entrances.small}
            transition={transitions.quick}
            sx={{ display: "flex" }}
          >
            {hasText ? <SendIcon sx={{ fontSize: 20 }} /> : <MicIcon sx={{ fontSize: 20 }} />}
          </MotionBox>
        </AnimatePresence>
      </IconButton>
    </Box>
  );
}
