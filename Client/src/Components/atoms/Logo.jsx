import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import logo from "@/assets/logo.png";
import { APP_NAME } from "@/config";

export default function Logo() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Box
        component="img"
        src={logo}
        alt=""
        sx={{
          width: (theme) => theme.sizes.control,
          height: (theme) => theme.sizes.control,
          p: 0.25,
          border: 1,
          borderColor: "divider",
          borderRadius: "50%",
          bgcolor: "chat.strong",
        }}
      />
      <Typography variant="h6">{APP_NAME}</Typography>
    </Box>
  );
}
