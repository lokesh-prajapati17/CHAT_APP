import fs from "node:fs/promises";
import path from "node:path";
import User from "./model.js";
import { Message } from "../Message/index.js";
import config from "../../../config/index.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { escapeRegex } from "../../../utils/validators.js";
import { validateUserFields } from "./validation.js";

// Emails are shown only to people who already have a chat together.
const SEARCH_FIELDS = "fullName username avatarImage createdAt";
const CHAT_FIELDS = `${SEARCH_FIELDS} email`;
const UPLOADS_URL_PREFIX = "/uploads/";
const USER_SEARCH_LIMIT = 20;

const removeUploadedFile = async (publicUrl) => {
  if (!publicUrl?.startsWith(UPLOADS_URL_PREFIX)) return;
  const filePath = path.join(config.uploadsDir, path.basename(publicUrl));
  await fs.unlink(filePath).catch(() => {});
};

// GET /api/users/me/chats
// Only people this user has chatted with, each with lastMessage and unreadCount.
export const getChats = async (req, res) => {
  const summaries = await Message.getConversationSummaries(req.userId);
  const users = await User.find({ _id: { $in: [...summaries.keys()] } })
    .select(CHAT_FIELDS)
    .lean();

  const data = users.map((user) => ({
    ...user,
    ...summaries.get(String(user._id)),
  }));
  sendResponse(res, { data });
};

// GET /api/users/me/contacts?search=
// People to start a chat with, by name or username. Returns the first USER_SEARCH_LIMIT.
export const getUsers = async (req, res) => {
  const search = String(req.query.search ?? "").trim();
  const filter = { _id: { $ne: req.userId } };
  if (search) {
    const matches = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ fullName: matches }, { username: matches }];
  }

  const users = await User.find(filter)
    .select(SEARCH_FIELDS)
    .sort({ username: 1 })
    .limit(USER_SEARCH_LIMIT)
    .lean();
  sendResponse(res, { data: users });
};

// PUT /api/users/me   { fullName?, username?, email? }
export const updateUser = async (req, res) => {
  const fields = ["fullName", "username", "email"].filter(
    (field) => req.body?.[field] !== undefined,
  );
  const updates = validateUserFields(req.body, fields);
  if (!Object.keys(updates).length)
    throw ApiError.badRequest("Nothing to update");

  const user = await User.findByIdAndUpdate(req.userId, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!user) throw ApiError.notFound("User not found");

  sendResponse(res, { message: "Profile updated", data: user });
};

/** { appearance: { mode: "dark" } } -> { "settings.appearance.mode": "dark" } */
const toSettingsPaths = (body) => {
  const updates = {};
  for (const [group, values] of Object.entries(body ?? {})) {
    if (!values || typeof values !== "object")
      throw ApiError.badRequest(`Invalid settings: ${group}`);
    for (const [key, value] of Object.entries(values)) {
      const settingPath = `settings.${group}.${key}`;
      if (!User.schema.path(settingPath))
        throw ApiError.badRequest(`Unknown setting: ${group}.${key}`);
      if (value === null) throw ApiError.badRequest(`Invalid ${group}.${key}`);
      updates[settingPath] = value;
    }
  }
  return updates;
};

// PUT /api/users/me/settings   { appearance: { mode?, theme?, accent?, chatColor?, wallpaper? } }
// Only the settings that are sent change.
export const updateSettings = async (req, res) => {
  const updates = toSettingsPaths(req.body);
  if (!Object.keys(updates).length)
    throw ApiError.badRequest("Nothing to update");

  const user = await User.findByIdAndUpdate(req.userId, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!user) throw ApiError.notFound("User not found");

  sendResponse(res, { message: "Settings updated", data: user });
};

// PUT /api/users/me/avatar   (multipart/form-data, field: "image")
export const updateAvatar = async (req, res) => {
  if (!req.file) throw ApiError.badRequest("No image uploaded");

  const user = await User.findById(req.userId);
  if (!user) {
    await fs.unlink(req.file.path).catch(() => {});
    throw ApiError.notFound("User not found");
  }

  const previousAvatar = user.avatarImage;
  user.avatarImage = `${UPLOADS_URL_PREFIX}${req.file.filename}`;
  await user.save();
  await removeUploadedFile(previousAvatar);

  sendResponse(res, { message: "Avatar updated", data: user });
};
