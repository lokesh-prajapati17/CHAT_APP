import PhotoCamera from "@mui/icons-material/PhotoCamera";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import { useTheme } from "@mui/material/styles";
import { UserAvatar } from "@/Components/atoms";
import { ImagePicker } from "@/Components/common";
import useObjectUrl from "@/hooks/useObjectUrl";
import { PHOTO_REMOVED } from "../Services/constants";

/**
 * Large photo with its buttons; previews the choice before it is saved.
 * `value` is the new File, PHOTO_REMOVED, or null for no change.
 * `children` go next to the photo, above the buttons.
 */
export default function AvatarPicker({ user, value, onChange, children }) {
  const { sizes } = useTheme();
  const removed = value === PHOTO_REMOVED;
  const previewUrl = useObjectUrl(removed ? null : value);
  const changed = value !== null;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: "center",
        gap: { xs: 1.5, sm: 3 },
        textAlign: { xs: "center", sm: "left" },
      }}
    >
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
        <UserAvatar
          user={removed ? { ...user, avatarImage: "" } : user}
          src={previewUrl}
          size={sizes.avatar.lg}
          sx={{ bgcolor: "chat.accentSoft", borderColor: "chat.accentLine" }}
        />
      </Badge>
      <Box sx={{ minWidth: 0, maxWidth: "100%" }}>
        {children}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: { xs: "center", sm: "flex-start" },
            gap: 1,
            mt: 1.5,
          }}
        >
          <ImagePicker Trigger={Button} variant="outlined" onPick={onChange}>
            {user.avatarImage || previewUrl ? "Change photo" : "Add photo"}
          </ImagePicker>
          {changed ? (
            <Button onClick={() => onChange(null)}>Undo</Button>
          ) : (
            user.avatarImage && (
              <Button color="error" onClick={() => onChange(PHOTO_REMOVED)}>
                Remove
              </Button>
            )
          )}
        </Box>
      </Box>
    </Box>
  );
}
