import Box from "@mui/material/Box";
import { getPasswordStrength } from "../utils/passwordStrength";

const SEGMENTS = [1, 2, 3, 4];

/** Four-step meter. Made of spans, so it can be a field's helper text. */
export default function PasswordStrength({ password }) {
  const { label, color, level } = getPasswordStrength(password);

  return (
    <Box
      component="span"
      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
    >
      {SEGMENTS.map((segment) => (
        <Box
          key={segment}
          component="span"
          sx={{
            flex: 1,
            height: 4,
            borderRadius: 1,
            bgcolor: segment <= level ? `${color}.main` : "divider",
            transition: "background-color .2s",
          }}
        />
      ))}
      <Box component="span" sx={{ ml: 0.5, minWidth: 42, textAlign: "right" }}>
        {label}
      </Box>
    </Box>
  );
}
