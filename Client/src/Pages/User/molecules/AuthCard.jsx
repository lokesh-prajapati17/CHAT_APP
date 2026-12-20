import { useNavigationType } from "react-router";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Logo, Reveal } from "@/Components/atoms";
import AuthShowcase from "./AuthShowcase";

/** Frame of the login and register screens. Below "md" only the form shows. */
export default function AuthCard({ title, subtitle, children }) {
  // Between login and register the card stays put; only the form moves.
  const isSwitching = useNavigationType() === "PUSH";

  return (
    <Box
      sx={{
        minHeight: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: { xs: 1.5, sm: 3 },
      }}
    >
      <Reveal
        component={Paper}
        elevation={0}
        from="below"
        disabled={isSwitching}
        sx={{
          width: "100%",
          maxWidth: { xs: 560, md: 1000 },
          minHeight: { md: 620 },
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 5fr) minmax(0, 7fr)",
          },
          overflow: "hidden",
          borderRadius: 1,
          bgcolor: "chat.panel",
          border: 1,
          borderColor: "divider",
          boxShadow: (theme) =>
            `0 30px 80px ${theme.palette.chat.shadow(0.16)}`,
        }}
      >
        <AuthShowcase animated={!isSwitching} />
        <Reveal
          from="right"
          sx={{ alignSelf: "center", p: { xs: 2.5, sm: 4, md: 5 } }}
        >
          <Box sx={{ display: { md: "none" }, mb: 3 }}>
            <Logo />
          </Box>
          <Typography variant="h5" component="h1" sx={{ fontSize: 28 }}>
            {title}
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5, mb: 3 }}>
            {subtitle}
          </Typography>
          {children}
        </Reveal>
      </Reveal>
    </Box>
  );
}
