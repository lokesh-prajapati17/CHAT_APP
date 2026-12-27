import { AnimatePresence } from "motion/react";
import { useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { CharacterCount } from "@tiptap/extensions";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import { useTheme } from "@mui/material/styles";
import { MotionBox } from "@/Components/atoms";
import {
  AttachIcon,
  EmojiIcon,
  MicIcon,
  SendIcon,
} from "@/Components/atoms/Icons";
import { entrances, SHOWN, transitions } from "@/theme/motion";
import { IMAGE_TYPES } from "@/config";
import toastService from "@/services/toastService";
import {
  MAX_ATTACHMENT_MB,
  MAX_ATTACHMENTS,
  MAX_MESSAGE_LENGTH,
} from "../Services/constants";
import { comingSoon } from "@/utils/comingSoon";
import AttachmentTray from "./AttachmentTray";
import EmojiPopover from "./EmojiPopover";
import MessageEditor from "./MessageEditor";
import { readDocument } from "../utils/messageText";

// Only what a message can store: see readDocument.
const EDITOR = {
  extensions: [
    StarterKit.configure({
      blockquote: false,
      codeBlock: false,
      heading: false,
      horizontalRule: false,
      link: false, // links are found when the message is shown
      trailingNode: false,
    }),
    CharacterCount.configure({ limit: MAX_MESSAGE_LENGTH }),
  ],
  editorProps: {
    attributes: {
      role: "textbox",
      "aria-multiline": "true",
      "aria-label": "Message",
    },
  },
};

const toItem = (file) => ({
  file,
  preview: IMAGE_TYPES.includes(file.type) && URL.createObjectURL(file),
});

/**
 * A new `replyToId` moves the cursor here, ready to type the answer.
 * `ref` gets { addFiles }, for files dropped on the chat.
 * `onTyping(typing)` is called on every change of the text: false once it is empty.
 */
export default function ChatInput({ ref, onSend, replyToId, onTyping }) {
  const tokens = useTheme().palette.chat;
  const [{ items, sending, emojiAnchor }, setState] = useState({
    items: [], // files to send
    sending: false,
    emojiAnchor: null,
  });
  const updateState = (patch) => setState((prev) => ({ ...prev, ...patch }));
  const editor = useEditor(EDITOR);
  const { isEmpty, hasText } = useEditorState({
    editor,
    selector: () => ({
      isEmpty: editor.isEmpty,
      hasText: editor.getText().trim() !== "",
    }),
  });
  const fileRef = useRef(null);

  useEffect(() => {
    if (replyToId) editor.commands.focus();
  }, [replyToId, editor]);

  useEffect(() => {
    const handleUpdate = () => onTyping(editor.getText().trim() !== "");
    editor.on("update", handleUpdate);
    return () => editor.off("update", handleUpdate);
  }, [editor, onTyping]);

  const canSend = hasText || items.length > 0;

  const addFiles = (chosen) => {
    if (sending) {
      toastService.info("Wait until the current files are sent");
      return;
    }
    const allowed = chosen.filter(
      ({ size }) => size <= MAX_ATTACHMENT_MB * 1024 * 1024,
    );
    if (allowed.length < chosen.length)
      toastService.error(`Files must be smaller than ${MAX_ATTACHMENT_MB} MB`);
    const free = MAX_ATTACHMENTS - items.length;
    if (allowed.length > free)
      toastService.error(`You can send up to ${MAX_ATTACHMENTS} files at once`);
    updateState({ items: [...items, ...allowed.slice(0, free).map(toItem)] });
    editor.commands.focus();
  };

  useImperativeHandle(ref, () => ({ addFiles }));

  const pickFiles = ({ target }) => {
    const chosen = [...target.files];
    target.value = ""; // lets the same file be picked again
    addFiles(chosen);
  };

  const removeItem = (removed) =>
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item !== removed),
    }));

  const submit = async (event) => {
    event.preventDefault();
    if (!canSend || sending) return;
    updateState({ sending: true });
    // The text and all files are one message. If it fails, everything stays here to try again.
    const content = readDocument(editor.state.doc);
    const files = items.map(({ file }) => file);
    const sent = await onSend({ ...content, files });
    updateState({ sending: false, ...(sent && { items: [] }) });
    if (editor.isDestroyed) return; // the user left this chat during a long upload
    if (sent && content.text) editor.commands.clearContent();
    editor.commands.focus();
  };

  return (
    <Box component="form" onSubmit={submit}>
      {items.length > 0 && (
        <AttachmentTray items={items} sending={sending} onRemove={removeItem} />
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          gap: "10px",
          p: "4px 18px 18px",
        }}
      >
        <Box
          sx={[
            {
              flex: 1,
              minWidth: 0,
              display: "flex",
              alignItems: "flex-end",
              p: "5px",
            },
            (theme) => theme.glass.composer,
          ]}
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
            onPick={(emoji) => editor.commands.insertContent(emoji)}
          />
          <IconButton
            aria-label="Attach files"
            disabled={sending}
            onClick={() => fileRef.current.click()}
          >
            <AttachIcon sx={{ fontSize: 21 }} />
          </IconButton>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={pickFiles}
          />
          <MessageEditor
            editor={editor}
            isEmpty={isEmpty}
            placeholder={items.length ? "Add a caption" : "Type a message"}
            onEnter={submit}
          />
        </Box>
        <IconButton
          type={canSend ? "submit" : "button"}
          aria-label={canSend ? "Send message" : "Record voice message"}
          onClick={canSend ? undefined : comingSoon("Voice messages")}
          disabled={sending}
          sx={[
            { flexShrink: 0, width: 56, height: 56, borderRadius: "18px" },
            (theme) => theme.glass.button,
            {
              "&.Mui-disabled": {
                background: tokens.accentSoft,
                color: "text.secondary",
                boxShadow: "none",
              },
            },
          ]}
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
              {canSend ? (
                <SendIcon sx={{ fontSize: 20 }} />
              ) : (
                <MicIcon sx={{ fontSize: 20 }} />
              )}
            </MotionBox>
          </AnimatePresence>
        </IconButton>
      </Box>
    </Box>
  );
}
