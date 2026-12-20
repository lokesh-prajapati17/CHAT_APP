import { useState } from "react";
import { Controller } from "react-hook-form";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

/**
 * MUI TextField bound to react-hook-form. Password fields get a show/hide toggle.
 * `helperText` shows until there is an error; `errorText` adds an error of your own.
 * `endAdornment` is an icon at the end of the field.
 */
export default function FormTextField({
  name,
  control,
  type = "text",
  helperText,
  errorText,
  endAdornment,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const end = isPassword ? (
    <IconButton
      aria-label={showPassword ? "Hide password" : "Show password"}
      onClick={() => setShowPassword((prev) => !prev)}
      edge="end"
    >
      {showPassword ? (
        <VisibilityOff fontSize="small" />
      ) : (
        <Visibility fontSize="small" />
      )}
    </IconButton>
  ) : (
    endAdornment
  );

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { ref, ...field }, fieldState: { error } }) => {
        const message = error?.message ?? errorText;
        return (
          <TextField
            {...field}
            inputRef={ref} // lets the form focus the first field with an error
            value={field.value ?? ""}
            type={isPassword && showPassword ? "text" : type}
            error={Boolean(message)}
            helperText={message ?? helperText}
            slotProps={{
              input: {
                endAdornment: end && (
                  <InputAdornment position="end">{end}</InputAdornment>
                ),
              },
            }}
            {...props}
          />
        );
      }}
    />
  );
}
