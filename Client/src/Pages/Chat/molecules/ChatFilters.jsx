import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { ActivePill } from "@/Components/atoms";
import { CHAT_FILTERS } from "../Services/constants";

/** `value` is the key of the chosen filter. */
export default function ChatFilters({ value, onChange }) {
  return (
    <Box
      role="group"
      aria-label="Filter chats"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: (theme) => theme.space.row,
        px: (theme) => theme.space.edge,
        pb: (theme) => theme.space.item,
      }}
    >
      {CHAT_FILTERS.map(({ key, label }) => {
        const selected = key === value;
        return (
          <ButtonBase
            key={key}
            aria-pressed={selected}
            onClick={() => onChange(key)}
            sx={{
              position: "relative",
              height: 32,
              px: 1.5,
              borderRadius: 1,
              border: 1,
              borderColor: selected ? "transparent" : "divider",
              color: selected ? "chat.bg" : "text.secondary",
              fontFamily: "inherit",
              fontSize: 13,
              fontWeight: selected ? 700 : 600,
            }}
          >
            {selected && (
              <ActivePill
                group="chat-filters"
                sx={{ inset: -1, bgcolor: "text.primary" }}
              />
            )}
            <Box component="span" sx={{ position: "relative" }}>
              {label}
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
