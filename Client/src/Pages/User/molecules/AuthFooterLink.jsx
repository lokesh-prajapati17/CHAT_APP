import Typography from "@mui/material/Typography";
import MuiLink from "@mui/material/Link";
import { Link } from "react-router";

export default function AuthFooterLink({ text, linkText, to }) {
  return (
    <Typography variant="body2" sx={{ mt: 2, textAlign: "center" }}>
      {text}{" "}
      <MuiLink
        component={Link}
        to={to}
        underline="hover"
        sx={{ fontWeight: 600 }}
      >
        {linkText}
      </MuiLink>
    </Typography>
  );
}
