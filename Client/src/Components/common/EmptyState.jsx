import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function EmptyState({ image, title, description }) {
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
      {image && (
        <Box component="img" src={image} alt="" sx={{ maxHeight: "45vh", maxWidth: "100%", mb: 2 }} />
      )}
      {title && <Typography variant="h5">{title}</Typography>}
      {description && (
        <Typography variant="body1" color="text.secondary">
          {description}
        </Typography>
      )}
    </Box>
  );
}
