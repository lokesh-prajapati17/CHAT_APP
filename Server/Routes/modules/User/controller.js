import User from "./model.js";
import Message from "../Message/model.js";
import Group, { WITH_PEOPLE } from "../Group/model.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { removeProfileImage, toProfileUrl } from "../../../utils/profileImages.js";
import { escapeRegex } from "../../../utils/validators.js";
import { validateUserFields } from "./validation.js";

// Emails and phone numbers are shown only to people who already have a chat together.
const SEARCH_FIELDS = "fullName username avatarImage about createdAt";
const CHAT_FIELDS = `${SEARCH_FIELDS} email phone`;
const PROFILE_FIELDS = ["fullName", "username", "email", "about", "phone"];
const USER_SEARCH_LIMIT = 20;
const CHAT_FILTERS = ["all", "unread", "favourites", "groups"];
const UNAVAILABLE_FILTERS = ["favourites"]; // not built yet, so always empty

/** Filter for users whose name or username contains the `search` of a request. Empty matches everyone. */
const matchesSearch = (value) => {
  const search = String(value ?? "").trim();
  if (!search) return {};
  const matches = { $regex: escapeRegex(search), $options: "i" };
  return { $or: [{ fullName: matches }, { username: matches }] };
};

/** People this user has chatted with, each with lastMessage and unreadCount. */
const getPersonChats = async (userId, search, unreadOnly) => {
  const summaries = await Message.getConversationSummaries(userId, { unreadOnly });
  const users = await User.find({
    _id: { $in: [...summaries.keys()] },
    ...matchesSearch(search),
  })
    .select(CHAT_FIELDS)
    .lean();
  return users.map((user) => ({ ...user, ...summaries.get(String(user._id)) }));
};

/** This user's groups, with their members, lastMessage and unreadCount. */
const getGroupChats = async (userId, search, unreadOnly) => {
  const term = String(search ?? "").trim();
  const groups = await Group.find({
    "members.user": userId,
    ...(term && { name: { $regex: escapeRegex(term), $options: "i" } }),
  }).populate(WITH_PEOPLE);
  const summaries = await Message.getGroupSummaries(
    userId,
    groups.map((group) => ({ _id: group._id, lastReadAt: group.memberOf(userId).lastReadAt })),
  );
  return groups
    .map((group) => ({ ...group.toJSON(), unreadCount: 0, ...summaries.get(String(group._id)) }))
    .filter(({ unreadCount }) => !unreadOnly || unreadCount > 0);
};

// GET /api/users/me/chats?search=&filter=   (filter: one of CHAT_FILTERS, "all" by default)
// People this user has chatted with and their groups (`isGroup: true`), each with lastMessage
// and unreadCount. Newest first.
export const getChats = async (req, res) => {
  const { search, filter = "all" } = req.query;
  if (!CHAT_FILTERS.includes(filter))
    throw ApiError.badRequest(`filter must be one of: ${CHAT_FILTERS.join(", ")}`);
  if (UNAVAILABLE_FILTERS.includes(filter)) return sendResponse(res, { data: [] });

  const unreadOnly = filter === "unread";
  const [people, groups] = await Promise.all([
    filter === "groups" ? [] : getPersonChats(req.userId, search, unreadOnly),
    getGroupChats(req.userId, search, unreadOnly),
  ]);
  const lastAt = (chat) => new Date(chat.lastMessage?.createdAt ?? chat.createdAt);
  const data = [...people, ...groups].sort((a, b) => lastAt(b) - lastAt(a));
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
  user.avatarImage = toProfileUrl(req.file);
  await user.save();
  await removeProfileImage(previousAvatar);

  sendResponse(res, { message: "Avatar updated", data: user });
};

// DELETE /api/users/me/avatar
export const removeAvatar = async (req, res) => {
  const previous = await User.findByIdAndUpdate(req.userId, { avatarImage: "" });
  if (!previous) throw ApiError.notFound("User not found");
  await removeProfileImage(previous.avatarImage);

  const user = await User.findById(req.userId);
  sendResponse(res, { message: "Avatar removed", data: user });
};
