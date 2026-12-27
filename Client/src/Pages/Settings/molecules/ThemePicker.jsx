import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import { CheckIcon } from "@/Components/atoms/Icons";
import { aurora, bubbleRadius, fillGradient } from "@/theme/tokens";

/** Grid of theme cards: `options` comes from getThemeOptions. */
export default function ThemePicker({ label, options, value, onChange }) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: "grid",
        gap: (theme) => theme.space.edge,
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
        },
      }}
    >
      {options.map(({ key, ...theme }) => (
        <ThemeCard
          key={key}
          theme={theme}
          selected={key === value}
          onClick={() => onChange(key)}
        />
      ))}
    </Box>
  );
}

function ThemeCard({ theme, selected, onClick }) {
  return (
    <ButtonBase
      aria-pressed={selected}
      onClick={onClick}
      sx={{
        flexDirection: "column",
        alignItems: "stretch",
        textAlign: "left",
        overflow: "hidden",
        border: 2,
        borderColor: selected ? "primary.main" : "divider",
        borderRadius: 1,
        bgcolor: "chat.surface",
        "&:hover, &.Mui-focusVisible": {
          borderColor: selected ? "primary.main" : "chat.accentLine",
        },
      }}
    >
      <Box
        sx={{
          height: (t) => t.sizes.themeSwatch,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 0.75,
          p: 1.5,
          background: aurora(theme),
        }}
      >
        <Box
          sx={{
            width: "62%",
            height: 14,
            borderRadius: bubbleRadius.in,
            bgcolor: theme.inBubble,
          }}
        />
        <Box
          sx={{
            alignSelf: "flex-end",
            width: "42%",
            height: 14,
            borderRadius: bubbleRadius.out,
            background: fillGradient(theme.fill),
          }}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          minHeight: 44,
          px: 1.5,
        }}
      >
        <Typography noWrap sx={{ flex: 1, fontSize: 14, fontWeight: 700 }}>
          {theme.label}
        </Typography>
        {selected && (
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              width: 22,
              height: 22,
              borderRadius: "50%",
              bgcolor: "primary.main",
              color: "primary.contrastText",
            }}
          >
            <CheckIcon sx={{ fontSize: 14, strokeWidth: 2.6 }} />
          </Box>
        )}
      </Box>
    </ButtonBase>
  );
}
