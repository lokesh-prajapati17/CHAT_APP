import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        p: 3,
        gap: 1,
      }}
    >
      {Icon && (
        <Box
          sx={{
            width: 96,
            height: 96,
            mb: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "28px",
            bgcolor: "chat.accentSoft",
            color: "primary.main",
          }}
        >
          <Icon sx={{ fontSize: 46 }} />
        </Box>
      )}
      {title && <Typography variant="h5">{title}</Typography>}
      {description && (
        <Typography variant="body1" sx={{ color: "text.secondary" }}>
          {description}
        </Typography>
      )}
    </Box>
  );
}
