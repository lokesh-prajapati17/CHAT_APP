import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { SearchIcon } from "./Icons";

/** Search box; `label` is both the placeholder and the accessible name. */
export default function SearchField({ label, onChange, ...props }) {
  return (
    <TextField
      size="small"
      placeholder={label}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{
        htmlInput: { "aria-label": label },
        input: {
          sx: { fontSize: 14 },
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ fontSize: 18 }} />
            </InputAdornment>
          ),
        },
      }}
      {...props}
    />
  );
}
