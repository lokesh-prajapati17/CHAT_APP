import { useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { CloseIcon, PinIcon } from "@/Components/atoms/Icons";
import { getMessageText } from "@/utils/helpers";
import { getSenderName } from "../utils/groups";

/**
 * The chat's pinned messages, under its header. It shows one at a time, the newest first:
 * a click jumps to it and moves on to the one pinned before it. Give it a new `key` when
 * the pins change, so it starts from the newest again.
 */
export default function PinnedBar({
  pinned,
  currentUserId,
  contact,
  onJump,
  onUnpin,
}) {
  const [index, setIndex] = useState(pinned.length - 1);
  const shown = pinned[Math.min(index, pinned.length - 1)];
  if (!shown) return null;
  const count = pinned.length;
  const shownIndex = pinned.indexOf(shown);
  const author = getSenderName(shown.sender, contact, currentUserId);

  const jump = () => {
    onJump(shown._id);
    setIndex((shownIndex - 1 + count) % count);
  };

  return (
    <Box
      sx={[
        {
          display: "flex",
          alignItems: "center",
          gap: 1,
          pl: (theme) => theme.space.edge,
          pr: 1,
          py: 0.75,
          m: "0 18px 8px",
        },
        (theme) => theme.glass.strip,
      ]}
    >
      {/* One mark per pin; the one shown is filled */}
      {count > 1 && (
        <Box
          aria-hidden
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "3px",
            alignSelf: "stretch",
          }}
        >
          {pinned.map(({ _id }, i) => (
            <Box
              key={_id}
              sx={{
                flex: 1,
                width: 3,
                borderRadius: 99,
                bgcolor: i === shownIndex ? "primary.main" : "divider",
                transition: "background-color .2s",
              }}
            />
          ))}
        </Box>
      )}
      <ButtonBase
        onClick={jump}
        aria-label={`Pinned message ${shownIndex + 1} of ${count}, from ${author}. Go to it`}
        sx={{
          flex: 1,
          minWidth: 0,
          justifyContent: "flex-start",
          gap: 1.25,
          textAlign: "left",
          borderRadius: 1,
          py: 0.25,
        }}
      >
        <PinIcon sx={{ fontSize: 18, color: "primary.main", flexShrink: 0 }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            noWrap
            sx={{ fontSize: 12.5, fontWeight: 800, color: "primary.main" }}
          >
            {count > 1
              ? `Pinned message ${shownIndex + 1} of ${count}`
              : "Pinned message"}
          </Typography>
          <Typography noWrap sx={{ fontSize: 13, color: "text.secondary" }}>
            {author}: {getMessageText(shown)}
          </Typography>
        </Box>
      </ButtonBase>
      <IconButton
        aria-label="Unpin this message"
        onClick={() => onUnpin(shown._id)}
      >
        <CloseIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Box>
  );
}
