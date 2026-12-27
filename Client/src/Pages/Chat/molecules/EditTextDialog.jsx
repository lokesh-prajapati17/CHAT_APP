import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { AppButton } from "@/Components/atoms";
import { dialogPaperSx } from "./infoStyles";

/** Edits one piece of text. `onSave(text)` resolves to true once saved; `required` refuses empty text. */
export default function EditTextDialog({
  title,
  label,
  initialValue,
  maxLength,
  multiline = false,
  required = false,
  onSave,
  open,
  onClose,
  onExited,
}) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    if (await onSave(value.trim())) onClose();
    else setSaving(false);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        transition: { onExited },
        paper: { component: "form", onSubmit: save, inert: !open, sx: dialogPaperSx },
      }}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          label={label}
          value={value}
          multiline={multiline}
          minRows={multiline ? 3 : undefined}
          onChange={(e) => setValue(e.target.value)}
          slotProps={{ htmlInput: { maxLength } }}
          helperText={`${value.length}/${maxLength}`}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <AppButton
          type="submit"
          loading={saving}
          disabled={(required && !value.trim()) || value.trim() === initialValue}
        >
          Save
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
