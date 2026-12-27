import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import { CheckIcon } from "@/Components/atoms/Icons";
import { aurora, fillGradient } from "@/theme/tokens";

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

const frameSx = {
  height: "100%",
  boxSizing: "border-box",
  display: "flex",
  overflow: "hidden",
  border: "2px solid transparent",
  borderRadius: "12px",
};

/** One bar or square of the small app. */
const Shape = ({ sx, ...props }) => (
  <Box
    {...props}
    sx={{ boxSizing: "border-box", height: 14, borderRadius: "5px", ...sx }}
  />
);

/** The app drawn small in the colours of `look`: navigation, name, two messages, send button. */
function MiniApp({ look }) {
  const { page, rim, rail, sheen, fill, bubble, bubbleLine, inBubble, muted } =
    look;

  return (
    <Box
      aria-hidden
      sx={{
        height: (t) => t.sizes.themeSwatch,
        boxSizing: "border-box",
        p: 1.5,
        background: `linear-gradient(160deg, ${page}, ${rail[0]})`,
      }}
    >
      <Box
        sx={{
          ...frameSx,
          background: `${aurora(look, { box: "padding-box" })}, linear-gradient(100deg, ${rim.join(", ")}) border-box`,
        }}
      >
        <Box sx={{ p: "4px", background: fillGradient(rail) }}>
          <Shape sx={{ width: 14, background: fillGradient(fill) }} />
        </Box>
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            p: "8px",
          }}
        >
          <Shape
            sx={{
              width: "70%",
              background: `linear-gradient(100deg, ${sheen.join(", ")})`,
            }}
          />
          <Shape
            sx={{
              width: "55%",
              border: `1px solid ${muted}`,
              bgcolor: inBubble,
            }}
          />
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
            <Shape
              sx={{
                width: "45%",
                border: `1px solid ${bubbleLine}`,
                background: fillGradient(bubble),
              }}
            />
            <Shape sx={{ width: 14, background: fillGradient(fill) }} />
          </Box>
        </Box>
      </Box>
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
        borderColor: selected ? "primary.main" : "chat.edge",
        borderRadius: 1.5,
        bgcolor: "chat.surface",
        "&:hover, &.Mui-focusVisible": {
          borderColor: selected ? "primary.main" : "chat.accentLine",
        },
      }}
    >
      <MiniApp look={theme} />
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
              position: "absolute", // over the sample, so long names have the whole row
              top: 8,
              right: 8,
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
