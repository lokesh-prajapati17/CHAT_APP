import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { getMessageText } from "@/utils/helpers";
import { getSenderName } from "../utils/groups";

/** Short version of the message being replied to. Its colours follow the text around it. */
export default function QuotedMessage({
  message,
  currentUserId,
  contact,
  sx,
  ...props
}) {
  return (
    <Box
      {...props}
      sx={{
        display: "block",
        minWidth: 0,
        px: 1.25,
        py: 0.75,
        borderRadius: 1,
        borderLeft: "3px solid currentColor",
        bgcolor: "color-mix(in srgb, currentColor 10%, transparent)",
        textAlign: "left",
        ...sx,
      }}
    >
      <Typography
        component="span"
        noWrap
        sx={{ display: "block", fontSize: 12.5, fontWeight: 800 }}
      >
        {getSenderName(message.sender, contact, currentUserId)}
      </Typography>
      <Typography
        component="span"
        noWrap
        sx={{ display: "block", fontSize: 13 }}
      >
        {getMessageText(message)}
      </Typography>
    </Box>
  );
}
