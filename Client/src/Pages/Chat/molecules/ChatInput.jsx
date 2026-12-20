import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { useTheme } from "@mui/material/styles";
import { MotionBox } from "@/Components/atoms";
import {
  AttachIcon,
  EmojiIcon,
  MicIcon,
  SendIcon,
} from "@/Components/atoms/Icons";
import { entrances, SHOWN, transitions } from "@/theme/motion";
import { fillGradient } from "@/theme/tokens";
import { IMAGE_TYPES } from "@/config";
import toastService from "@/services/toastService";
import { MAX_ATTACHMENT_MB, MAX_ATTACHMENTS, MAX_MESSAGE_LENGTH } from "../Services/constants";
import { comingSoon } from "@/utils/comingSoon";
import AttachmentTray from "./AttachmentTray";
import EmojiPopover from "./EmojiPopover";

const toItem = (file) => ({
  file,
  preview: IMAGE_TYPES.includes(file.type) && URL.createObjectURL(file),
});

/** A new `replyToId` moves the cursor here, ready to type the answer. */
export default function ChatInput({ onSend, replyToId }) {
  const tokens = useTheme().palette.chat;
  const [{ text, items, sending, emojiAnchor }, setState] = useState({
    text: "",
    items: [], // files to send
    sending: false,
    emojiAnchor: null,
  });
  const updateState = (patch) => setState((prev) => ({ ...prev, ...patch }));
  const inputRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    if (replyToId) inputRef.current.focus();
  }, [replyToId]);

  const canSend = text.trim().length > 0 || items.length > 0;

  const addFiles = (event) => {
    const chosen = [...event.target.files];
    event.target.value = ""; // lets the same file be picked again
    const allowed = chosen.filter(({ size }) => size <= MAX_ATTACHMENT_MB * 1024 * 1024);
    if (allowed.length < chosen.length)
      toastService.error(`Files must be smaller than ${MAX_ATTACHMENT_MB} MB`);
    const free = MAX_ATTACHMENTS - items.length;
    if (allowed.length > free)
      toastService.error(`You can send up to ${MAX_ATTACHMENTS} files at once`);
    updateState({ items: [...items, ...allowed.slice(0, free).map(toItem)] });
    inputRef.current.focus();
  };

  const removeItem = (removed) =>
    setState((prev) => ({ ...prev, items: prev.items.filter((item) => item !== removed) }));

  const submit = async (event) => {
    event.preventDefault();
    if (!canSend || sending) return;
    updateState({ sending: true });
    // Each file is its own message, the first one with the text. Unsent ones stay here.
    let caption = text.trim();
    for (const item of items.length ? items : [null]) {
      if (!(await onSend(caption, item?.file))) break;
      if (caption) updateState({ text: "" });
      caption = "";
      if (item) removeItem(item);
    }
    updateState({ sending: false });
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) submit(event);
  };

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{ borderTop: 1, borderColor: "divider", bgcolor: "chat.bar" }}
    >
      {items.length > 0 && (
        <AttachmentTray items={items} sending={sending} onRemove={removeItem} />
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          gap: (theme) => theme.space.row,
          px: (theme) => theme.space.edge,
          py: (theme) => theme.space.item,
        }}
      >
        <IconButton
          aria-label="Insert emoji"
          onClick={(e) => updateState({ emojiAnchor: e.currentTarget })}
        >
          <EmojiIcon />
        </IconButton>
        <EmojiPopover
          anchorEl={emojiAnchor}
          onClose={() => updateState({ emojiAnchor: null })}
          onPick={(emoji) =>
            setState((prev) => ({ ...prev, text: prev.text + emoji }))
          }
        />
        <IconButton
          aria-label="Attach files"
          disabled={sending}
          onClick={() => fileRef.current.click()}
        >
          <AttachIcon sx={{ fontSize: 21 }} />
        </IconButton>
        <input ref={fileRef} type="file" multiple hidden onChange={addFiles} />
        <TextField
          inputRef={inputRef}
          placeholder={items.length ? "Add a caption" : "Type a message"}
          multiline
          maxRows={4}
          value={text}
          onChange={(e) => updateState({ text: e.target.value })}
          onKeyDown={handleKeyDown}
          slotProps={{ htmlInput: { maxLength: MAX_MESSAGE_LENGTH } }}
        />
        <IconButton
          type={canSend ? "submit" : "button"}
          aria-label={canSend ? "Send message" : "Record voice message"}
          onClick={canSend ? undefined : comingSoon("Voice messages")}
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
              key={canSend ? "send" : "mic"}
              component="span"
              initial={entrances.small}
              animate={SHOWN}
              exit={entrances.small}
              transition={transitions.quick}
              sx={{ display: "flex" }}
            >
              {canSend ? <SendIcon sx={{ fontSize: 20 }} /> : <MicIcon sx={{ fontSize: 20 }} />}
            </MotionBox>
          </AnimatePresence>
        </IconButton>
      </Box>
    </Box>
  );
}
