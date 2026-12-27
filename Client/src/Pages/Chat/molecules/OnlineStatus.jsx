import Typography from "@mui/material/Typography";

/** "typing…" wins over "online", which wins over "offline". */
export default function OnlineStatus({ online, typing = false }) {
  return (
    <Typography
      noWrap
      aria-live="polite"
      sx={{
        fontSize: 12.5,
        fontWeight: 600,
        color: online || typing ? "primary.main" : "text.secondary",
      }}
    >
      {typing ? "typing…" : online ? "online" : "offline"}
    </Typography>
  );
}
