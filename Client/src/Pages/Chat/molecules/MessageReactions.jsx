import { useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import { UserAvatar } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import { getDisplayName } from "@/utils/helpers";
import { findPerson } from "../utils/groups";

const rowSx = {
  display: "flex",
  alignItems: "center",
  gap: 1.25,
  width: "100%",
  boxSizing: "border-box",
  p: 0.75,
  borderRadius: "10px",
  textAlign: "left",
};

/** Opens above the chip in the lower part of the screen, so it never covers the message bar. */
const getPlacement = (anchorEl, side) => {
  const opensUp =
    anchorEl?.getBoundingClientRect().bottom > window.innerHeight * 0.6;
  return {
    anchorOrigin: { vertical: opensUp ? -6 : "bottom", horizontal: side },
    transformOrigin: { vertical: opensUp ? "bottom" : -6, horizontal: side },
  };
};

function ReactionRow({ user, name, hint, emoji, ...props }) {
  return (
    <Box
      {...props}
      sx={{
        ...rowSx,
        ...(props.onClick && {
          "&:hover, &:focus-visible": { bgcolor: "action.hover" },
        }),
      }}
    >
      <UserAvatar user={user} size={32} />
      <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          noWrap
          sx={{
            display: "block",
            fontSize: 13.5,
            fontWeight: 700,
            lineHeight: 1.3,
          }}
        >
          {name}
        </Typography>
        {hint && (
          <Typography
            component="span"
            sx={{
              display: "block",
              fontSize: 11.5,
              lineHeight: 1.3,
              color: "text.secondary",
            }}
          >
            {hint}
          </Typography>
        )}
      </Box>
      <Box component="span" sx={{ fontSize: 19, lineHeight: 1 }}>
        {emoji}
      </Box>
    </Box>
  );
}

/**
 * Chip with the reactions of a message, on its `side` ("left" or "right").
 * Pressing it shows who reacted; your own reaction can be removed there.
 */
export default function MessageReactions({
  reactions,
  contact,
  side,
  onReact,
  sx,
}) {
  const { user: me } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const close = () => setAnchorEl(null);

  const emojis = [...new Set(reactions.map(({ emoji }) => emoji))].join("");
  const mine = reactions.find(({ user }) => user === me._id);
  const theirs = reactions.filter(({ user }) => user !== me._id);
  // In a group, each reaction is from one of the members.
  const personOf = (userId) =>
    contact?.isGroup ? findPerson(contact, userId) : contact;

  const removeMine = () => {
    close();
    onReact(mine.emoji); // the same emoji again takes it back
  };

  return (
    <>
      <ButtonBase
        aria-label={`${emojis} ${reactions.length}, see who reacted`}
        aria-haspopup="dialog"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          gap: 0.5,
          height: 24,
          px: 0.75,
          borderRadius: 99,
          border: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          color: "text.primary",
          fontFamily: "inherit",
          fontSize: 13,
          fontWeight: 700,
          whiteSpace: "nowrap",
          "&:hover": { bgcolor: "chat.active" },
          ...sx,
        }}
      >
        {emojis}
        {reactions.length > 1 && <span>{reactions.length}</span>}
      </ButtonBase>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        {...getPlacement(anchorEl, side)}
        slotProps={{
          paper: { "aria-label": "Reactions", sx: { width: 220, p: 0.5 } },
        }}
      >
        {mine && (
          <ReactionRow
            component={ButtonBase}
            user={me}
            name="You"
            hint="Click to remove"
            emoji={mine.emoji}
            onClick={removeMine}
          />
        )}
        {theirs.map(({ user, emoji }) => (
          <ReactionRow
            key={user}
            user={personOf(user)}
            name={getDisplayName(personOf(user)) || "Former member"}
            emoji={emoji}
          />
        ))}
      </Popover>
    </>
  );
}
