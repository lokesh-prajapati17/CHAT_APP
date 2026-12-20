import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import { useTheme } from "@mui/material/styles";
import { UserAvatar } from "@/Components/atoms";
import { ImagePicker } from "@/Components/common";
import useObjectUrl from "@/hooks/useObjectUrl";

/** Large avatar with a camera button; previews the picked file before upload. */
export default function AvatarPicker({ user, file, onChange }) {
  const { sizes } = useTheme();
  const previewUrl = useObjectUrl(file);

  return (
    <Badge
      overlap="circular"
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      badgeContent={
        <ImagePicker
          Trigger={IconButton}
          onPick={onChange}
          aria-label="Choose profile picture"
          sx={{
            width: 36,
            height: 36,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            "&:hover": { bgcolor: "primary.dark" },
          }}
        >
          <PhotoCamera fontSize="small" />
        </ImagePicker>
      }
    >
      <UserAvatar user={user} src={previewUrl} size={sizes.avatar.lg} />
    </Badge>
  );
}
