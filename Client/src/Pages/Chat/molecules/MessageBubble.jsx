import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { formatTime } from "@/utils/helpers";

export default function MessageBubble({ message, fromSelf }) {
  return (
    <Box sx={{ display: "flex", justifyContent: fromSelf ? "flex-end" : "flex-start", mb: 1 }}>
      <Box
        sx={{
          maxWidth: { xs: "85%", md: "65%" },
          px: 1.75,
          py: 1,
          borderRadius: 2.5,
          borderBottomRightRadius: fromSelf ? 4 : undefined,
          borderBottomLeftRadius: fromSelf ? undefined : 4,
          bgcolor: fromSelf ? "primary.main" : "background.paper",
          color: fromSelf ? "primary.contrastText" : "text.primary",
          boxShadow: 1,
        }}
      >
        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          {message.text}
        </Typography>
        <Typography variant="caption" component="p" sx={{ textAlign: "right", opacity: 0.75, mt: 0.25 }}>
          {formatTime(message.createdAt)}
        </Typography>
      </Box>
    </Box>
  );
}
