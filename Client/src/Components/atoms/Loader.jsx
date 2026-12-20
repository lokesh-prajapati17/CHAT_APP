import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { appearLate } from "@/theme/motion";

export default function Loader() {
  return (
    <Box
      role="status"
      aria-label="Loading"
      sx={{
        ...appearLate,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        minHeight: 120,
      }}
    >
      <CircularProgress size={36} />
    </Box>
  );
}
