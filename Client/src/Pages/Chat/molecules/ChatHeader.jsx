import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { UserAvatar } from "@/Components/atoms";

export default function ChatHeader({ contact, onBack }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 2,
        py: 1.5,
        borderBottom: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      {onBack && (
        <IconButton aria-label="Back to contacts" onClick={onBack} edge="start">
          <ArrowBackIcon />
        </IconButton>
      )}
      <UserAvatar user={contact} />
      <Box sx={{ minWidth: 0 }}>
        <Typography fontWeight={600} noWrap>
          {contact.username}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap component="p">
          {contact.email}
        </Typography>
      </Box>
    </Box>
  );
}
