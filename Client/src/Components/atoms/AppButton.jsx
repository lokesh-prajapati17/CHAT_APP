import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

export default function AppButton({
  loading = false,
  disabled,
  startIcon,
  children,
  ...props
}) {
  return (
    <Button
      variant="contained"
      disabled={disabled || loading}
      startIcon={
        loading ? <CircularProgress size={18} color="inherit" /> : startIcon
      }
      {...props}
    >
      {children}
    </Button>
  );
}
