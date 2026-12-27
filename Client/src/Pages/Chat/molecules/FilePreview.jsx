import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { Loader } from "@/Components/atoms";
import { FileIcon } from "@/Components/atoms/Icons";
import { EmptyState } from "@/Components/common";
import loadPreview from "../utils/loadPreview";

const mediaSx = {
  display: "block",
  m: "auto",
  maxWidth: "100%",
  maxHeight: "100%",
  objectFit: "contain",
};
const pageSx = {
  width: "100%",
  maxWidth: 960,
  mx: "auto",
  boxSizing: "border-box",
  p: 2,
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
  bgcolor: "background.paper",
};

const cellText = (value) =>
  value instanceof Date
    ? value.toLocaleDateString([], { timeZone: "UTC" })
    : String(value ?? "");

function Note({ children }) {
  return (
    <Typography sx={{ mb: 1.5, fontSize: 13, color: "text.secondary" }}>
      {children}
    </Typography>
  );
}

// One continuous page that fits the screen, without HTML embedded in the document
const WORD_OPTIONS = {
  inWrapper: false,
  ignoreWidth: true,
  ignoreHeight: true,
  renderAltChunks: false,
};

/** Drawn inside a sandboxed frame: the document may come from anyone, so it cannot run scripts or restyle the app. */
function WordDocument({ blob, onFail }) {
  const frameRef = useRef(null);

  useEffect(() => {
    const { body } = frameRef.current.contentDocument;
    body.style.cssText =
      "max-width: 820px; margin: 0 auto; padding: 16px; overflow-wrap: anywhere";
    import("docx-preview")
      .then(({ renderAsync }) => renderAsync(blob, body, body, WORD_OPTIONS))
      .catch(onFail);
  }, [blob, onFail]);

  return (
    <Box
      component="iframe"
      ref={frameRef}
      title="Document"
      sandbox="allow-same-origin"
      sx={{ width: "100%", height: "100%", border: 0, bgcolor: "#fff" }}
    />
  );
}

function Sheets({ sheets }) {
  return sheets.map(({ name, rows, hidden }) => (
    <Box
      key={name}
      sx={{ ...pageSx, maxWidth: "none", mb: 2, overflowX: "auto" }}
    >
      <Typography component="h3" sx={{ mb: 1, fontWeight: 700 }}>
        {name}
      </Typography>
      {hidden > 0 && (
        <Note>
          The first {rows.length} rows are shown. Download the file to see{" "}
          {hidden} more.
        </Note>
      )}
      <Table size="small" sx={{ width: "auto" }}>
        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {row.map((value, index) => (
                <TableCell
                  key={index}
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    whiteSpace: "nowrap",
                  }}
                >
                  {cellText(value)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  ));
}

/** Shows what is inside an attachment, whatever its format. */
export default function FilePreview({ attachment, url }) {
  const { name } = attachment;
  const [preview, setPreview] = useState(); // undefined while loading, null if there is none
  const showNone = useCallback(() => setPreview(null), []);

  useEffect(() => {
    const controller = new AbortController();
    let src;
    loadPreview(attachment, url, controller.signal)
      .catch(() => null)
      .then((loaded) => {
        src = loaded?.src;
        if (controller.signal.aborted) URL.revokeObjectURL(src);
        else setPreview(loaded);
      });
    return () => {
      controller.abort();
      URL.revokeObjectURL(src);
    };
  }, [attachment, url]);

  if (preview === undefined) return <Loader />;
  switch (preview?.type) {
    case "image":
      return (
        <Box
          component="img"
          src={preview.src}
          alt={name}
          onError={showNone}
          sx={mediaSx}
        />
      );
    case "video":
      return (
        <Box
          component="video"
          src={preview.src}
          controls
          autoPlay
          onError={showNone}
          sx={mediaSx}
        />
      );
    case "audio":
      return (
        <Box
          component="audio"
          src={preview.src}
          controls
          autoPlay
          onError={showNone}
          sx={{ m: "auto", width: "min(480px, 100%)" }}
        />
      );
    case "pdf":
      return (
        <Box
          component="iframe"
          src={preview.src}
          title={name}
          sx={{ width: "100%", height: "100%", border: 0 }}
        />
      );
    case "word":
      return <WordDocument blob={preview.blob} onFail={showNone} />;
    case "sheets":
      return <Sheets sheets={preview.sheets} />;
    case "text":
      return (
        <Box sx={pageSx}>
          {preview.note && <Note>{preview.note}</Note>}
          <Box
            component="pre"
            sx={{
              m: 0,
              fontSize: 13.5,
              lineHeight: 1.55,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {preview.text}
          </Box>
        </Box>
      );
    default:
      return (
        <EmptyState
          icon={FileIcon}
          title="No preview available"
          description="Download the file to open it on your device."
        />
      );
  }
}
