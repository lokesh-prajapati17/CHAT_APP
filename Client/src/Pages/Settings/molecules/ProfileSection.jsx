import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import { AppButton, FormTextField } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import toastService from "@/services/toastService";
import AvatarPicker from "@/Pages/User/molecules/AvatarPicker";
import userApiServices from "@/Pages/User/Services/userApiServices";
import { PROFILE_SCHEMA } from "@/Pages/User/Services/constants";
import { showFieldErrors } from "@/Pages/User/utils/formErrors";

const DETAILS = ["fullName", "username", "email"];

const getDefaults = ({ fullName = "", username, email }) => ({
  fullName,
  username,
  email,
  avatar: null,
});

export default function ProfileSection() {
  const { user, updateUser } = useAuth();
  const { space } = useTheme();
  const {
    control,
    handleSubmit,
    reset,
    resetField,
    setError,
    formState: { isDirty, dirtyFields, isSubmitting },
  } = useForm({
    resolver: yupResolver(PROFILE_SCHEMA),
    defaultValues: getDefaults(user),
  });

  const onSubmit = async ({ avatar, ...values }) => {
    const changed = DETAILS.filter((field) => dirtyFields[field]);
    try {
      // Applied one by one: if the username is taken, the new photo is still kept.
      if (avatar) {
        updateUser(await userApiServices.updateAvatar(avatar));
        resetField("avatar");
      }
      if (changed.length) {
        const updatedUser = await userApiServices.updateUser(
          Object.fromEntries(changed.map((field) => [field, values[field]])),
        );
        updateUser(updatedUser);
        reset(getDefaults(updatedUser));
      }
      toastService.success("Profile updated");
    } catch (error) {
      if (!showFieldErrors(error, setError, DETAILS))
        toastService.apiError(error, { title: "Profile not saved" });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={space.edge} sx={{ alignItems: "center" }}>
        <Controller
          name="avatar"
          control={control}
          render={({ field }) => (
            <AvatarPicker
              user={user}
              file={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <FormTextField
          name="fullName"
          control={control}
          label="Full name"
          autoComplete="name"
        />
        <FormTextField
          name="username"
          control={control}
          label="Username"
          autoComplete="username"
        />
        <FormTextField
          name="email"
          control={control}
          label="Email"
          type="email"
          autoComplete="email"
        />
        <AppButton
          type="submit"
          fullWidth
          loading={isSubmitting}
          disabled={!isDirty}
        >
          Save changes
        </AppButton>
      </Stack>
    </form>
  );
}
