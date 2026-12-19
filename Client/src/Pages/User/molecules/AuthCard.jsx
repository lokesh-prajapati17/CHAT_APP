import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Logo } from "@/Components/atoms";

/** Centered card shared by the login and register screens. */
export default function AuthCard({ title, subtitle, children }) {
  return (
    <Box
      sx={{
        minHeight: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
        background: "linear-gradient(135deg, #e3f2fd 0%, #f4f6f8 100%)",
      }}
    >
      <Paper elevation={3} sx={{ width: "100%", maxWidth: 420, p: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <Logo size={44} color="primary" />
        </Box>
        <Typography variant="h5" fontWeight={600} sx={{ textAlign: "center" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, textAlign: "center" }}>
            {subtitle}
          </Typography>
        )}
        <Box sx={{ mt: 3 }}>{children}</Box>
      </Paper>
    </Box>
  );
}
