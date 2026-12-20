import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";

/** Grid of choices: `options` is [{ key, label, Icon?, background? }]. */
export default function OptionPicker({ label, options, value, onChange }) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: "grid",
        gap: (theme) => theme.space.item,
        gridTemplateColumns: (theme) =>
          `repeat(auto-fill, minmax(${theme.sizes.tile.minWidth}px, 1fr))`,
      }}
    >
      {options.map(({ key, ...option }) => (
        <OptionTile
          key={key}
          {...option}
          value={key}
          selected={key === value}
          onClick={() => key !== value && onChange(key)}
        />
      ))}
    </Box>
  );
}

function OptionTile({ label, Icon, background, ...props }) {
  return (
    <ToggleButton
      {...props}
      sx={{
        flexDirection: "column",
        gap: (theme) => theme.space.row,
        p: 0.75,
        textTransform: "none",
        typography: "body2",
        fontWeight: 600,
      }}
    >
      <Box
        sx={{
          width: "100%",
          height: (theme) => theme.sizes.tile.height,
          borderRadius: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: background || ((theme) => theme.palette.chat.accentSoft),
        }}
      >
        {Icon && <Icon />}
      </Box>
      {label}
    </ToggleButton>
  );
}
