import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import { SearchField } from "@/Components/atoms";
import { getDisplayName } from "@/utils/helpers";
import ChatFilters from "./ChatFilters";
import UserList from "./UserList";
import { CHAT_FILTERS } from "../Services/constants";

const EMPTY_TEXT = {
  [CHAT_FILTERS.ALL]: "No chats yet. Tap + to start one.",
  [CHAT_FILTERS.UNREAD]: "You're all caught up",
  [CHAT_FILTERS.FAVOURITES]: "Favourites are coming soon",
  [CHAT_FILTERS.GROUPS]: "Groups are coming soon",
};

const lastActivity = ({ lastMessage }) => Date.parse(lastMessage.createdAt);

const matchesFilter = (contact, filter) => {
  if (filter === CHAT_FILTERS.ALL) return true;
  if (filter === CHAT_FILTERS.UNREAD) return contact.unreadCount > 0;
  return false; // favourites and groups are not built yet
};

const matchesSearch = (contact, term) =>
  [getDisplayName(contact), contact.username].some((name) =>
    name.toLowerCase().includes(term),
  );

/** People the user has already chatted with, most recent first. */
export default function ContactList({
  contacts,
  loading,
  activeContactId,
  onSelect,
}) {
  const [{ search, filter }, setFilters] = useState({
    search: "",
    filter: CHAT_FILTERS.ALL,
  });
  const updateFilters = (patch) =>
    setFilters((prev) => ({ ...prev, ...patch }));
  const term = search.trim().toLowerCase();

  const visible = useMemo(
    () =>
      contacts
        .filter((c) => matchesFilter(c, filter) && matchesSearch(c, term))
        .sort((a, b) => lastActivity(b) - lastActivity(a)),
    [contacts, filter, term],
  );

  return (
    <>
      <Box
        sx={{
          px: (theme) => theme.space.edge,
          pb: (theme) => theme.space.item,
        }}
      >
        <SearchField
          label="Search chats"
          value={search}
          onChange={(value) => updateFilters({ search: value })}
        />
      </Box>
      <ChatFilters
        value={filter}
        onChange={(value) => updateFilters({ filter: value })}
      />
      <UserList
        users={visible}
        loading={loading}
        emptyText={term ? "No chats match your search" : EMPTY_TEXT[filter]}
        selectedIds={[activeContactId]}
        onSelect={onSelect}
      />
    </>
  );
}
