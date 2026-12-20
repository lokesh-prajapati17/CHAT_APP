import Alert from "@mui/material/Alert";
import { Expand } from "@/Components/atoms";

/** An error about the whole form, such as a wrong password. Place it right above the button. */
export default function FormAlert({ message }) {
  return (
    <Expand open={Boolean(message)}>
      <Alert
        severity="error"
        sx={{
          mb: 2,
          borderRadius: 1,
          bgcolor: "chat.errorSoft",
          color: "text.primary",
          "& .MuiAlert-icon": { color: "error.main" },
        }}
      >
        {message}
      </Alert>
    </Expand>
  );
}
