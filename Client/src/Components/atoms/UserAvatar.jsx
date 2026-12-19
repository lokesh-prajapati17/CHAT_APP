import Avatar from "@mui/material/Avatar";
import { getAssetUrl, getInitials } from "@/utils/helpers";

/** Shows the user's uploaded avatar, falling back to `label` or their initials. */
export default function UserAvatar({ user, src, label, size = 40, sx, ...props }) {
  const name = user?.username || "";
  return (
    <Avatar
      src={src || getAssetUrl(user?.avatarImage)}
      alt={name}
      sx={{ width: size, height: size, fontSize: Math.max(13, size * 0.32), ...sx }}
      {...props}
    >
      {label || getInitials(name)}
    </Avatar>
  );
}
