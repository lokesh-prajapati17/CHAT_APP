import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Typography from "@mui/material/Typography";
import { Loader } from "@/Components/atoms";
import { SearchIcon } from "@/Components/atoms/Icons";
import ChatFilters from "./ChatFilters";
import ContactItem from "./ContactItem";
import { CHAT_FILTERS } from "../Services/constants";

const EMPTY_TEXT = {
  [CHAT_FILTERS.ALL]: "No other users yet",
  [CHAT_FILTERS.UNREAD]: "You're all caught up",
  [CHAT_FILTERS.FAVOURITES]: "Favourites are coming soon",
  [CHAT_FILTERS.GROUPS]: "Groups are coming soon",
};

const lastActivity = (contact) =>
  contact.lastMessage ? Date.parse(contact.lastMessage.createdAt) : 0;

const matchesFilter = (contact, filter) => {
  if (filter === CHAT_FILTERS.ALL) return true;
  if (filter === CHAT_FILTERS.UNREAD) return contact.unreadCount > 0;
  return false; // favourites and groups are not built yet
};

export default function ContactList({
  contacts,
  loading,
  activeContactId,
  searchRef,
  onSelect,
}) {
  const [{ search, filter }, setFilters] = useState({
    search: "",
    filter: CHAT_FILTERS.ALL,
  });
  const updateFilters = (patch) =>
    setFilters((prev) => ({ ...prev, ...patch }));
  const term = search.trim().toLowerCase();

  // Most recent conversation first, then people with no messages by name.
  const visible = useMemo(
    () =>
      contacts
        .filter(
          (c) =>
            matchesFilter(c, filter) && c.username.toLowerCase().includes(term),
        )
        .sort(
          (a, b) =>
            lastActivity(b) - lastActivity(a) ||
            a.username.localeCompare(b.username),
        ),
    [contacts, filter, term],
  );

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}
    >
      <Box
        sx={{
          px: (theme) => theme.space.edge,
          pb: (theme) => theme.space.item,
        }}
      >
        <TextField
          size="small"
          placeholder="Search or start a new chat"
          inputRef={searchRef}
          value={search}
          onChange={(e) => updateFilters({ search: e.target.value })}
          slotProps={{
            htmlInput: { "aria-label": "Search or start a new chat" },
            input: {
              sx: { fontSize: 14 },
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18 }} />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
      <ChatFilters
        value={filter}
        onChange={(value) => updateFilters({ filter: value })}
      />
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
        ) : visible.length === 0 ? (
          <Typography
            sx={{
              color: "text.secondary",
              fontSize: 14,
              mt: (theme) => theme.space.edge,
              textAlign: "center",
            }}
          >
            {term ? "No contacts match your search" : EMPTY_TEXT[filter]}
          </Typography>
        ) : (
          <List
            disablePadding
            sx={{ display: "grid", gap: (theme) => theme.space.row }}
          >
            {visible.map((contact) => (
              <ContactItem
                key={contact._id}
                contact={contact}
                selected={contact._id === activeContactId}
                onSelect={onSelect}
              />
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}
