import Box from "@mui/material/Box";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { labelSx, listCardSx, rowSx } from "./infoStyles";

const SETTINGS = [
  { key: "editInfo", label: "Only admins can edit group info" },
  { key: "sendMessages", label: "Only admins can send messages" },
  { key: "addMembers", label: "Only admins can add members" },
];

/** What only admins may do, for admins to change. `onChange(settings)` takes the changed one. */
export default function GroupSettings({ settings, onChange }) {
  return (
    <Box sx={listCardSx}>
      <Typography
        sx={{
          px: 2,
          py: 1.5,
          fontSize: 13,
          fontWeight: 600,
          color: "text.secondary",
        }}
      >
        Group settings
      </Typography>
      {SETTINGS.map(({ key, label }) => (
        <Box
          key={key}
          component="label"
          sx={{ ...rowSx, boxSizing: "border-box", pr: 1, cursor: "pointer" }}
        >
          <Typography component="span" sx={labelSx}>
            {label}
          </Typography>
          <Switch
            checked={settings[key] === "admins"}
            onChange={(event) =>
              onChange({ [key]: event.target.checked ? "admins" : "all" })
            }
          />
        </Box>
      ))}
    </Box>
  );
}
