import mongoose from "mongoose";

// Names of theme presets, e.g. "ocean". The client decides how each one looks.
const PRESET_NAME = /^[a-z][a-z0-9-]{0,29}$/;

/**
 * One value per user, grouped by feature. To add a setting, add a field with
 * a default here; updateSettings accepts it without further changes.
 */
const settings = {
  appearance: {
    mode: {
      type: String,
      enum: ["system", "light", "dark"],
      default: "system",
    },
    // One theme for both modes; the client has a light and a dark version of each
    theme: { type: String, match: PRESET_NAME, default: "violet" },
    // "theme" uses the colour that comes with the chosen theme
    accent: { type: String, match: PRESET_NAME, default: "theme" },
    chatColor: { type: String, match: PRESET_NAME, default: "theme" },
    wallpaper: { type: String, match: PRESET_NAME, default: "default" },
  },
};

const userSchema = new mongoose.Schema(
  {
    // Empty for accounts made before this field existed; the client then shows the username.
    fullName: {
      type: String,
      trim: true,
      default: "",
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    avatarImage: {
      type: String,
      default: "",
    },
    about: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      default: "",
    },
    settings,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  },
);

/** Use with .collation() so "Bob" and "bob" are the same username. */
export const IGNORE_CASE = { locale: "en", strength: 2 };

userSchema.index(
  { username: 1 },
  { name: "username_ignore_case", unique: true, collation: IGNORE_CASE },
);

/** Finds a user by email (has an @) or username, ignoring case. */
userSchema.statics.findByLogin = function (identifier) {
  const value = identifier.trim();
  return value.includes("@")
    ? this.findOne({ email: value.toLowerCase() })
    : this.findOne({ username: value }).collation(IGNORE_CASE);
};

const User = mongoose.model("User", userSchema);

export default User;
