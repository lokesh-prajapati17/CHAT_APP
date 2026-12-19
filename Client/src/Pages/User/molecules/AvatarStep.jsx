import { useState } from "react";
import { toast } from "react-toastify";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import { AppButton } from "@/Components/atoms";
import AvatarPicker from "./AvatarPicker";
import userApiServices from "../Services/userApiServices";

/** Second step of registration: optionally upload a profile picture. */
export default function AvatarStep({ user, onComplete }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    setUploading(true);
    try {
      const updatedUser = await userApiServices.updateAvatar(user._id, file);
      toast.success("Profile picture saved");
      onComplete(updatedUser);
    } catch (error) {
      toast.error(error.message);
      setUploading(false);
    }
  };

  return (
    <Stack spacing={1.5} sx={{ alignItems: "center" }}>
      <AvatarPicker user={user} file={file} onChange={setFile} />
      <AppButton fullWidth size="large" disabled={!file} loading={uploading} onClick={handleUpload}>
        Upload & continue
      </AppButton>
      <Button fullWidth disabled={uploading} onClick={() => onComplete(user)}>
        Skip for now
      </Button>
    </Stack>
  );
}
