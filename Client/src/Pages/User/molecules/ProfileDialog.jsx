import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { AppButton, FormTextField } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import AvatarPicker from "./AvatarPicker";
import userApiServices from "../Services/userApiServices";
import { PROFILE_SCHEMA } from "../Services/constants";

function ProfileForm({ user, onClose }) {
  const { updateUser } = useAuth();
  const [file, setFile] = useState(null);
  const {
    control,
    handleSubmit,
    formState: { isDirty, isSubmitting },
  } = useForm({
    resolver: yupResolver(PROFILE_SCHEMA),
    defaultValues: { username: user.username, email: user.email },
  });

  const onSubmit = async (values) => {
    try {
      let updatedUser = user;
      if (file) updatedUser = await userApiServices.updateAvatar(user._id, file);
      if (isDirty) updatedUser = await userApiServices.updateProfile(user._id, values);
      updateUser(updatedUser);
      toast.success("Profile updated");
      onClose();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <DialogTitle>Your profile</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1, alignItems: "center" }}>
          <AvatarPicker user={user} file={file} onChange={setFile} />
          <FormTextField name="username" control={control} label="Username" />
          <FormTextField name="email" control={control} label="Email" type="email" />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <AppButton type="submit" loading={isSubmitting} disabled={!isDirty && !file}>
          Save changes
        </AppButton>
      </DialogActions>
    </form>
  );
}

export default function ProfileDialog({ open, onClose }) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      {/* Remounting the form each time the dialog opens resets it to the latest user data. */}
      {open && <ProfileForm user={user} onClose={onClose} />}
    </Dialog>
  );
}
