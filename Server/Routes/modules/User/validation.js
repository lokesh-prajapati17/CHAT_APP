import ApiError from "../../../utils/ApiError.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[A-Za-z0-9_.]{3,20}$/;
const PHONE = /^\+?\d{7,15}$/;
const ABOUT_MAX_LENGTH = 140;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt ignores everything after this

const text = (value) => (typeof value === "string" ? value.trim() : "");

/** Each rule returns { value } when valid, or { error }. Keep in step with the client's Pages/User/Services/constants.js. */
const RULES = {
  fullName: (input) => {
    const value = text(input).replace(/\s+/g, " ");
    if (!value) return { error: "Full name is required" };
    if (value.length < 2 || value.length > 50)
      return { error: "Full name must be 2 to 50 characters" };
    return { value };
  },
  username: (input) => {
    const value = text(input);
    if (!value) return { error: "Username is required" };
    if (!USERNAME.test(value))
      return { error: "Use 3 to 20 letters, numbers, _ or ." };
    return { value };
  },
  email: (input) => {
    const value = text(input).toLowerCase();
    if (!value) return { error: "Email is required" };
    if (value.length > 254 || !EMAIL.test(value))
      return { error: "Enter a valid email" };
    return { value };
  },
  // about and phone are optional: an empty text clears them
  about: (input) => {
    if (typeof input !== "string") return { error: "About must be text" };
    const value = text(input).replace(/\s+/g, " ");
    if (value.length > ABOUT_MAX_LENGTH)
      return { error: `About must be at most ${ABOUT_MAX_LENGTH} characters` };
    return { value };
  },
  phone: (input) => {
    if (typeof input !== "string") return { error: "Enter a valid phone number" };
    const value = text(input).replace(/[\s()-]/g, "");
    if (value && !PHONE.test(value))
      return { error: "Enter a valid phone number" };
    return { value };
  },
  password: (value) => {
    if (typeof value !== "string" || !value)
      return { error: "Password is required" };
    if (value.length < PASSWORD_MIN_LENGTH) {
      return {
        error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
      };
    }
    if (Buffer.byteLength(value) > PASSWORD_MAX_BYTES)
      return { error: "Password is too long" };
    return { value };
  },
};

/** Returns the cleaned values of `fields`, or throws a 400 with one message per invalid field. */
export const validateUserFields = (body, fields) => {
  const values = {};
  const errors = {};
  for (const field of fields) {
    const { value, error } = RULES[field](body?.[field]);
    if (error) errors[field] = error;
    else values[field] = value;
  }
  if (Object.keys(errors).length)
    throw ApiError.badRequest(Object.values(errors).join(", "), errors);
  return values;
};
