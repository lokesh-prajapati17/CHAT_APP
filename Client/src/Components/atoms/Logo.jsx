import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import logo from "@/assets/logo.png";
import { APP_NAME } from "@/config";

export default function Logo({ size = 32, showText = true, color = "inherit", onDark = false }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Box
        component="img"
        src={logo}
        alt={APP_NAME}
        sx={{
          width: size,
          height: size,
          ...(onDark && { bgcolor: "chat.strong", border: 1, borderColor: "divider", borderRadius: "50%", p: 0.25 }),
        }}
      />
      {showText && (
        <Typography variant="h6" sx={{ color: color, letterSpacing: "-0.01em" }}>
          {APP_NAME}
        </Typography>
      )}
    </Box>
  );
}
