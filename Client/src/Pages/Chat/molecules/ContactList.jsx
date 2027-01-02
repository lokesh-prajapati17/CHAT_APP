import Box from "@mui/material/Box";
import { SearchField } from "@/Components/atoms";
import ChatFilters from "./ChatFilters";
import UserList from "./UserList";
import { CHAT_FILTERS } from "../Services/constants";

/**
 * People the user has already chatted with. The server searches, filters and sorts
 * them: `query` is { search, filter }, and `onQueryChange` takes what changed in it.
 */
export default function ContactList({
  contacts,
  loading,
  query,
  onQueryChange,
  activeContactId,
  typing,
  onlineIds,
  onSelect,
}) {
  const { search, filter } = query;
  const { emptyText } = CHAT_FILTERS.find(({ key }) => key === filter);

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
          onChange={(value) => onQueryChange({ search: value })}
        />
      </Box>
      <ChatFilters
        value={filter}
        onChange={(value) => onQueryChange({ filter: value })}
      />
      <UserList
        users={contacts}
        loading={loading}
        emptyText={search.trim() ? "No chats match your search" : emptyText}
        selectedIds={[activeContactId]}
        typing={typing}
        onlineIds={onlineIds}
        onSelect={onSelect}
      />
    </>
  );
}
