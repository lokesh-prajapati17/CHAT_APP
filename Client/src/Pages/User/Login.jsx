import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import Stack from "@mui/material/Stack";
import { AppButton, FormTextField } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import AuthCard from "./molecules/AuthCard";
import AuthFooterLink from "./molecules/AuthFooterLink";
import userApiServices from "./Services/userApiServices";
import { LOGIN_DEFAULTS, LOGIN_SCHEMA, USER_PATHS } from "./Services/constants";

export default function Login() {
  const { login } = useAuth();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ resolver: yupResolver(LOGIN_SCHEMA), defaultValues: LOGIN_DEFAULTS });

  const onSubmit = async (values) => {
    try {
      const user = await userApiServices.login(values);
      toast.success(`Welcome back, ${user.username}!`);
      login(user); // GuestRoute redirects once the user is set
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to continue chatting">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={1.5}>
          <FormTextField name="username" control={control} label="Username" autoComplete="username" autoFocus />
          <FormTextField
            name="password"
            control={control}
            label="Password"
            type="password"
            autoComplete="current-password"
          />
          <AppButton type="submit" size="large" fullWidth loading={isSubmitting}>
            Login
          </AppButton>
        </Stack>
      </form>
      <AuthFooterLink text="Don't have an account?" linkText="Register" to={USER_PATHS.REGISTER} />
    </AuthCard>
  );
}
