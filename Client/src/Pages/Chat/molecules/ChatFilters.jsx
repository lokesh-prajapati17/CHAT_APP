import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { CHAT_FILTERS } from "../Services/constants";

export default function ChatFilters({ value, onChange }) {
  return (
    <Box role="group" aria-label="Filter chats" sx={{ display: "flex", flexWrap: "wrap", gap: 1, px: 2, pb: 1.5 }}>
      {Object.values(CHAT_FILTERS).map((filter) => {
        const selected = filter === value;
        return (
          <ButtonBase
            key={filter}
            aria-pressed={selected}
            onClick={() => onChange(filter)}
            sx={{
              height: 32,
              px: 1.75,
              borderRadius: 99,
              border: 1,
              borderColor: selected ? "chat.accentLine" : "divider",
              bgcolor: selected ? "chat.accentSoft" : "transparent",
              color: selected ? "primary.main" : "text.secondary",
              fontFamily: "inherit",
              fontSize: 13,
              fontWeight: selected ? 700 : 600,
            }}
          >
            {filter}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
