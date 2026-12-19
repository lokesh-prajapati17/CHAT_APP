import * as yup from "yup";

export const USER_PATHS = {
  LOGIN: "/login",
  REGISTER: "/register",
};

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 16;
export const MAX_AVATAR_SIZE_MB = 5;

const usernameRule = yup.string().trim().required("Username is required").min(3, "Username must be at least 3 characters");
const emailRule = yup.string().trim().required("Email is required").email("Enter a valid email");
const passwordRule = yup
  .string()
  .required("Password is required")
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`);

export const LOGIN_SCHEMA = yup.object({
  username: usernameRule,
  password: yup.string().required("Password is required"),
});

export const REGISTER_SCHEMA = yup.object({
  username: usernameRule,
  email: emailRule,
  password: passwordRule,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm your password"),
});

export const PROFILE_SCHEMA = yup.object({
  username: usernameRule,
  email: emailRule,
});

export const LOGIN_DEFAULTS = { username: "", password: "" };
export const REGISTER_DEFAULTS = { username: "", email: "", password: "", confirmPassword: "" };
