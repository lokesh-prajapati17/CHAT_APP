import Group, {
  MAX_GROUP_DESCRIPTION,
  MAX_GROUP_MEMBERS,
  MAX_GROUP_NAME,
  SETTING_VALUES,
} from "./model.js";
import Message from "../Message/model.js";
import { emitToUsers } from "../Message/chat.js";
import User from "../User/model.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { removeProfileImage, toProfileUrl } from "../../../utils/profileImages.js";
import { assertObjectId } from "../../../utils/validators.js";
import { SOCKET_EVENTS } from "../../../socket/index.js";

const SETTINGS = ["editInfo", "sendMessages", "addMembers"];

/** The group, if the signed-in user is in it. */
const findGroup = async (req) => {
  assertObjectId(req.params.id, "group id");
  const group = await Group.findOne({ _id: req.params.id, "members.user": req.userId });
  if (!group) throw ApiError.notFound("Group not found");
  return group;
};

const requireAdmin = (group, userId) => {
  if (!group.isAdmin(userId)) throw ApiError.forbidden("Only group admins can do this");
};

const requireAllowed = (group, userId, setting, what) => {
  if (!group.allows(userId, setting)) throw ApiError.forbidden(`Only group admins can ${what}`);
};

const readName = (value) => {
  const name = typeof value === "string" ? value.trim() : "";
  if (!name) throw ApiError.badRequest("Group name is required");
  if (name.length > MAX_GROUP_NAME)
    throw ApiError.badRequest(`Group name can be up to ${MAX_GROUP_NAME} characters`);
  return name;
};

const readDescription = (value) => {
  if (typeof value !== "string") throw ApiError.badRequest("Description must be text");
  const description = value.trim();
  if (description.length > MAX_GROUP_DESCRIPTION)
    throw ApiError.badRequest(`Description can be up to ${MAX_GROUP_DESCRIPTION} characters`);
  return description;
};

/**
 * Ids of people to add: real users, not the signed-in user and not in `group` already.
 * Form data sends the list as JSON text.
 */
const readNewMembers = async (value, userId, group) => {
  let ids = value;
  if (typeof value === "string") {
    try {
      ids = JSON.parse(value);
    } catch {
      ids = null;
    }
  }
  if (!Array.isArray(ids)) throw ApiError.badRequest("Choose the people to add");
  ids = [...new Set(ids.map(String))].filter((id) => id !== userId && !group?.memberOf(id));
  ids.forEach((id) => assertObjectId(id, "user id"));
  if ((await User.countDocuments({ _id: { $in: ids } })) !== ids.length)
    throw ApiError.badRequest("Some of these people do not exist");
  if ((group?.members.length ?? 1) + ids.length > MAX_GROUP_MEMBERS)
    throw ApiError.badRequest(`A group can have up to ${MAX_GROUP_MEMBERS} members`);
  return ids;
};

/** Adds a notice ("Riya added Aman") to the chat and sends it to every member, the actor too. */
const addNotice = async (req, group, action, { targets = [], value } = {}) => {
  const notice = await Message.create({
    sender: req.userId,
    group: group._id,
    system: { action, targets, value },
  });
  emitToUsers(req, group.memberIds(), SOCKET_EVENTS.NEW_MESSAGE, notice);
};

/** Sends the group as it is now to all its members, and resolves to it, ready for the client. */
const publish = async (req, group) => {
  await group.withPeople();
  const data = group.toJSON();
  emitToUsers(req, group.memberIds(), SOCKET_EVENTS.GROUP_UPDATED, { group: data });
  return data;
};

// POST /api/groups   multipart/form-data: name, description?, members (JSON list of user ids), image?
// The creator becomes the owner.
export const createGroup = async (req, res) => {
  try {
    const { userId } = req;
    const name = readName(req.body?.name);
    const description = req.body?.description ? readDescription(req.body.description) : "";
    const members = await readNewMembers(req.body?.members, userId);
    if (!members.length) throw ApiError.badRequest("Add at least one person");

    const group = await Group.create({
      name,
      description,
      avatarImage: req.file ? toProfileUrl(req.file) : "",
      members: [{ user: userId, role: "owner" }, ...members.map((user) => ({ user }))],
    });
    const data = await publish(req, group);
    await addNotice(req, group, "created", { value: name });
    sendResponse(res, { statusCode: 201, message: "Group created", data });
  } catch (error) {
    if (req.file) await removeProfileImage(toProfileUrl(req.file));
    throw error;
  }
};

// PUT /api/groups/:id   { name?, description?, settings?: { editInfo?, sendMessages?, addMembers? } }
// Name and description follow the editInfo setting; settings are for admins only.
export const updateGroup = async (req, res) => {
  const { userId } = req;
  const group = await findGroup(req);
  const { name, description, settings } = req.body ?? {};
  const notices = [];

  if (name !== undefined || description !== undefined)
    requireAllowed(group, userId, "editInfo", "edit the group info");
  const newName = name === undefined ? group.name : readName(name);
  if (newName !== group.name) {
    group.name = newName;
    notices.push(["renamed", { value: newName }]);
  }
  const newDescription = description === undefined ? group.description : readDescription(description);
  if (newDescription !== group.description) {
    group.description = newDescription;
    notices.push(["description"]);
  }
  if (settings !== undefined) {
    requireAdmin(group, userId);
    if (!settings || typeof settings !== "object") throw ApiError.badRequest("Invalid settings");
    for (const [key, value] of Object.entries(settings)) {
      if (!SETTINGS.includes(key) || !SETTING_VALUES.includes(value))
        throw ApiError.badRequest(`Invalid setting: ${key}`);
      if (group.settings[key] === value) continue;
      group.settings[key] = value;
      notices.push(["settings", { value: `${key}:${value}` }]);
    }
  }
  if (!notices.length) throw ApiError.badRequest("Nothing to update");

  await group.save();
  const data = await publish(req, group);
  for (const [action, details] of notices) await addNotice(req, group, action, details);
  sendResponse(res, { message: "Group updated", data });
};

// PUT /api/groups/:id/avatar   multipart/form-data, field "image"
export const updateGroupAvatar = async (req, res) => {
  if (!req.file) throw ApiError.badRequest("No image uploaded");
  let group;
  try {
    group = await findGroup(req);
    requireAllowed(group, req.userId, "editInfo", "change the group photo");
  } catch (error) {
    await removeProfileImage(toProfileUrl(req.file));
    throw error;
  }
  const previous = group.avatarImage;
  group.avatarImage = toProfileUrl(req.file);
  await group.save();
  await removeProfileImage(previous);

  const data = await publish(req, group);
  await addNotice(req, group, "photo");
  sendResponse(res, { message: "Group photo updated", data });
};

// DELETE /api/groups/:id/avatar
export const removeGroupAvatar = async (req, res) => {
  const group = await findGroup(req);
  requireAllowed(group, req.userId, "editInfo", "change the group photo");
  if (!group.avatarImage) throw ApiError.badRequest("The group has no photo");
  await removeProfileImage(group.avatarImage);
  group.avatarImage = "";
  await group.save();

  const data = await publish(req, group);
  await addNotice(req, group, "photo", { value: "removed" });
  sendResponse(res, { message: "Group photo removed", data });
};

// POST /api/groups/:id/members   { userIds }
export const addMembers = async (req, res) => {
  const { userId } = req;
  const group = await findGroup(req);
  requireAllowed(group, userId, "addMembers", "add members");
  const ids = await readNewMembers(req.body?.userIds, userId, group);
  if (!ids.length) throw ApiError.badRequest("They are in the group already");

  group.members.push(...ids.map((user) => ({ user })));
  group.pastMembers = group.pastMembers.filter((id) => !ids.includes(String(id)));
  await group.save();

  const data = await publish(req, group);
  await addNotice(req, group, "added", { targets: ids });
  sendResponse(res, { message: "Members added", data });
};

// PUT /api/groups/:id/members/:userId   { role: "admin" | "member" }
// Admins make others admins or dismiss them. Nobody changes the owner.
export const setMemberRole = async (req, res) => {
  const { userId } = req;
  const group = await findGroup(req);
  requireAdmin(group, userId);
  const { role } = req.body ?? {};
  if (!["admin", "member"].includes(role)) throw ApiError.badRequest("role must be admin or member");
  const member = group.memberOf(req.params.userId);
  if (!member) throw ApiError.notFound("They are not in this group");
  if (member.role === "owner") throw ApiError.forbidden("The group owner's role cannot change");
  if (member.role === role) throw ApiError.badRequest(`They are ${role === "admin" ? "an admin" : "not an admin"} already`);

  member.role = role;
  await group.save();
  const data = await publish(req, group);
  // `publish` filled in member details, so the id comes from the request.
  await addNotice(req, group, role === "admin" ? "promoted" : "demoted", {
    targets: [req.params.userId],
  });
  sendResponse(res, { message: "Role changed", data });
};

/**
 * When the owner leaves, the admin who has been in the group longest takes over,
 * or else the longest member.
 */
const passOwnership = (group) => {
  const byAge = [...group.members].sort((a, b) => a.addedAt - b.addedAt);
  const next = byAge.find(({ role }) => role === "admin") ?? byAge[0];
  if (next) next.role = "owner";
};

// DELETE /api/groups/:id/members/:userId
// Your own id leaves the group. Admins remove others, but never the owner.
export const removeMember = async (req, res) => {
  const { userId } = req;
  const group = await findGroup(req);
  const leaving = req.params.userId === userId;
  const member = group.memberOf(req.params.userId);
  if (!member) throw ApiError.notFound("They are not in this group");
  if (!leaving) {
    requireAdmin(group, userId);
    if (member.role === "owner") throw ApiError.forbidden("The group owner cannot be removed");
  }

  group.members = group.members.filter((entry) => entry !== member);
  group.pastMembers.addToSet(member.user);
  if (member.role === "owner") passOwnership(group);
  emitToUsers(req, [String(member.user)], SOCKET_EVENTS.GROUP_REMOVED, { groupId: group._id });

  // The last one out takes the chat with them.
  if (!group.members.length) {
    await Promise.all([group.deleteOne(), Message.deleteMany({ group: group._id })]);
    return sendResponse(res, { message: "Group deleted" });
  }

  await group.save();
  const data = await publish(req, group);
  await addNotice(req, group, leaving ? "left" : "removed", {
    targets: leaving ? [] : [req.params.userId],
  });
  sendResponse(res, { message: leaving ? "You left the group" : "Member removed", data });
};
