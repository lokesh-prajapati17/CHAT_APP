import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import { CloseIcon, FileIcon, VideoIcon } from "@/Components/atoms/Icons";
import { formatFileSize } from "@/utils/helpers";

/** The files that go with the next message: `items` of { file, preview }, where photos have a preview URL. */
export default function AttachmentTray({ items, sending, onRemove }) {
  return (
    <Box>
      {sending && <LinearProgress aria-label="Sending files" />}
      <Box
        role="list"
        aria-label="Files to send"
        sx={{
          display: "flex",
          gap: 1,
          overflowX: "auto",
          px: "18px", // in line with the message box
          pt: 1.25,
          pb: 0.75,
        }}
      >
        {items.map((item, index) => {
          const { file, preview } = item;
          const Icon = file.type.startsWith("video/") ? VideoIcon : FileIcon;
          return (
            <Box
              key={preview || index}
              role="listitem"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexShrink: 0,
                width: 210,
                p: 0.75,
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "chat.field",
              }}
            >
              {preview ? (
                <Box
                  component="img"
                  src={preview}
                  alt=""
                  onLoad={() => URL.revokeObjectURL(preview)} // stays visible, but frees the memory
                  sx={{
                    flexShrink: 0,
                    width: 42,
                    height: 42,
                    borderRadius: "10px",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <Box
                  sx={{
                    flexShrink: 0,
                    width: 42,
                    height: 42,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "10px",
                    color: "primary.main",
                    bgcolor: "chat.accentSoft",
                  }}
                >
                  <Icon />
                </Box>
              )}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontSize: 13, fontWeight: 700 }}>
                  {file.name}
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: "text.secondary" }}>
                  {formatFileSize(file.size)}
                </Typography>
              </Box>
              <IconButton
                aria-label={`Remove ${file.name}`}
                disabled={sending}
                onClick={() => onRemove(item)}
                sx={{ width: 28, height: 28 }}
              >
                <CloseIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
