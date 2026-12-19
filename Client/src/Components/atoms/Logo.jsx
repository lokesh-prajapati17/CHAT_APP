import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { APP_NAME, LOGO_URL } from "@/config";

export default function Logo() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
      <Box
        component="img"
        src={LOGO_URL}
        alt=""
        sx={{
          width: (theme) => theme.sizes.control,
          height: (theme) => theme.sizes.control,
        }}
      />
      <Typography variant="h6">{APP_NAME}</Typography>
    </Box>
  );
}
