import Avatar from "@mui/material/Avatar";
import { getAssetUrl } from "@/utils/helpers";

/** Shows the user's uploaded avatar, falling back to their initial. */
export default function UserAvatar({ user, src, size = 40, sx, ...props }) {
  const name = user?.username || "";
  return (
    <Avatar
      src={src || getAssetUrl(user?.avatarImage)}
      alt={name}
      sx={{ width: size, height: size, bgcolor: "primary.main", fontSize: size * 0.42, ...sx }}
      {...props}
    >
      {name.charAt(0).toUpperCase()}
    </Avatar>
  );
}
