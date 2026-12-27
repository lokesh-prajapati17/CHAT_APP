import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { AppButton, SearchField } from "@/Components/atoms";
import { getDisplayName } from "@/utils/helpers";
import useUserSearch from "../hooks/useUserSearch";
import { MAX_FORWARD_CHATS } from "../Services/constants";
import UserList from "./UserList";

/**
 * Chooses who gets a copy of a message: people found by the search, and `groups` the user may
 * write to, whose names match it. `onForward(chats)` resolves to true when sent.
 */
export default function ForwardDialog({ groups = [], open, onForward, onClose, onExited }) {
  const { search, setSearch, results } = useUserSearch();
  const [chosen, setChosen] = useState([]); // whole chats, so they survive a new search
  const term = search.trim().toLowerCase();
  const matchingGroups = groups.filter(({ name }) => name.toLowerCase().includes(term));
  const [sending, setSending] = useState(false);

  const toggle = (user) =>
    setChosen((prev) => {
      if (prev.some(({ _id }) => _id === user._id))
        return prev.filter(({ _id }) => _id !== user._id);
      return prev.length < MAX_FORWARD_CHATS ? [...prev, user] : prev;
    });

  const submit = async () => {
    setSending(true);
    if (await onForward(chosen)) onClose();
    else setSending(false);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        transition: { onExited },
        paper: {
          inert: !open, // no second click while it closes
          sx: { height: 560, borderRadius: 1, bgcolor: "chat.panel" },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>Forward to</DialogTitle>
      <Box
        sx={{
          px: (theme) => theme.space.edge,
          pb: (theme) => theme.space.item,
        }}
      >
        <SearchField
          autoFocus
          label="Search by name or username"
          value={search}
          onChange={setSearch}
        />
      </Box>
      <UserList
        {...results}
        users={[...matchingGroups, ...results.users]}
        selectedIds={chosen.map(({ _id }) => _id)}
        onSelect={toggle}
      />
      <DialogActions
        sx={{
          p: (theme) => theme.space.edge,
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Typography
          noWrap
          variant="body2"
          sx={{ flex: 1, color: "text.secondary" }}
        >
          {chosen.map(getDisplayName).join(", ") ||
            `Choose up to ${MAX_FORWARD_CHATS} chats`}
        </Typography>
        <Button onClick={onClose}>Cancel</Button>
        <AppButton loading={sending} disabled={!chosen.length} onClick={submit}>
          Forward
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
