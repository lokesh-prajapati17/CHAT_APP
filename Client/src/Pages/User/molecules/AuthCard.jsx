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
        p: (theme) => theme.space.edge,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: 3,
          borderRadius: 1,
          bgcolor: "chat.panel",
          backdropFilter: "blur(16px)",
          border: 1,
          borderColor: "divider",
          boxShadow: (theme) =>
            `0 30px 80px ${theme.palette.chat.shadow(0.16)}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mb: (theme) => theme.space.edge,
          }}
        >
          <Logo />
        </Box>
        <Typography variant="h5" sx={{ textAlign: "center" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", mt: 0.5, textAlign: "center" }}
          >
            {subtitle}
          </Typography>
        )}
        <Box sx={{ mt: 2 }}>{children}</Box>
      </Paper>
    </Box>
  );
}
