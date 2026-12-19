import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import User from "./model.js";
import { Message } from "../Message/index.js";
import config from "../../../config/index.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { assertObjectId, escapeRegex } from "../../../utils/validators.js";

const PUBLIC_FIELDS = "username email avatarImage createdAt";
const UPLOADS_URL_PREFIX = "/uploads/";
const USER_SEARCH_LIMIT = 20;

const removeUploadedFile = async (publicUrl) => {
  if (!publicUrl?.startsWith(UPLOADS_URL_PREFIX)) return;
  const filePath = path.join(config.uploadsDir, path.basename(publicUrl));
  await fs.unlink(filePath).catch(() => {});
};

// POST /api/users/register
export const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    throw ApiError.badRequest("Username, email and password are required");
  }
  if (password.length < 8) {
    throw ApiError.badRequest("Password must be at least 8 characters");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, password: hashedPassword });

  sendResponse(res, { statusCode: 201, message: "Registered successfully", data: user });
};

// POST /api/users/login
export const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    throw ApiError.badRequest("Username and password are required");
  }

  const user = await User.findOne({ username }).select("+password");
  const isValid = user && (await bcrypt.compare(password, user.password));
  if (!isValid) throw ApiError.unauthorized("Invalid username or password");

  sendResponse(res, { message: "Login successful", data: user });
};

// GET /api/users/:id
export const getUser = async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound("User not found");

  sendResponse(res, { data: user });
};

// GET /api/users/:id/chats
// Only people this user has chatted with, each with lastMessage and unreadCount.
export const getChats = async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const summaries = await Message.getConversationSummaries(req.params.id);
  const users = await User.find({ _id: { $in: [...summaries.keys()] } })
    .select(PUBLIC_FIELDS)
    .lean();

  const data = users.map((user) => ({ ...user, ...summaries.get(String(user._id)) }));
  sendResponse(res, { data });
};

// GET /api/users/:id/contacts?search=
// People to start a chat with, by username. Returns the first USER_SEARCH_LIMIT.
export const getUsers = async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const search = String(req.query.search ?? "").trim();
  const filter = { _id: { $ne: req.params.id } };
  if (search) filter.username = { $regex: escapeRegex(search), $options: "i" };

  const users = await User.find(filter)
    .select(PUBLIC_FIELDS)
    .sort({ username: 1 })
    .limit(USER_SEARCH_LIMIT)
    .lean();
  sendResponse(res, { data: users });
};

// PUT /api/users/:id
export const updateUser = async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const { username, email } = req.body;
  const updates = {};
  if (username !== undefined) updates.username = username;
  if (email !== undefined) updates.email = email;
  if (!Object.keys(updates).length) throw ApiError.badRequest("Nothing to update");

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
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
    if (!values || typeof values !== "object") throw ApiError.badRequest(`Invalid settings: ${group}`);
    for (const [key, value] of Object.entries(values)) {
      const settingPath = `settings.${group}.${key}`;
      if (!User.schema.path(settingPath)) throw ApiError.badRequest(`Unknown setting: ${group}.${key}`);
      if (value === null) throw ApiError.badRequest(`Invalid ${group}.${key}`);
      updates[settingPath] = value;
    }
  }
  return updates;
};

// PUT /api/users/:id/settings   { appearance: { mode?, chatColor?, wallpaper? } }
// Only the settings that are sent change.
export const updateSettings = async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const updates = toSettingsPaths(req.body);
  if (!Object.keys(updates).length) throw ApiError.badRequest("Nothing to update");

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!user) throw ApiError.notFound("User not found");

  sendResponse(res, { message: "Settings updated", data: user });
};

// PUT /api/users/:id/avatar   (multipart/form-data, field: "image")
export const updateAvatar = async (req, res) => {
  assertObjectId(req.params.id, "user id");
  if (!req.file) throw ApiError.badRequest("No image uploaded");

  const user = await User.findById(req.params.id);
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
