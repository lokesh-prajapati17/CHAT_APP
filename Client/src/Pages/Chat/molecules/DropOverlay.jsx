import { AnimatePresence } from "motion/react";
import Typography from "@mui/material/Typography";
import { Reveal } from "@/Components/atoms";
import { AttachIcon } from "@/Components/atoms/Icons";
import { entrances, transitions } from "@/theme/motion";
import { MAX_ATTACHMENT_MB, MAX_ATTACHMENTS } from "../Services/constants";

/** Covers the chat while files are held over it. Lets the drop through to what is below. */
export default function DropOverlay({ open }) {
  return (
    <AnimatePresence>
      {open && (
        <Reveal
          transition={transitions.quick}
          exit={entrances.fade}
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 3,
            display: "flex",
            p: 2,
            pointerEvents: "none",
            bgcolor: (theme) =>
              `color-mix(in srgb, ${theme.palette.chat.panel} 72%, transparent)`,
            backdropFilter: "blur(14px)",
          }}
        >
          <Reveal
            from="small"
            transition={transitions.spring}
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              p: 2,
              textAlign: "center",
              border: 2,
              borderStyle: "dashed",
              borderColor: "primary.main",
              borderRadius: 1,
            }}
          >
            <AttachIcon sx={{ fontSize: 40, color: "primary.main" }} />
            <Typography variant="h6">Drop files to attach them</Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Up to {MAX_ATTACHMENTS} files, {MAX_ATTACHMENT_MB} MB each
            </Typography>
          </Reveal>
        </Reveal>
      )}
    </AnimatePresence>
  );
}
