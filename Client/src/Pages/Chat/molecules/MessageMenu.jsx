import { useState } from "react";
import Add from "@mui/icons-material/Add";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import MenuItem from "@mui/material/MenuItem";
import MenuList from "@mui/material/MenuList";
import Popover from "@mui/material/Popover";
import {
  CopyIcon,
  ForwardIcon,
  PinIcon,
  ReplyIcon,
  StarIcon,
  TrashIcon,
} from "@/Components/atoms/Icons";
import toastService from "@/services/toastService";
import { QUICK_REACTIONS } from "../Services/constants";
import EmojiPopover from "./EmojiPopover";

const emojiSx = {
  width: 36,
  height: 36,
  borderRadius: "50%",
  fontSize: 20,
  color: "text.primary",
  "&:hover": { scale: "1.2" },
  "&[aria-pressed=true]": { bgcolor: "chat.accentSoft" },
};

const copyText = async ({ text }) => {
  try {
    await navigator.clipboard.writeText(text);
    toastService.success("Message copied");
  } catch {
    toastService.error("Your browser did not allow copying");
  }
};

/** Reactions and actions for `message`. `anchorEl` is the button that opened it. */
export default function MessageMenu({
  message,
  pinned = false,
  anchorEl,
  currentUserId,
  open,
  onClose,
  onExited,
  onReact,
  onReply,
  onForward,
  onToggleStar,
  onTogglePin,
  onDelete,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const myEmoji = message.reactions?.find(
    ({ user }) => user === currentUserId,
  )?.emoji;
  // Opens towards the middle of the chat, from the side the message is on
  const fromSelf = message.sender === currentUserId;
  const side = fromSelf ? "right" : "left";

  const run =
    (action, ...args) =>
    () => {
      onClose();
      action(message, ...args);
    };

  if (pickerOpen) {
    return (
      <EmojiPopover
        anchorEl={open ? anchorEl : null}
        onClose={onClose}
        onExited={onExited}
        onPick={(emoji) => run(onReact, emoji)()}
      />
    );
  }

  const actions = message.deleted
    ? []
    : [
        { label: "Reply", Icon: ReplyIcon, action: onReply },
        ...(message.text
          ? [{ label: "Copy", Icon: CopyIcon, action: copyText }]
          : []),
        { label: "Forward", Icon: ForwardIcon, action: onForward },
        {
          label: message.starred ? "Unstar" : "Star",
          Icon: StarIcon,
          filled: message.starred,
          action: onToggleStar,
        },
        {
          label: pinned ? "Unpin" : "Pin",
          Icon: PinIcon,
          filled: pinned,
          action: () => onTogglePin(message._id, !pinned),
        },
      ];
  actions.push({
    label: "Delete",
    Icon: TrashIcon,
    color: "error.main",
    action: onDelete,
  });

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: side }}
      transformOrigin={{ vertical: "top", horizontal: side }}
      slotProps={{
        transition: { onExited },
        paper: {
          inert: !open, // no second click while it closes
          sx: {
            display: "flex",
            flexDirection: "column",
            alignItems: fromSelf ? "flex-end" : "flex-start",
            gap: 0.75,
            overflow: "visible",
            border: 0,
            boxShadow: "none",
            background: "none", // its two cards are the glass
            backdropFilter: "none",
          },
        },
      }}
    >
      {!message.deleted && (
        <Box
          role="group"
          aria-label="React"
          sx={[
            { display: "flex", p: 0.5, borderRadius: 99 },
            (theme) => theme.glass.float,
          ]}
        >
          {QUICK_REACTIONS.map((emoji) => (
            <IconButton
              key={emoji}
              aria-label={`React with ${emoji}`}
              aria-pressed={emoji === myEmoji}
              onClick={run(onReact, emoji)}
              sx={emojiSx}
            >
              {emoji}
            </IconButton>
          ))}
          <IconButton
            aria-label="More emojis"
            onClick={() => setPickerOpen(true)}
            sx={{ ...emojiSx, color: "text.secondary", bgcolor: "chat.field" }}
          >
            <Add sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      )}
      <MenuList
        disablePadding
        sx={[
          { width: 176, p: 0.5, borderRadius: 1 },
          (theme) => theme.glass.float,
        ]}
      >
        {actions.map(({ label, Icon, filled, color, action }) => (
          <MenuItem
            key={label}
            onClick={run(action)}
            sx={{
              minHeight: 38,
              px: 1.25,
              borderRadius: "10px",
              fontSize: 14,
              fontWeight: 600,
              color,
            }}
          >
            <ListItemIcon
              sx={{
                "&&": { minWidth: 30 },
                color: color ?? (filled ? "primary.main" : "text.secondary"),
              }}
            >
              <Icon
                sx={{ fontSize: 18, ...(filled && { fill: "currentColor" }) }}
              />
            </ListItemIcon>
            {label}
          </MenuItem>
        ))}
      </MenuList>
    </Popover>
  );
}
