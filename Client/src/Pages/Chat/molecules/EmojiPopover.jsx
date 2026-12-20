import { lazy, Suspense } from "react";
import Box from "@mui/material/Box";
import Popover from "@mui/material/Popover";
import { useTheme } from "@mui/material/styles";
import { Loader } from "@/Components/atoms";
import emojiPickerStyle from "@/theme/overrides/emojiPicker";

const PICKER_SIZE = { width: 350, height: 450 };

// Large package: downloaded the first time the picker opens.
const EmojiPicker = lazy(() => import("emoji-picker-react"));

/** All emojis, opened above `anchorEl`. Closed while `anchorEl` is null. */
export default function EmojiPopover({ anchorEl, onClose, onExited, onPick }) {
  const tokens = useTheme().palette.chat;

  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      slotProps={{ transition: { onExited } }}
      anchorOrigin={{ vertical: "top", horizontal: "left" }}
      transformOrigin={{ vertical: "bottom", horizontal: "left" }}
    >
      <Box sx={PICKER_SIZE}>
        <Suspense fallback={<Loader />}>
          <EmojiPicker
            {...PICKER_SIZE}
            theme={tokens.mode}
            style={emojiPickerStyle(tokens)}
            onEmojiClick={({ emoji }) => onPick(emoji)}
            lazyLoadEmojis
          />
        </Suspense>
      </Box>
    </Popover>
  );
}
