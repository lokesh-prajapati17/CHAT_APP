import { EditorContent } from "@tiptap/react";
import Box from "@mui/material/Box";
import FormatMenu from "./FormatMenu";

/** The message box. Enter sends, Shift+Enter starts a new line or list item, and selected text can be formatted. */
export default function MessageEditor({ editor, isEmpty, placeholder, onEnter }) {
  // Caught before the editor sees it.
  const handleKeyDown = (event) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.stopPropagation();
    event.preventDefault();
    if (event.shiftKey) editor.commands.enter(); // a new line, or the next list item
    else onEnter(event);
  };

  return (
    <Box
      onKeyDownCapture={handleKeyDown}
      sx={{
        position: "relative",
        flex: 1,
        minWidth: 0,
        "& .tiptap": {
          boxSizing: "border-box",
          minHeight: (theme) => theme.sizes.control,
          maxHeight: 112, // about four lines
          overflowY: "auto",
          px: 1.75,
          py: 1.25,
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
          outline: "none",
          bgcolor: "chat.field",
          color: "text.primary",
          caretColor: (theme) => theme.palette.primary.main,
          fontSize: 16, // smaller makes iPhones zoom in
          lineHeight: 1.4,
          overflowWrap: "anywhere",
          transition: "border-color .2s, box-shadow .2s",
        },
        "& .tiptap:focus": {
          borderColor: "primary.main",
          boxShadow: (theme) => `0 0 0 4px ${theme.palette.chat.accentSoft}`,
        },
        "& p": { m: 0 },
        "& ul, & ol": { m: 0, pl: 3 },
        "& code": {
          px: 0.5,
          borderRadius: "5px",
          fontSize: "0.92em",
          bgcolor: "chat.accentSoft",
        },
        ...(isEmpty && {
          "& p::before": {
            content: `"${placeholder}"`,
            float: "left",
            height: 0,
            pointerEvents: "none",
            color: "text.secondary",
            opacity: 0.8,
          },
        }),
      }}
    >
      <EditorContent editor={editor} />
      <FormatMenu editor={editor} />
    </Box>
  );
}
