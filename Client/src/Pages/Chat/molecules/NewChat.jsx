import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { SearchField } from "@/Components/atoms";
import { BackIcon } from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import useDebounce from "@/hooks/useDebounce";
import UserList from "./UserList";
import chatApiServices from "../Services/chatApiServices";
import { SEARCH_DELAY_MS } from "../Services/constants";

/** Finds any user by name to start a chat with. */
export default function NewChat({ userId, onSelect, onClose }) {
  const [{ search, users, loading }, setState] = useState({
    search: "",
    users: [],
    loading: true,
  });
  const updateState = (patch) => setState((prev) => ({ ...prev, ...patch }));
  const term = useDebounce(search.trim(), SEARCH_DELAY_MS);

  // A newer search cancels the one before it.
  useEffect(() => {
    const controller = new AbortController();
    chatApiServices
      .getUsers({ userId, search: term }, { signal: controller.signal })
      .then((found) => updateState({ users: found, loading: false }))
      .catch((error) => {
        if (error.isCanceled) return;
        toast.error(error.message);
        updateState({ users: [], loading: false });
      });
    return () => controller.abort();
  }, [userId, term]);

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
          label="Search people by username"
          value={search}
          onChange={(value) => updateState({ search: value })}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
        />
      </Box>
      <UserList
        users={users}
        loading={loading}
        emptyText={term ? `No one found for "${term}"` : "No other users yet"}
        onSelect={onSelect}
      />
    </>
  );
}
