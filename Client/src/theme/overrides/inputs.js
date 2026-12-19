import { radius, sizes } from "../tokens";

/** Text fields with their labels and helper text, and toggle buttons. */
const inputs = (t) => {
  const focusRing = `0 0 0 4px ${t.accentSoft}`;
  const errorRing = `0 0 0 4px ${t.errorSoft}`;
  const outline = "& .MuiOutlinedInput-notchedOutline";

  return {
    MuiTextField: { defaultProps: { fullWidth: true, variant: "outlined" } },

    MuiInputBase: {
      styleOverrides: {
        root: {
          color: t.text,
          fontWeight: 500,
          "&.Mui-disabled": { color: t.muted },
        },
        input: {
          caretColor: t.accent,
          "&::placeholder": { color: t.muted, opacity: 0.8 },
          "&.Mui-disabled": { WebkitTextFillColor: t.muted, opacity: 0.7 },
          // Replace the browser's blue/yellow autofill colour
          "&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus":
            {
              WebkitTextFillColor: t.text,
              WebkitBoxShadow: `0 0 0 100px ${t.paper} inset`,
              caretColor: t.accent,
              borderRadius: "inherit",
            },
          "&::-webkit-search-cancel-button": { WebkitAppearance: "none" },
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius,
          backgroundColor: t.surface,
          transition: "background-color .2s, box-shadow .2s",
          [outline]: { borderColor: t.line },

          "&.MuiInputBase-sizeSmall": { minHeight: sizes.control },
          "&.MuiInputBase-multiline": {
            borderRadius: radius,
            minHeight: sizes.control,
            padding: "9px 14px",
          },

          // Order matters: focus, error and disabled must win over hover
          "&:hover": { backgroundColor: t.inputHover },
          [`&:hover ${outline.slice(2)}`]: { borderColor: t.accentLine },
          "&.Mui-focused": {
            backgroundColor: t.inputFocus,
            boxShadow: focusRing,
          },
          [`&.Mui-focused ${outline.slice(2)}`]: {
            borderColor: t.accent,
            borderWidth: 1.5,
          },
          [`&.Mui-error ${outline.slice(2)}`]: { borderColor: t.error },
          "&.Mui-error.Mui-focused": { boxShadow: errorRing },
          "&.Mui-disabled": { backgroundColor: t.inputDisabled },
          [`&.Mui-disabled ${outline.slice(2)}`]: { borderColor: t.line },
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: t.muted,
          fontWeight: 500,
          "&.Mui-focused": { color: t.accent, fontWeight: 600 },
          "&.Mui-error": { color: t.error },
          "&.Mui-disabled": { color: t.muted, opacity: 0.6 },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 6,
          fontSize: 12.5,
          transition: "color .2s",
          animation: "appear .25s ease-out",
          fontWeight: 500,
          color: t.muted,
          "&.Mui-error": { color: t.error },
        },
      },
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: { color: t.muted, "& .MuiSvgIcon-root": { color: "inherit" } },
      },
    },

    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: radius,
          borderColor: t.line,
          color: t.muted,
          backgroundColor: t.surface,
          "&.Mui-selected, &.Mui-selected:hover": {
            backgroundColor: t.accentSoft,
            borderColor: t.accentLine,
            color: t.accent,
          },
        },
      },
    },
  };
};

export default inputs;
