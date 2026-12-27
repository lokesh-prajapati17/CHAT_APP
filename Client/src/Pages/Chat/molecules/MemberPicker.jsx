import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { SearchField, UserAvatar } from "@/Components/atoms";
import toastService from "@/services/toastService";
import { getDisplayName } from "@/utils/helpers";
import useUserSearch from "../hooks/useUserSearch";
import UserList from "./UserList";

/**
 * Chooses people for a group: a search, the people found, and chips of those chosen.
 * `chosen` holds whole users, so they survive a new search. `excludeIds` are left out (members already).
 */
export default function MemberPicker({
  chosen,
  onChange,
  excludeIds = [],
  max,
}) {
  const { search, setSearch, results } = useUserSearch();
  const users = results.users.filter(({ _id }) => !excludeIds.includes(_id));

  const toggle = (user) => {
    if (chosen.some(({ _id }) => _id === user._id)) {
      onChange(chosen.filter(({ _id }) => _id !== user._id));
    } else if (chosen.length >= max) {
      toastService.error(`You can add up to ${max} people`);
    } else {
      onChange([...chosen, user]);
    }
  };

  return (
    <>
      {chosen.length > 0 && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 0.75,
            maxHeight: 120,
            overflowY: "auto",
            flexShrink: 0,
            px: (theme) => theme.space.edge,
            pb: (theme) => theme.space.item,
          }}
        >
          {chosen.map((user) => (
            <Chip
              key={user._id}
              avatar={<UserAvatar user={user} size={24} />}
              label={getDisplayName(user)}
              onDelete={() => toggle(user)}
            />
          ))}
        </Box>
      )}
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
        />
      </Box>
      <UserList
        {...results}
        users={users}
        selectedIds={chosen.map(({ _id }) => _id)}
        onSelect={toggle}
      />
    </>
  );
}
