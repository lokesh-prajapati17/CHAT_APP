import { Fragment, useMemo } from "react";
import Box from "@mui/material/Box";
import { splitMessage } from "../utils/messageText";

const STYLES = {
  bold: { fontWeight: 800 },
  italic: { fontStyle: "italic" },
  code: {
    px: 0.5,
    borderRadius: "5px",
    fontFamily: "ui-monospace, Menlo, Consolas, monospace",
    fontSize: "0.92em",
    bgcolor: "color-mix(in srgb, currentColor 14%, transparent)",
  },
};
const LINES = { underline: "underline", strike: "line-through" };

const renderPart = ({ text, marks, href }, index) => {
  if (!marks.length && !href) return text;
  const lines = marks.map((mark) => LINES[mark]).filter(Boolean);
  if (href) lines.push("underline");
  return (
    <Box
      key={index}
      component={href ? "a" : "span"}
      {...(href && { href, target: "_blank", rel: "noopener noreferrer" })}
      sx={[
        { color: "inherit", textDecoration: lines.join(" ") || "none" },
        ...marks.map((mark) => STYLES[mark]),
      ]}
    >
      {text}
    </Box>
  );
};

/** The text of a message with its formatting and lists, and links that open in a new tab. */
export default function FormattedText({ text, formats }) {
  const blocks = useMemo(() => splitMessage(text, formats), [text, formats]);

  return blocks.map(({ marker, parts }, index) =>
    marker ? (
      // Long items continue below their text, not below the bullet
      <Box key={index} component="span" sx={{ display: "flex" }}>
        <Box component="span" sx={{ flexShrink: 0, whiteSpace: "pre" }}>
          {marker}
        </Box>
        <Box component="span" sx={{ minWidth: 0 }}>
          {parts.map(renderPart)}
        </Box>
      </Box>
    ) : (
      <Fragment key={index}>{parts.map(renderPart)}</Fragment>
    ),
  );
}
