import { useWatch } from "react-hook-form";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { FormTextField } from "@/Components/atoms";
import useUsernameStatus from "../hooks/useUsernameStatus";

const USERNAME_HINTS = {
  checking: "Checking availability…",
  available: "Username is available",
};
const USERNAME_ICONS = {
  checking: <CircularProgress size={18} color="inherit" />,
  available: (
    <Box component="span" sx={{ display: "flex", color: "success.main" }}>
      <CheckCircle fontSize="small" />
    </Box>
  ),
};

/** The `username` of a form, checked while typing. `ownUsername` is the one the user already has. */
export default function UsernameField({ control, ownUsername }) {
  const username = useWatch({ control, name: "username" });
  const status = useUsernameStatus(username, ownUsername);

  return (
    <FormTextField
      name="username"
      control={control}
      label="Username"
      autoComplete="username"
      helperText={USERNAME_HINTS[status] ?? "3 to 20 letters, numbers, _ or ."}
      errorText={
        status === "taken" ? "This username is already in use" : undefined
      }
      endAdornment={USERNAME_ICONS[status]}
    />
  );
}
