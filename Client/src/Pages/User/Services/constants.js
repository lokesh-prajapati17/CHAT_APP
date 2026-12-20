import * as yup from "yup";

export const USER_PATHS = {
  LOGIN: "/login",
  REGISTER: "/register",
};

// Keep these rules in step with the server's User/validation.js.
export const PASSWORD_MIN_LENGTH = 8;
export const ABOUT_MAX_LENGTH = 140;
const PASSWORD_MAX_BYTES = 72;

const fullNameRule = yup
  .string()
  .trim()
  .required("Full name is required")
  .min(2, "Full name must be at least 2 characters")
  .max(50, "Full name must be at most 50 characters");

export const USERNAME_RULE = yup
  .string()
  .trim()
  .required("Username is required")
  .matches(/^[A-Za-z0-9_.]{3,20}$/, "Use 3 to 20 letters, numbers, _ or .");

const emailRule = yup
  .string()
  .trim()
  .required("Email is required")
  .email("Enter a valid email");

const aboutRule = yup
  .string()
  .trim()
  .max(ABOUT_MAX_LENGTH, `About must be at most ${ABOUT_MAX_LENGTH} characters`);

const phoneRule = yup
  .string()
  .test(
    "phone",
    "Enter a valid phone number",
    (value = "") => /^(\+?\d{7,15})?$/.test(value.replace(/[\s()-]/g, "")),
  );

const passwordRule = yup
  .string()
  .required("Password is required")
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
  )
  .test(
    "max-bytes",
    "Password is too long",
    (value = "") =>
      new TextEncoder().encode(value).length <= PASSWORD_MAX_BYTES,
  );

export const LOGIN_SCHEMA = yup.object({
  identifier: yup.string().trim().required("Username or email is required"),
  password: yup.string().required("Password is required"),
  remember: yup.boolean(),
});

export const REGISTER_SCHEMA = yup.object({
  avatar: yup.mixed().nullable(),
  fullName: fullNameRule,
  username: USERNAME_RULE,
  email: emailRule,
  password: passwordRule,
  confirmPassword: yup
    .string()
    .required("Confirm your password")
    .test(
      "matches",
      "Passwords must match",
      (value, { parent }) => !value || value === parent.password,
    ),
});

/** Value of the profile form's `avatar` when the saved photo should go. */
export const PHOTO_REMOVED = "removed";

export const PROFILE_SCHEMA = yup.object({
  avatar: yup.mixed().nullable(),
  fullName: fullNameRule,
  username: USERNAME_RULE,
  email: emailRule,
  about: aboutRule,
  phone: phoneRule,
});

export const LOGIN_DEFAULTS = { identifier: "", password: "", remember: false };
export const REGISTER_DEFAULTS = {
  avatar: null,
  fullName: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};
