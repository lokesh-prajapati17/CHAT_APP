import { radius, sizes } from "../tokens";

/**
 * Theme for every form input: text fields (outlined, filled, standard),
 * labels, helper text, select, autocomplete, checkbox, radio, switch,
 * slider, rating and toggle buttons.
 */
const inputs = (t) => {
  const focusRing = `0 0 0 4px ${t.accentSoft}`;
  const errorRing = `0 0 0 4px ${t.errorSoft}`;
  const outline = "& .MuiOutlinedInput-notchedOutline";

  // Keyboard focus ring for controls without a text box
  const keyboardFocus = { "&.Mui-focusVisible": { boxShadow: focusRing } };

  const checkable = {
    color: t.controlLine,
    "&:hover": { backgroundColor: t.accentSoft },
    "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: t.accent },
    "&.Mui-disabled": { color: t.muted, opacity: 0.45 },
    ...keyboardFocus,
  };

  return {
    // ── Shared by all text inputs ──────────────────────────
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

    // ── Variants ───────────────────────────────────────────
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

    MuiFilledInput: {
      defaultProps: { disableUnderline: true },
      styleOverrides: {
        root: {
          borderRadius: radius,
          border: `1px solid ${t.line}`,
          backgroundColor: t.surface,
          "&:hover": {
            backgroundColor: t.inputHover,
            borderColor: t.accentLine,
          },
          "&.Mui-focused": {
            backgroundColor: t.inputFocus,
            borderColor: t.accent,
            boxShadow: focusRing,
          },
          "&.Mui-error": { borderColor: t.error },
          "&.Mui-error.Mui-focused": { boxShadow: errorRing },
          "&.Mui-disabled": {
            backgroundColor: t.inputDisabled,
            borderColor: t.line,
          },
        },
      },
    },

    MuiInput: {
      styleOverrides: {
        root: {
          "&::before": { borderBottomColor: t.accentLine },
          "&:hover:not(.Mui-disabled, .Mui-error)::before": {
            borderBottomColor: t.accent,
          },
        },
      },
    },

    // ── Labels, helper text, icons ─────────────────────────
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
    MuiFormLabel: {
      styleOverrides: {
        root: {
          color: t.muted,
          "&.Mui-focused": { color: t.accent },
          "&.Mui-error": { color: t.error },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 6,
          fontSize: 12.5,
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

    // ── Select and autocomplete ────────────────────────────
    MuiSelect: {
      styleOverrides: {
        icon: { color: t.muted },
        select: { "&:focus": { backgroundColor: "transparent" } },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          marginTop: 6,
          borderRadius: radius,
          border: `1px solid ${t.line}`,
          backgroundColor: t.paper,
          boxShadow: `0 18px 40px ${t.shadow(0.14)}`,
        },
        option: {
          borderRadius: radius,
          margin: "2px 6px",
          "&.Mui-focused, &:hover": { backgroundColor: t.accentSoft },
          '&[aria-selected="true"], &[aria-selected="true"].Mui-focused': {
            backgroundColor: t.accentSoft,
            color: t.accent,
            fontWeight: 700,
          },
        },
        noOptions: { color: t.muted },
        popupIndicator: { color: t.muted },
        clearIndicator: { color: t.muted },
      },
    },

    // ── Checkbox, radio, switch ────────────────────────────
    MuiCheckbox: { styleOverrides: { root: checkable } },
    MuiRadio: { styleOverrides: { root: checkable } },
    MuiFormControlLabel: {
      styleOverrides: {
        label: {
          fontSize: 14.5,
          fontWeight: 500,
          "&.Mui-disabled": { color: t.muted },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 48,
          height: 28,
          padding: 0,
          margin: 6,
          overflow: "visible",
        },
        switchBase: {
          padding: 4,
          color: t.controlLine,
          "&.Mui-checked": {
            color: t.onAccent,
            transform: "translateX(20px)",
            "& + .MuiSwitch-track": {
              backgroundColor: t.accent,
              borderColor: t.accent,
              opacity: 1,
            },
          },
          "&.Mui-disabled + .MuiSwitch-track": { opacity: 0.45 },
          ...keyboardFocus,
        },
        thumb: {
          width: 20,
          height: 20,
          boxShadow: `0 2px 6px ${t.shadow(0.2)}`,
        },
        track: {
          boxSizing: "border-box",
          borderRadius: radius,
          border: `1.5px solid ${t.controlLine}`,
          backgroundColor: t.surface,
          opacity: 1,
        },
      },
    },

    // ── Slider, rating, toggle buttons ─────────────────────
    MuiSlider: {
      styleOverrides: {
        root: { color: t.accent },
        rail: { backgroundColor: t.controlLine, opacity: 0.35 },
        thumb: {
          border: `3px solid ${t.paper}`,
          boxShadow: `0 2px 8px ${t.shadow(0.25)}`,
          "&:hover, &.Mui-focusVisible, &.Mui-active": {
            boxShadow: `0 0 0 8px ${t.accentSoft}`,
          },
        },
        valueLabel: {
          borderRadius: radius,
          backgroundColor: t.accent,
          color: t.onAccent,
        },
      },
    },
    MuiRating: {
      styleOverrides: {
        iconFilled: { color: t.accent },
        iconHover: { color: t.accentDark },
        iconEmpty: { color: t.controlLine },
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
