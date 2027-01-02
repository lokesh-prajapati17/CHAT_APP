import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { Reveal } from "@/Components/atoms";
import { transitions } from "@/theme/motion";

/** `action` is a button for what to do next. */
export default function EmptyState({ icon: Icon, title, description, action }) {
  const { icon } = useTheme().glass;

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        p: (theme) => theme.space.edge,
        gap: (theme) => theme.space.row,
      }}
    >
      {Icon && (
        <Reveal
          from="small"
          transition={transitions.spring}
          sx={{
            width: 88,
            height: 88,
            mb: (theme) => theme.space.edge,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            ...icon,
          }}
        >
          <Icon sx={{ fontSize: 38 }} />
        </Reveal>
      )}
      {title && <Typography variant="h5">{title}</Typography>}
      {description && (
        <Typography variant="body1" sx={{ color: "text.secondary" }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
