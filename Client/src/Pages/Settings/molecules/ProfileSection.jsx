import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { AppButton, FormTextField, Reveal } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import toastService from "@/services/toastService";
import AvatarPicker from "@/Pages/User/molecules/AvatarPicker";
import UsernameField from "@/Pages/User/molecules/UsernameField";
import userApiServices from "@/Pages/User/Services/userApiServices";
import {
  ABOUT_MAX_LENGTH,
  PHOTO_REMOVED,
  PROFILE_SCHEMA,
} from "@/Pages/User/Services/constants";
import { showFieldErrors } from "@/Pages/User/utils/formErrors";
import { formatDay, getDisplayName } from "@/utils/helpers";

const DETAILS = ["fullName", "username", "about", "email", "phone"];

const getDefaults = (user) => ({
  ...Object.fromEntries(DETAILS.map((field) => [field, user[field] ?? ""])),
  avatar: null,
});

const cardSx = {
  p: { xs: 2, sm: 3 },
  border: 1,
  borderColor: "chat.edge",
  borderRadius: 1.5,
  bgcolor: "chat.surface",
};
/** Two fields side by side, stacked on phones. */
const pairSx = {
  display: "grid",
  gap: 2,
  alignItems: "start",
  gridTemplateColumns: { sm: "repeat(2, minmax(0, 1fr))" },
};

function Card({ title, description, children }) {
  return (
    <Box component="section" sx={cardSx}>
      <Typography component="h3" sx={{ fontSize: 16, fontWeight: 800 }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ mb: 2.5, color: "text.secondary" }}>
        {description}
      </Typography>
      {children}
    </Box>
  );
}

export default function ProfileSection() {
  const { user, updateUser } = useAuth();
  const {
    control,
    handleSubmit,
    reset,
    resetField,
    setError,
    formState: { isDirty, dirtyFields, isSubmitting },
  } = useForm({
    mode: "onTouched",
    resolver: yupResolver(PROFILE_SCHEMA),
    defaultValues: getDefaults(user),
  });
  const about = useWatch({ control, name: "about" });

  const onSubmit = async ({ avatar, ...values }) => {
    const changed = DETAILS.filter((field) => dirtyFields[field]);
    try {
      // Applied one by one: if the username is taken, the new photo is still kept.
      if (avatar) {
        updateUser(
          avatar === PHOTO_REMOVED
            ? await userApiServices.removeAvatar()
            : await userApiServices.updateAvatar(avatar),
        );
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
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      inert={isSubmitting}
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 2,
        maxWidth: 720,
        mx: "auto",
      }}
    >
      <Box component="section" sx={cardSx}>
        <Controller
          name="avatar"
          control={control}
          render={({ field }) => (
            <AvatarPicker
              user={user}
              value={field.value}
              onChange={field.onChange}
            >
              <Typography
                component="h3"
                sx={{ fontSize: 22, fontWeight: 800, overflowWrap: "anywhere" }}
              >
                {getDisplayName(user)}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                @{user.username}
                {user.createdAt && ` · Joined ${formatDay(user.createdAt)}`}
              </Typography>
            </AvatarPicker>
          )}
        />
      </Box>

      <Card title="Public profile" description="Anyone on the app can see this">
        <Box sx={{ ...pairSx, mb: 2 }}>
          <FormTextField
            name="fullName"
            control={control}
            label="Full name"
            autoComplete="name"
          />
          <UsernameField control={control} ownUsername={user.username} />
        </Box>
        <FormTextField
          name="about"
          control={control}
          label="About"
          placeholder="A few words about you"
          multiline
          minRows={2}
          maxRows={5}
          sx={{ "& .MuiInputBase-root": { py: 2 } }} // keeps the text clear of the label
          helperText={`Optional · ${about.length}/${ABOUT_MAX_LENGTH}`}
        />
      </Card>

      <Card
        title="Contact details"
        description="Shown to people who have a chat with you"
      >
        <Box sx={pairSx}>
          <FormTextField
            name="email"
            control={control}
            label="Email"
            type="email"
            autoComplete="email"
            helperText="You can also sign in with it"
          />
          <FormTextField
            name="phone"
            control={control}
            label="Phone number"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            helperText="Optional, with country code"
          />
        </Box>
      </Card>

      {/* Only there when something changed, and then in view while the page scrolls */}
      {isDirty && (
        <Reveal
          from="below"
          sx={[
            {
              position: "sticky",
              bottom: 0,
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              gap: 1,
              p: 1.5,
              borderRadius: 1,
            },
            (theme) => theme.glass.float,
          ]}
        >
          <Typography
            noWrap
            variant="body2"
            role="status"
            sx={{ flex: 1, pl: 0.5, color: "text.secondary" }}
          >
            Unsaved changes
          </Typography>
          <Button onClick={() => reset()}>Discard</Button>
          <AppButton type="submit" loading={isSubmitting}>
            Save changes
          </AppButton>
        </Reveal>
      )}
    </Box>
  );
}
