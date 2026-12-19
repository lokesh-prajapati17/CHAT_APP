import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import Stack from "@mui/material/Stack";
import { AppButton, FormTextField } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import AuthCard from "./molecules/AuthCard";
import AuthFooterLink from "./molecules/AuthFooterLink";
import AvatarStep from "./molecules/AvatarStep";
import userApiServices from "./Services/userApiServices";
import { REGISTER_DEFAULTS, REGISTER_SCHEMA, USER_PATHS } from "./Services/constants";

export default function Register() {
  const { login } = useAuth();
  // Set after step 1; the user is only logged in once the avatar step is done.
  const [registeredUser, setRegisteredUser] = useState(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ resolver: yupResolver(REGISTER_SCHEMA), defaultValues: REGISTER_DEFAULTS });

  const onSubmit = async (values) => {
    try {
      const user = await userApiServices.register(values);
      toast.success("Account created");
      setRegisteredUser(user);
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (registeredUser) {
    return (
      <AuthCard title="Add a profile picture" subtitle="Help your friends recognise you">
        <AvatarStep user={registeredUser} onComplete={login} />
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Create your account" subtitle="Join E-chat in a few seconds">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={1.5}>
          <FormTextField name="username" control={control} label="Username" autoComplete="username" autoFocus />
          <FormTextField name="email" control={control} label="Email" type="email" autoComplete="email" />
          <FormTextField name="password" control={control} label="Password" type="password" autoComplete="new-password" />
          <FormTextField
            name="confirmPassword"
            control={control}
            label="Confirm password"
            type="password"
            autoComplete="new-password"
          />
          <AppButton type="submit" size="large" fullWidth loading={isSubmitting}>
            Register
          </AppButton>
        </Stack>
      </form>
      <AuthFooterLink text="Already have an account?" linkText="Login" to={USER_PATHS.LOGIN} />
    </AuthCard>
  );
}
