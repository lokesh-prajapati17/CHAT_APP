import fs from "node:fs/promises";
import path from "node:path";
import User from "./model.js";
import { Message } from "../Message/index.js";
import config from "../../../config/index.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { escapeRegex } from "../../../utils/validators.js";
import { validateUserFields } from "./validation.js";

// Emails and phone numbers are shown only to people who already have a chat together.
const SEARCH_FIELDS = "fullName username avatarImage about createdAt";
const CHAT_FIELDS = `${SEARCH_FIELDS} email phone`;
const PROFILE_FIELDS = ["fullName", "username", "email", "about", "phone"];
const UPLOADS_URL_PREFIX = "/uploads/";
const USER_SEARCH_LIMIT = 20;
const CHAT_FILTERS = ["all", "unread", "favourites", "groups"];
const UNAVAILABLE_FILTERS = ["favourites", "groups"]; // not built yet, so always empty

/** Filter for users whose name or username contains the `search` of a request. Empty matches everyone. */
const matchesSearch = (value) => {
  const search = String(value ?? "").trim();
  if (!search) return {};
  const matches = { $regex: escapeRegex(search), $options: "i" };
  return { $or: [{ fullName: matches }, { username: matches }] };
};

const removeUploadedFile = async (publicUrl) => {
  if (!publicUrl?.startsWith(UPLOADS_URL_PREFIX)) return;
  const filePath = path.join(config.profilesDir, path.basename(publicUrl));
  await fs.unlink(filePath).catch(() => {});
};

// GET /api/users/me/chats?search=&filter=   (filter: one of CHAT_FILTERS, "all" by default)
// Only people this user has chatted with, each with lastMessage and unreadCount. Newest first.
export const getChats = async (req, res) => {
  const { search, filter = "all" } = req.query;
  if (!CHAT_FILTERS.includes(filter))
    throw ApiError.badRequest(`filter must be one of: ${CHAT_FILTERS.join(", ")}`);
  if (UNAVAILABLE_FILTERS.includes(filter)) return sendResponse(res, { data: [] });

  const summaries = await Message.getConversationSummaries(req.userId, {
    unreadOnly: filter === "unread",
  });
  const users = await User.find({
    _id: { $in: [...summaries.keys()] },
    ...matchesSearch(search),
  })
    .select(CHAT_FIELDS)
    .lean();

  // In the order of the summaries, which are sorted
  const usersById = new Map(users.map((user) => [String(user._id), user]));
  const data = [...summaries]
    .filter(([id]) => usersById.has(id))
    .map(([id, summary]) => ({ ...usersById.get(id), ...summary }));
  sendResponse(res, { data });
};

// GET /api/users/me/contacts?search=
// People to start a chat with, by name or username. Returns the first USER_SEARCH_LIMIT.
export const getUsers = async (req, res) => {
  const users = await User.find({
    _id: { $ne: req.userId },
    ...matchesSearch(req.query.search),
  })
    .select(SEARCH_FIELDS)
    .sort({ username: 1 })
    .limit(USER_SEARCH_LIMIT)
    .lean();
  sendResponse(res, { data: users });
};

// PUT /api/users/me   { fullName?, username?, email?, about?, phone? }
export const updateUser = async (req, res) => {
  const fields = PROFILE_FIELDS.filter(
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
  if (!user) throw ApiError.notFound("User not found");

  const previousAvatar = user.avatarImage;
  user.avatarImage = `${UPLOADS_URL_PREFIX}${req.file.filename}`;
  await user.save();
  await removeUploadedFile(previousAvatar);

  sendResponse(res, { message: "Avatar updated", data: user });
};

// DELETE /api/users/me/avatar
export const removeAvatar = async (req, res) => {
  const previous = await User.findByIdAndUpdate(req.userId, { avatarImage: "" });
  if (!previous) throw ApiError.notFound("User not found");
  await removeUploadedFile(previous.avatarImage);

  const user = await User.findById(req.userId);
  sendResponse(res, { message: "Avatar removed", data: user });
};
