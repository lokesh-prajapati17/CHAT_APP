import { useState } from "react";
import PlayArrow from "@mui/icons-material/PlayArrowRounded";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { CloseIcon, DownloadIcon } from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import { formatFileSize, getAssetUrl, getExtension } from "@/utils/helpers";
import FilePreview from "./FilePreview";

const fillSx = {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

/** Name and size, next to a badge with the format. */
function FileDetails({ name, size }) {
  return (
    <>
      <Box
        component="span"
        sx={{
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          width: 42,
          height: 42,
          borderRadius: "10px",
          fontSize: 11,
          fontWeight: 800,
          bgcolor: "color-mix(in srgb, currentColor 14%, transparent)",
        }}
      >
        {getExtension(name).slice(0, 4).toUpperCase() || "FILE"}
      </Box>
      <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          noWrap
          sx={{ display: "block", fontSize: 14, fontWeight: 700 }}
        >
          {name}
        </Typography>
        <Typography component="span" sx={{ display: "block", fontSize: 12 }}>
          {formatFileSize(size)}
        </Typography>
      </Box>
    </>
  );
}

/** The photo, video or file sent with a message. Clicking it opens the preview. */
export default function MessageAttachment({ attachment, sx }) {
  const [open, setOpen] = useState(false);
  const { kind, name, size } = attachment;
  const url = getAssetUrl(attachment.url);
  const close = () => setOpen(false);

  return (
    <>
      <ButtonBase
        aria-label={`Open ${name}`}
        onClick={() => setOpen(true)}
        sx={{
          display: "flex",
          width: 280,
          maxWidth: "100%",
          my: 0.5,
          borderRadius: "10px",
          overflow: "hidden",
          textAlign: "left",
          bgcolor: "color-mix(in srgb, currentColor 10%, transparent)", // fills the space while media loads
          ...(kind === "file"
            ? { gap: 1.25, p: 1 }
            : { aspectRatio: "4 / 3" }), // fixed, so the chat does not move when the media loads
          ...sx,
        }}
      >
        {kind === "image" && (
          <Box
            component="img"
            src={url}
            alt={name}
            loading="lazy"
            sx={fillSx}
          />
        )}
        {kind === "video" && (
          <>
            {/* #t shows the first frame in browsers that otherwise show nothing */}
            <Box
              component="video"
              src={`${url}#t=0.1`}
              preload="metadata"
              muted
              playsInline
              sx={{ ...fillSx, bgcolor: "#000" }}
            />
            <PlayArrow
              sx={{
                position: "absolute",
                inset: 0,
                m: "auto",
                p: 1,
                boxSizing: "content-box",
                fontSize: 32,
                borderRadius: "50%",
                color: "#fff",
                bgcolor: "rgb(0 0 0 / .55)",
              }}
            />
          </>
        )}
        {kind === "file" && <FileDetails name={name} size={size} />}
      </ButtonBase>
      <Dialog
        fullScreen
        open={open}
        onClose={close}
        aria-label={name}
        slotProps={{
          paper: { sx: { borderRadius: 0, bgcolor: "chat.panel" } },
        }}
      >
        <PaneHeader divider>
          <FileDetails name={name} size={size} />
          <IconButton
            aria-label="Download"
            href={`${url}?name=${encodeURIComponent(name)}`}
          >
            <DownloadIcon />
          </IconButton>
          <IconButton edge="end" aria-label="Close preview" onClick={close}>
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </PaneHeader>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            overflow: "auto",
            p: { xs: 1, md: 2 },
            "& > *": { flexShrink: 0 },
          }}
        >
          <FilePreview attachment={attachment} url={url} />
        </Box>
      </Dialog>
    </>
  );
}
