import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import Code from "@mui/icons-material/Code";
import FormatBold from "@mui/icons-material/FormatBold";
import FormatItalic from "@mui/icons-material/FormatItalic";
import FormatListBulleted from "@mui/icons-material/FormatListBulleted";
import FormatListNumbered from "@mui/icons-material/FormatListNumbered";
import FormatStrikethrough from "@mui/icons-material/FormatStrikethrough";
import FormatUnderlined from "@mui/icons-material/FormatUnderlined";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";

// `name` is what the editor calls it
const FORMATS = [
  { name: "bold", label: "Bold", Icon: FormatBold, command: "toggleBold" },
  { name: "italic", label: "Italic", Icon: FormatItalic, command: "toggleItalic" },
  { name: "underline", label: "Underline", Icon: FormatUnderlined, command: "toggleUnderline" },
  { name: "strike", label: "Strikethrough", Icon: FormatStrikethrough, command: "toggleStrike" },
  { name: "code", label: "Code", Icon: Code, command: "toggleCode" },
  { name: "bulletList", label: "Bulleted list", Icon: FormatListBulleted, command: "toggleBulletList" },
  { name: "orderedList", label: "Numbered list", Icon: FormatListNumbered, command: "toggleOrderedList" },
];

/** Formatting for the selected text. Appears above it. */
export default function FormatMenu({ editor }) {
  const active = useEditorState({
    editor,
    selector: () =>
      FORMATS.filter(({ name }) => editor.isActive(name)).map(
        ({ name }) => name,
      ),
  });

  return (
    <BubbleMenu editor={editor} style={{ zIndex: 2 }}>
      <Paper
        role="toolbar"
        aria-label="Formatting"
        onMouseDown={(event) => event.preventDefault()} // keeps the text selected
        sx={{
          display: "flex",
          gap: 0.25,
          p: 0.5,
          border: 1,
          borderColor: "divider",
          boxShadow: (theme) =>
            `0 10px 30px ${theme.palette.chat.shadow(0.18)}`,
        }}
      >
        {FORMATS.map(({ name, label, Icon, command }) => (
          <IconButton
            key={name}
            aria-label={label}
            aria-pressed={active.includes(name)}
            onClick={() => editor.chain().focus()[command]().run()}
            sx={{
              width: 34,
              height: 34,
              "&[aria-pressed=true]": {
                color: "primary.main",
                bgcolor: "chat.accentSoft",
              },
            }}
          >
            <Icon sx={{ fontSize: 19 }} />
          </IconButton>
        ))}
      </Paper>
    </BubbleMenu>
  );
}
