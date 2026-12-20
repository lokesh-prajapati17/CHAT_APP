import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import { AppButton, FormTextField } from "@/Components/atoms";
import { APP_NAME } from "@/config";
import useAuth from "@/hooks/useAuth";
import toastService from "@/services/toastService";
import AuthCard from "./molecules/AuthCard";
import AuthFooterLink from "./molecules/AuthFooterLink";
import FormAlert from "./molecules/FormAlert";
import PasswordStrength from "./molecules/PasswordStrength";
import PhotoField from "./molecules/PhotoField";
import useUsernameStatus from "./hooks/useUsernameStatus";
import userApiServices from "./Services/userApiServices";
import {
  REGISTER_DEFAULTS,
  REGISTER_SCHEMA,
  USER_PATHS,
} from "./Services/constants";
import { showFieldErrors } from "./utils/formErrors";

const SERVER_FIELDS = ["fullName", "username", "email", "password"];

const USERNAME_HINTS = {
  checking: "Checking availability…",
  available: "Username is available",
};
const USERNAME_ICONS = {
  checking: <CircularProgress size={18} color="inherit" />,
  available: (
    <Box component="span" sx={{ display: "flex", color: "success.main" }}>
      <CheckCircle fontSize="small" />
    </Box>
  ),
};

/** Two fields side by side, stacked on phones. */
const pairSx = {
  display: "grid",
  gap: 2,
  alignItems: "start",
  gridTemplateColumns: { sm: "repeat(2, minmax(0, 1fr))" },
};

export default function Register() {
  const { login, updateUser } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(REGISTER_SCHEMA),
    defaultValues: REGISTER_DEFAULTS,
  });
  const [fullName, username, password] = useWatch({
    control,
    name: ["fullName", "username", "password"],
  });
  const usernameStatus = useUsernameStatus(username);

  // Runs after the account exists, so a failed photo never blocks signing up.
  const uploadAvatar = async (file) => {
    try {
      const { avatarImage } = await userApiServices.updateAvatar(file);
      updateUser((prev) => prev && { ...prev, avatarImage });
    } catch {
      toastService.warning("You can add it any time in Settings.", {
        title: "Photo could not be uploaded",
      });
    }
  };

  const onSubmit = async ({ avatar, ...values }) => {
    try {
      const session = await userApiServices.register(values);
      login(session); // GuestRoute opens the chat page once the user is set
      toastService.success(`Welcome, ${session.user.fullName}!`);
    } catch (error) {
      if (!showFieldErrors(error, setError, SERVER_FIELDS))
        setError("root", { message: error.message });
      return;
    }
    if (avatar) uploadAvatar(avatar);
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle={`Join ${APP_NAME} in a few seconds`}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          <Controller
            name="avatar"
            control={control}
            render={({ field }) => (
              <PhotoField
                name={fullName}
                file={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <Box sx={pairSx}>
            <FormTextField
              name="fullName"
              control={control}
              label="Full name"
              autoComplete="name"
              autoFocus
            />
            <FormTextField
              name="username"
              control={control}
              label="Username"
              autoComplete="username"
              helperText={
                USERNAME_HINTS[usernameStatus] ??
                "3 to 20 letters, numbers, _ or ."
              }
              errorText={
                usernameStatus === "taken"
                  ? "This username is already in use"
                  : undefined
              }
              endAdornment={USERNAME_ICONS[usernameStatus]}
            />
          </Box>
          <FormTextField
            name="email"
            control={control}
            label="Email"
            type="email"
            autoComplete="email"
          />
          <Box sx={pairSx}>
            <FormTextField
              name="password"
              control={control}
              label="Password"
              type="password"
              autoComplete="new-password"
              helperText={
                password ? (
                  <PasswordStrength password={password} />
                ) : (
                  "At least 8 characters"
                )
              }
            />
            <FormTextField
              name="confirmPassword"
              control={control}
              label="Confirm password"
              type="password"
              autoComplete="new-password"
            />
          </Box>
          <div>
            <FormAlert message={errors.root?.message} />
            <AppButton
              type="submit"
              size="large"
              fullWidth
              loading={isSubmitting}
            >
              Create account
            </AppButton>
          </div>
        </Stack>
      </form>
      <AuthFooterLink
        text="Already have an account?"
        linkText="Login"
        to={USER_PATHS.LOGIN}
      />
    </AuthCard>
  );
}
