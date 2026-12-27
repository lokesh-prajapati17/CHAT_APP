import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { AppButton } from "@/Components/atoms";
import { dialogPaperSx } from "./infoStyles";

/** Asks before something that cannot be undone. `onConfirm()` resolves to true once done. */
export default function ConfirmDialog({
  title,
  text,
  confirmLabel,
  onConfirm,
  open,
  onClose,
  onExited,
}) {
  const [working, setWorking] = useState(false);

  const confirm = async () => {
    setWorking(true);
    if (await onConfirm()) onClose();
    else setWorking(false);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        transition: { onExited },
        paper: { inert: !open, sx: { ...dialogPaperSx, maxWidth: 360 } },
      }}
    >
      <DialogTitle>{title}</DialogTitle>
      {text && (
        <DialogContent>
          <DialogContentText>{text}</DialogContentText>
        </DialogContent>
      )}
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <AppButton color="error" loading={working} onClick={confirm}>
          {confirmLabel}
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
