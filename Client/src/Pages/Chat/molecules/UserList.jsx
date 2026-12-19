import Box from "@mui/material/Box";
import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import { Loader } from "@/Components/atoms";
import ContactItem from "./ContactItem";

/** Scrolling list of people, with loading and empty states. */
export default function UserList({
  users,
  loading,
  emptyText,
  activeId,
  onSelect,
}) {
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        px: (theme) => theme.space.edge,
        pb: (theme) => theme.space.edge,
      }}
    >
      {loading ? (
        <Loader />
      ) : users.length === 0 ? (
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mt: (theme) => theme.space.edge,
            textAlign: "center",
          }}
        >
          {emptyText}
        </Typography>
      ) : (
        <List
          disablePadding
          sx={{ display: "grid", gap: (theme) => theme.space.row }}
        >
          {users.map((user) => (
            <ContactItem
              key={user._id}
              contact={user}
              selected={user._id === activeId}
              onSelect={onSelect}
            />
          ))}
        </List>
      )}
    </Box>
  );
}
