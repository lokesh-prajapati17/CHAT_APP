import mongoose from "mongoose";

// Names of theme presets, e.g. "ocean". The client decides how each one looks.
const PRESET_NAME = /^[a-z][a-z0-9-]{0,29}$/;

/**
 * One value per user, grouped by feature. To add a setting, add a field with
 * a default here; updateSettings accepts it without further changes.
 */
const settings = {
  appearance: {
    mode: { type: String, enum: ["system", "light", "dark"], default: "system" },
    chatColor: { type: String, match: PRESET_NAME, default: "lavender" },
    wallpaper: { type: String, match: PRESET_NAME, default: "default" },
  },
};

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      unique: true,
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
  }
);

const User = mongoose.model("User", userSchema);

export default User;
