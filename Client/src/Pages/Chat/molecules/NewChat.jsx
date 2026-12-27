import GroupAdd from "@mui/icons-material/GroupAddOutlined";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { SearchField } from "@/Components/atoms";
import { BackIcon } from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import UserList from "./UserList";
import useUserSearch from "../hooks/useUserSearch";

/** Finds any user by name or username to start a chat with, or starts a new group. */
export default function NewChat({ onSelect, onNewGroup, onClose }) {
  const { search, setSearch, results } = useUserSearch();

  return (
    <>
      <PaneHeader>
        <IconButton edge="start" aria-label="Back to chats" onClick={onClose}>
          <BackIcon />
        </IconButton>
        <Typography variant="h5" component="h1">
          New chat
        </Typography>
      </PaneHeader>
      <Box
        sx={{
          px: (theme) => theme.space.edge,
          pb: (theme) => theme.space.item,
        }}
      >
        <SearchField
          autoFocus
          label="Search by name or username"
          value={search}
          onChange={setSearch}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
        />
      </Box>
      <Box
        sx={{ px: (theme) => theme.space.edge, pb: (theme) => theme.space.row }}
      >
        <ListItemButton
          onClick={onNewGroup}
          sx={{ gap: (theme) => theme.space.edge }}
        >
          <Avatar
            sx={{
              width: 44,
              height: 44,
              bgcolor: "primary.main",
              color: "primary.contrastText",
            }}
          >
            <GroupAdd />
          </Avatar>
          <Typography sx={{ fontSize: 15, fontWeight: 700 }}>
            New group
          </Typography>
        </ListItemButton>
      </Box>
      <UserList {...results} onSelect={onSelect} />
    </>
  );
}
