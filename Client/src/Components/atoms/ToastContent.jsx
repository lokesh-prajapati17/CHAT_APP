import Box from "@mui/material/Box";

/** Text of a toast. toastService passes `data`; the look comes from ToastHost. */
export default function ToastContent({ data: { title, message } }) {
  return (
    <Box sx={{ fontSize: 14.5, lineHeight: 1.45, overflowWrap: "anywhere" }}>
      {title && <Box sx={{ fontWeight: 800 }}>{title}</Box>}
      <Box sx={{ fontWeight: title ? 500 : 600 }}>{message}</Box>
    </Box>
  );
}
