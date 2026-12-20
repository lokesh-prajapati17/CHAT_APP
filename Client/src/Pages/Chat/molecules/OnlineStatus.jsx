import Typography from "@mui/material/Typography";

export default function OnlineStatus({ online }) {
  return (
    <Typography
      noWrap
      sx={{
        fontSize: 12.5,
        fontWeight: 600,
        color: online ? "primary.main" : "text.secondary",
      }}
    >
      {online ? "online" : "offline"}
    </Typography>
  );
}
