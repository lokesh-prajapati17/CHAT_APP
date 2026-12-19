import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";
import { Loader } from "@/Components/atoms";
import ContactItem from "./ContactItem";

export default function ContactList({ contacts, loading, activeContactId, unread, onSelect }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? contacts.filter((c) => c.username.toLowerCase().includes(term)) : contacts;
  }, [contacts, search]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <Box sx={{ px: 2, py: 1.5 }}>
        <TextField
          size="small"
          placeholder="Search contacts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
      <Box sx={{ flex: 1, overflowY: "auto", px: 1 }}>
        {loading ? (
          <Loader />
        ) : filtered.length === 0 ? (
          <Typography color="text.secondary" sx={{ mt: 4, textAlign: "center" }}>
            {contacts.length ? "No contacts match your search" : "No other users yet"}
          </Typography>
        ) : (
          <List disablePadding>
            {filtered.map((contact) => (
              <ContactItem
                key={contact._id}
                contact={contact}
                selected={contact._id === activeContactId}
                unreadCount={unread[contact._id]}
                onSelect={onSelect}
              />
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}
