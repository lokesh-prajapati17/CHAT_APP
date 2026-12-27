import Group from "../Group/model.js";
import User from "../User/model.js";
import ApiError from "../../../utils/ApiError.js";
import { assertObjectId } from "../../../utils/validators.js";

/** Filter for the conversation of two people. */
export const between = (a, b) => ({
  $or: [
    { sender: a, receiver: b },
    { sender: b, receiver: a },
  ],
});

/**
 * A chat id is a group's id or the other person's id. Resolves to { group, filter }: the group
 * (null for a person) and the filter for its messages. A group counts only for its members.
 * With `mustExist`, a chat with nobody (or with yourself) is refused.
 */
export const resolveChat = async (userId, chatId, { mustExist = false } = {}) => {
  assertObjectId(chatId, "chat id");
  const group = await Group.findOne({ _id: chatId, "members.user": userId });
  if (group) return { group, filter: { group: group._id } };
  if (mustExist && (chatId === String(userId) || !(await User.exists({ _id: chatId }))))
    throw ApiError.notFound("Chat not found");
  return { group: null, filter: between(userId, chatId) };
};

/** Ids of the groups `userId` is in. */
export const getGroupIds = (userId) =>
  Group.find({ "members.user": userId }).distinct("_id");

/** Ids (strings) of everyone who sees `message`, without `userId`. */
export const getAudience = async (message, userId) => {
  if (!message.group) {
    const other = String(message.sender) === String(userId) ? message.receiver : message.sender;
    return [String(other)];
  }
  const group = await Group.findById(message.group).select("members.user");
  return group?.memberIds(userId) ?? [];
};

/** Pushes to these users in real time (offline ones miss it). */
export const emitToUsers = (req, userIds, event, payload) => {
  if (userIds.length) req.app.get("io")?.to(userIds).emit(event, payload);
};
