import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import { AppButton, FormTextField } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import AvatarPicker from "@/Pages/User/molecules/AvatarPicker";
import userApiServices from "@/Pages/User/Services/userApiServices";
import { PROFILE_SCHEMA } from "@/Pages/User/Services/constants";

const getDefaults = ({ username, email }) => ({ username, email, avatar: null });

export default function ProfileSection() {
  const { user, updateUser } = useAuth();
  const { space } = useTheme();
  const {
    control,
    handleSubmit,
    reset,
    resetField,
    formState: { isDirty, dirtyFields, isSubmitting },
  } = useForm({ resolver: yupResolver(PROFILE_SCHEMA), defaultValues: getDefaults(user) });

  const onSubmit = async ({ avatar, username, email }) => {
    const detailsChanged = dirtyFields.username || dirtyFields.email;
    try {
      // Applied one by one: if the username is taken, the new photo is still kept.
      if (avatar) {
        updateUser(await userApiServices.updateAvatar(user._id, avatar));
        resetField("avatar");
      }
      if (detailsChanged) {
        const updatedUser = await userApiServices.updateUser(user._id, { username, email });
        updateUser(updatedUser);
        reset(getDefaults(updatedUser));
      }
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={space.edge} sx={{ alignItems: "center" }}>
        <Controller
          name="avatar"
          control={control}
          render={({ field }) => <AvatarPicker user={user} file={field.value} onChange={field.onChange} />}
        />
        <FormTextField name="username" control={control} label="Username" autoComplete="username" />
        <FormTextField name="email" control={control} label="Email" type="email" autoComplete="email" />
        <AppButton type="submit" fullWidth loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </AppButton>
      </Stack>
    </form>
  );
}
