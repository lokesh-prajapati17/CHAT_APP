import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import { DELETE_FOR_EVERYONE_MS } from "../Services/constants";

/** Asks who to delete `message` for. Mount it while open. The server checks the time limit too. */
export default function DeleteDialog({ message, fromSelf, onDelete, onClose }) {
  const [canDeleteForEveryone] = useState(
    () =>
      fromSelf &&
      !message.deleted &&
      Date.now() - new Date(message.createdAt) < DELETE_FOR_EVERYONE_MS,
  );

  const remove = (everyone) => {
    onClose();
    onDelete(message._id, everyone);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="delete-title"
      slotProps={{
        paper: {
          sx: { maxWidth: 340, borderRadius: 1, bgcolor: "chat.panel" },
        },
      }}
    >
      <DialogTitle id="delete-title">Delete message?</DialogTitle>
      <Stack sx={{ gap: 1, px: 3, pb: 3 }}>
        {canDeleteForEveryone && (
          <Button variant="outlined" color="error" onClick={() => remove(true)}>
            Delete for everyone
          </Button>
        )}
        <Button variant="outlined" color="error" onClick={() => remove(false)}>
          Delete for me
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </Stack>
    </Dialog>
  );
}
