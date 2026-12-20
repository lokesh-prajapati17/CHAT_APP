import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Reveal } from "@/Components/atoms";
import { transitions } from "@/theme/motion";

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
        p: (theme) => theme.space.edge,
        gap: (theme) => theme.space.row,
      }}
    >
      {Icon && (
        <Reveal
          from="small"
          transition={transitions.spring}
          sx={{
            width: 80,
            height: 80,
            mb: (theme) => theme.space.item,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 1,
            bgcolor: "chat.accentSoft",
            color: "primary.main",
          }}
        >
          <Icon sx={{ fontSize: 38 }} />
        </Reveal>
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
