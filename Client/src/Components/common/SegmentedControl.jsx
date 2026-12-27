import { useId } from "react";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { ActivePill } from "@/Components/atoms";
import { fillGradient } from "@/theme/tokens";

/** A row of short choices: `options` is [{ key, label }]. */
export default function SegmentedControl({ label, options, value, onChange }) {
  const group = useId();

  return (
    <ToggleButtonGroup
      exclusive
      aria-label={label}
      value={value}
      onChange={(_event, key) => key !== null && onChange(key)}
      sx={{
        display: "flex",
        gap: (theme) => theme.space.row,
        p: (theme) => theme.space.row,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: "chat.surface",
      }}
    >
      {options.map(({ key, label: text }) => (
        <ToggleButton
          key={key}
          value={key}
          sx={{
            "&&": { border: 0, borderRadius: 1, m: 0 },
            "&&.Mui-selected": { bgcolor: "transparent", color: "chat.onFill" }, // the pill shows it
            px: 2,
            py: 1,
            bgcolor: "transparent",
            textTransform: "none",
            typography: "body2",
            fontWeight: 700,
          }}
        >
          {key === value && (
            <ActivePill
              group={group}
              sx={{
                background: (theme) => fillGradient(theme.palette.chat.fill),
              }}
            />
          )}
          <Box component="span" sx={{ position: "relative" }}>
            {text}
          </Box>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
