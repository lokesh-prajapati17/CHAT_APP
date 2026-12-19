import { useEffect, useMemo, useRef } from "react";
import { toast } from "react-toastify";
import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import { UserAvatar } from "@/Components/atoms";
import { MAX_AVATAR_SIZE_MB } from "../Services/constants";

/** Large avatar with a camera button; previews the picked file before upload. */
export default function AvatarPicker({ user, file, onChange, size = 140 }) {
  const inputRef = useRef(null);
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const handleFileChange = (event) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (picked.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${MAX_AVATAR_SIZE_MB} MB`);
      return;
    }
    onChange(picked);
  };

  return (
    <Badge
      overlap="circular"
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      badgeContent={
        <IconButton
          aria-label="Choose profile picture"
          onClick={() => inputRef.current?.click()}
          sx={{ bgcolor: "primary.main", color: "primary.contrastText", "&:hover": { bgcolor: "primary.dark" } }}
        >
          <PhotoCamera fontSize="small" />
        </IconButton>
      }
    >
      <UserAvatar user={user} src={previewUrl} size={size} />
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
    </Badge>
  );
}
