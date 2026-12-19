import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import { Link } from "react-router";
import { Logo } from "@/Components/atoms";

export const HEADER_HEIGHT = 56;

export default function AppHeader() {
  return (
    <AppBar position="static" elevation={0} color="primary">
      <Toolbar variant="dense" sx={{ minHeight: HEADER_HEIGHT }}>
        <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
          <Logo size={30} onDark />
        </Link>
      </Toolbar>
    </AppBar>
  );
}
