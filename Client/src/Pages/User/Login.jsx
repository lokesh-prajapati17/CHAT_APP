import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import { AppButton, FormTextField } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import AuthCard from "./molecules/AuthCard";
import AuthFooterLink from "./molecules/AuthFooterLink";
import FormAlert from "./molecules/FormAlert";
import userApiServices from "./Services/userApiServices";
import { LOGIN_DEFAULTS, LOGIN_SCHEMA, USER_PATHS } from "./Services/constants";

export default function Login() {
  const { login } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(LOGIN_SCHEMA),
    defaultValues: LOGIN_DEFAULTS,
  });

  const onSubmit = async (values) => {
    try {
      login(await userApiServices.login(values)); // GuestRoute redirects once the user is set
    } catch (error) {
      setError("root", { message: error.message });
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to continue chatting">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          <FormTextField
            name="identifier"
            control={control}
            label="Username or email"
            autoComplete="username"
            autoFocus
          />
          <FormTextField
            name="password"
            control={control}
            label="Password"
            type="password"
            autoComplete="current-password"
          />
          <Controller
            name="remember"
            control={control}
            render={({ field: { value, ...field } }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={value} />}
                label="Remember me"
              />
            )}
          />
          <div>
            <FormAlert message={errors.root?.message} />
            <AppButton
              type="submit"
              size="large"
              fullWidth
              loading={isSubmitting}
            >
              Login
            </AppButton>
          </div>
        </Stack>
      </form>
      <AuthFooterLink
        text="Don't have an account?"
        linkText="Register"
        to={USER_PATHS.REGISTER}
      />
    </AuthCard>
  );
}
