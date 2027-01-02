import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import { getPersonColor } from "@/theme/personColor";
import { getAssetUrl, getDisplayName, getInitials } from "@/utils/helpers";

/**
 * Shows the user's uploaded avatar, falling back to `label` or their initials in their own colour.
 * `online` adds a green dot.
 */
export default function UserAvatar({
  user,
  src,
  label,
  size = 40,
  online = false,
  sx,
  ...props
}) {
  const name = getDisplayName(user);
  const { background, color } = user?._id ? getPersonColor(user._id) : {};
  const avatar = (
    <Avatar
      src={src || getAssetUrl(user?.avatarImage)}
      alt={name}
      sx={{
        width: size,
        height: size,
        fontSize: Math.max(13, size * 0.32),
        ...sx,
        ...(background && {
          "&.MuiAvatar-colorDefault": { background, color },
        }),
      }}
      {...props}
    >
      {label || getInitials(name)}
    </Avatar>
  );
  if (!online) return avatar;
  return (
    <Badge
      variant="dot"
      overlap="circular"
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      slotProps={{ badge: { role: "img", "aria-label": "Online" } }}
      sx={{
        flexShrink: 0,
        "& .MuiBadge-badge": {
          width: 13,
          height: 13,
          borderRadius: "50%",
          bgcolor: "#22C55E",
          border: 2,
          borderColor: "background.paper",
        },
      }}
    >
      {avatar}
    </Badge>
  );
}
