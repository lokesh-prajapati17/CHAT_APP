import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { SearchField } from "@/Components/atoms";
import { BackIcon } from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import UserList from "./UserList";
import useUserSearch from "../hooks/useUserSearch";

/** Finds any user by name or username to start a chat with. */
export default function NewChat({ onSelect, onClose }) {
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
      <UserList {...results} onSelect={onSelect} />
    </>
  );
}
