import ListItemButton from "@mui/material/ListItemButton";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Badge from "@mui/material/Badge";
import { UserAvatar } from "@/Components/atoms";

export default function ContactItem({ contact, selected, unreadCount = 0, onSelect }) {
  return (
    <ListItemButton selected={selected} onClick={() => onSelect(contact)} sx={{ borderRadius: 2, mb: 0.5 }}>
      <ListItemAvatar>
        <UserAvatar user={contact} />
      </ListItemAvatar>
      <ListItemText
        primary={contact.username}
        secondary={contact.email}
        slotProps={{
          primary: { noWrap: true, fontWeight: unreadCount ? 700 : 500 },
          secondary: { noWrap: true },
        }}
      />
      <Badge badgeContent={unreadCount} color="primary" sx={{ mr: 1 }} />
    </ListItemButton>
  );
}
