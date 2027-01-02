import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import Message, { getAttachments } from "./model.js";
import { between, emitToUsers, getAudience, getGroupIds, resolveChat } from "./chat.js";
import Group from "../Group/model.js";
import config from "../../../config/index.js";
import { getFileKind } from "../../../middlewares/upload.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { assertObjectId } from "../../../utils/validators.js";
import { SOCKET_EVENTS } from "../../../socket/index.js";

const MAX_FORWARD_CHATS = 5;
const MAX_PINNED = 3; // per chat: pinning one more unpins the oldest
const MESSAGES_PAGE_SIZE = 30;
const MAX_MESSAGES_PAGE_SIZE = 100;
const CHATS_URL_PREFIX = "/uploads/chats/";
const DELETE_FOR_EVERYONE_MINUTES = 5;
const EMOJI = /^\p{RGI_Emoji}$/v;
const QUOTE = { path: "replyTo", select: "sender text attachments attachment deleted" };
const NO_SENDING = "Only admins can send messages to this group";

/** Filter for one message, only if the signed-in user sent or received it, or is in its group. */
const ownMessage = async (id, userId) => {
  assertObjectId(id, "message id");
  return {
    _id: id,
    $or: [
      { sender: userId, group: null },
      { receiver: userId },
      { group: { $in: await getGroupIds(userId) } },
    ],
  };
};

/** Filter for messages the user has not deleted, for themselves or for everyone. */
const notDeleted = (userId) => ({
  deleted: { $ne: true },
  deletedFor: { $ne: userId },
});

/** Like `ownMessage`, but only if it can still be used (reacted to, starred, forwarded). Never a notice. */
const usableMessage = async (id, userId) => ({
  ...(await ownMessage(id, userId)),
  ...notDeleted(userId),
  system: null,
});

/** The pinned messages of a chat (`filter` from resolveChat) as `userId` sees it, oldest pin first. */
const getPinned = (userId, filter) =>
  Message.find({ ...filter, ...notDeleted(userId), pinnedAt: { $ne: null } })
    .select("sender text attachments attachment") // what the pinned bar shows
    .sort({ pinnedAt: 1 })
    .lean();

/** What a message stores about an uploaded file. */
const toAttachment = (file) => {
  const kind = getFileKind(file);
  return {
    kind,
    url: `${CHATS_URL_PREFIX}${kind}s/${file.filename}`,
    name: file.originalname,
    size: file.size,
  };
};

/** Deletes the file, unless a forwarded copy of the message still uses it. */
const removeAttachment = async (url) => {
  const isUsed = await Message.exists({ $or: [{ "attachments.url": url }, { "attachment.url": url }] });
  if (isUsed) return;
  const filePath = path.join(config.chatsDir, url.slice(CHATS_URL_PREFIX.length));
  await fs.unlink(filePath).catch(() => {});
};

/** Where a new message goes: { group } or { receiver }. Refuses groups the user may not write to. */
const toChat = async (userId, chatId) => {
  const { group } = await resolveChat(userId, chatId, { mustExist: true });
  if (!group) return { receiver: chatId };
  if (!group.allows(userId, "sendMessages")) throw ApiError.forbidden(NO_SENDING);
  return { group: group._id };
};

/** Tells everyone else in its chat about a new message. */
const announce = async (req, message) =>
  emitToUsers(req, await getAudience(message, req.userId), SOCKET_EVENTS.NEW_MESSAGE, message);

// POST /api/messages   { to, text, formats?, replyTo? }   (`to`: a person's or a group's id)
// With files it is multipart/form-data (field: "files", one part each), and text is optional.
export const sendMessage = async (req, res) => {
  const from = req.userId;
  const { to, text = "", formats, replyTo } = req.body ?? {};
  const chat = await toChat(from, to);
  if (replyTo) {
    assertObjectId(replyTo, "reply message id");
    const { filter } = await resolveChat(from, to);
    const inThisChat = await Message.exists({ _id: replyTo, ...filter, ...notDeleted(from) });
    if (!inThisChat)
      throw ApiError.badRequest("You can only reply to a message in this chat");
  }

  const message = await Message.create({
    sender: from,
    ...chat,
    text,
    formats,
    attachments: req.files?.map(toAttachment),
    replyTo,
  });
  await message.populate(QUOTE);
  await announce(req, message);

  sendResponse(res, {
    statusCode: 201,
    message: "Message sent",
    data: message,
  });
};

// POST /api/messages/forward   { messageId, to: [chatId] }
// Returns the new messages, one per chat.
export const forwardMessage = async (req, res) => {
  const { messageId, to } = req.body ?? {};
  const chatIds = Array.isArray(to) ? [...new Set(to)] : [];
  if (!chatIds.length || chatIds.length > MAX_FORWARD_CHATS) {
    throw ApiError.badRequest(`Choose 1 to ${MAX_FORWARD_CHATS} chats`);
  }
  const chats = await Promise.all(chatIds.map((id) => toChat(req.userId, id)));

  const original = await Message.findOne(await usableMessage(messageId, req.userId))
    .select("text formats attachments attachment")
    .lean();
  if (!original) throw ApiError.notFound("Message not found");

  const messages = await Message.insertMany(
    chats.map((chat) => ({
      sender: req.userId,
      ...chat,
      text: original.text,
      formats: original.formats,
      attachments: getAttachments(original),
      forwarded: true,
    })),
  );
  await Promise.all(messages.map((message) => announce(req, message)));

  sendResponse(res, {
    statusCode: 201,
    message: "Message forwarded",
    data: messages,
  });
};

// GET /api/messages?contactId=&before=&limit=   (contactId: a person's or a group's id)
// One page, oldest first: the newest messages, or with `before` (a message id) the ones sent before it.
// Returns { messages, hasMore }, and on the first page `pinned` too.
export const getMessages = async (req, res) => {
  const { userId } = req;
  const { contactId, before } = req.query;
  const { filter: chatFilter } = await resolveChat(userId, contactId);
  const limit = Math.min(
    Math.max(Number.parseInt(req.query.limit, 10) || MESSAGES_PAGE_SIZE, 1),
    MAX_MESSAGES_PAGE_SIZE,
  );

  const filter = { ...chatFilter, deletedFor: { $ne: userId } };
  if (before) {
    assertObjectId(before, "before message id");
    const cursor = await Message.findOne({ _id: before, ...chatFilter })
      .select("createdAt")
      .lean();
    if (!cursor) throw ApiError.badRequest("That message is not in this chat");
    // Messages sent in the same millisecond are told apart by id.
    filter.$and = [
      {
        $or: [
          { createdAt: { $lt: cursor.createdAt } },
          { createdAt: cursor.createdAt, _id: { $lt: cursor._id } },
        ],
      },
    ];
  }

  // One more than asked for shows whether there are older ones.
  const page = await Message.find(filter)
    .select("-__v -deletedFor")
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate(QUOTE)
    .lean();
  const hasMore = page.length > limit;

  const messages = page
    .slice(0, limit)
    .reverse()
    .map(({ starredBy = [], ...message }) => ({
      ...message,
      starred: starredBy.some((id) => String(id) === userId),
    }));
  // The first page also brings the pins, which may be older than any loaded message.
  const pinned = before ? undefined : await getPinned(userId, chatFilter);
  sendResponse(res, { data: { messages, hasMore, pinned } });
};

// PUT /api/messages/read   { contactId }
// Marks the chat as read. In a person's chat every message gets `readAt`;
// in a group the member's `lastReadAt` moves on.
export const readMessages = async (req, res) => {
  const { userId } = req;
  const { contactId } = req.body ?? {};
  const { group } = await resolveChat(userId, contactId);
  const readAt = new Date();

  if (group) {
    await Group.updateOne(
      { _id: group._id, "members.user": userId },
      { $set: { "members.$.lastReadAt": readAt } },
    );
    emitToUsers(req, group.memberIds(userId), SOCKET_EVENTS.MESSAGES_READ, {
      group: group._id,
      by: userId,
      readAt,
    });
    return sendResponse(res, { data: { readAt } });
  }

  const { modifiedCount } = await Message.updateMany(
    { sender: contactId, receiver: userId, readAt: null },
    { readAt },
  );
  // Tell the original sender, so their ticks update live.
  if (modifiedCount > 0)
    emitToUsers(req, [contactId], SOCKET_EVENTS.MESSAGES_READ, { by: userId, readAt });

  sendResponse(res, { data: { readAt } });
};

// PUT /api/messages/:id/reaction   { emoji }   (null removes it)
export const reactToMessage = async (req, res) => {
  const { userId } = req;
  const emoji = req.body?.emoji ?? null;
  if (emoji !== null && (typeof emoji !== "string" || !EMOJI.test(emoji)))
    throw ApiError.badRequest("Choose an emoji");

  // One atomic step, so several people can react at the same moment.
  const user = new mongoose.Types.ObjectId(userId);
  const others = {
    $filter: {
      input: { $ifNull: ["$reactions", []] },
      cond: { $ne: ["$$this.user", user] },
    },
  };
  const message = await Message.findOneAndUpdate(
    await usableMessage(req.params.id, userId),
    [
      {
        $set: {
          reactions: {
            $concatArrays: [others, emoji ? [{ user, emoji }] : []],
          },
        },
      },
    ],
    { returnDocument: "after", updatePipeline: true },
  ).lean();
  if (!message) throw ApiError.notFound("Message not found");

  const data = { messageId: message._id, reactions: message.reactions };
  emitToUsers(req, await getAudience(message, userId), SOCKET_EVENTS.MESSAGE_REACTION, data);

  sendResponse(res, { data });
};

// PUT /api/messages/:id/star   { starred }
export const starMessage = async (req, res) => {
  const { starred } = req.body ?? {};
  if (typeof starred !== "boolean")
    throw ApiError.badRequest("starred must be true or false");

  const { matchedCount } = await Message.updateOne(
    await usableMessage(req.params.id, req.userId),
    {
      [starred ? "$addToSet" : "$pull"]: { starredBy: req.userId },
    },
  );
  if (!matchedCount) throw ApiError.notFound("Message not found");

  sendResponse(res, { data: { messageId: req.params.id, starred } });
};

// PUT /api/messages/:id/pin   { pinned }
// Pins are shared by everyone in the chat. Returns the chat's pins, oldest first.
export const pinMessage = async (req, res) => {
  const { userId } = req;
  const { pinned } = req.body ?? {};
  if (typeof pinned !== "boolean")
    throw ApiError.badRequest("pinned must be true or false");

  const message = await Message.findOneAndUpdate(
    await usableMessage(req.params.id, userId),
    { pinnedAt: pinned ? new Date() : null },
  )
    .select("sender receiver group")
    .lean();
  if (!message) throw ApiError.notFound("Message not found");
  const { group, sender, receiver } = message;
  const chatFilter = group ? { group } : between(sender, receiver);

  if (pinned) {
    // Over the limit: unpin the oldest ones.
    const extra = await Message.find({ ...chatFilter, pinnedAt: { $ne: null } })
      .select("_id")
      .sort({ pinnedAt: -1 })
      .skip(MAX_PINNED)
      .lean();
    if (extra.length) {
      await Message.updateMany({ _id: { $in: extra.map(({ _id }) => _id) } }, { pinnedAt: null });
    }
  }

  // Each person may have hidden different messages, so each gets their own list.
  // `chatId` is the chat as they know it: the group, or the person who pinned.
  const chatId = group ? String(group) : userId;
  await Promise.all(
    (await getAudience(message, userId)).map(async (id) =>
      emitToUsers(req, [id], SOCKET_EVENTS.PINS_CHANGED, {
        chatId,
        pinned: await getPinned(id, chatFilter),
      }),
    ),
  );
  sendResponse(res, { data: { pinned: await getPinned(userId, chatFilter) } });
};

// DELETE /api/messages?contactId=   (contactId: a person's or a group's id)
// Clears the chat for the signed-in user only. Messages sent after `clearedAt` stay.
export const clearChat = async (req, res) => {
  const { userId } = req;
  const { filter } = await resolveChat(userId, req.query.contactId);
  const clearedAt = new Date();
  await Message.updateMany(
    { ...filter, createdAt: { $lte: clearedAt }, deletedFor: { $ne: userId } },
    { $addToSet: { deletedFor: userId } },
  );
  sendResponse(res, { message: "Chat cleared", data: { clearedAt } });
};

// DELETE /api/messages/:id   ?everyone=true
// Without `everyone` the message is only hidden from the signed-in user.
export const deleteMessage = async (req, res) => {
  const { userId } = req;
  const { id } = req.params;

  if (req.query.everyone === "true") {
    const message = await Message.findOneAndUpdate(
      {
        ...(await usableMessage(id, userId)),
        sender: userId,
        createdAt: {
          $gte: new Date(Date.now() - DELETE_FOR_EVERYONE_MINUTES * 60 * 1000),
        },
      },
      {
        text: "",
        formats: [],
        attachments: [],
        attachment: null,
        deleted: true,
        replyTo: null,
        forwarded: false,
        reactions: [],
        starredBy: [],
        pinnedAt: null,
      },
    ).lean();
    if (!message)
      throw ApiError.badRequest(
        `Only your own messages can be deleted for everyone, within ${DELETE_FOR_EVERYONE_MINUTES} minutes of sending`,
      );
    await Promise.all(getAttachments(message).map(({ url }) => removeAttachment(url)));
    emitToUsers(req, await getAudience(message, userId), SOCKET_EVENTS.MESSAGE_DELETED, {
      messageId: id,
    });
  } else {
    const { matchedCount } = await Message.updateOne(await ownMessage(id, userId), {
      $addToSet: { deletedFor: userId },
    });
    if (!matchedCount) throw ApiError.notFound("Message not found");
  }

  sendResponse(res, { message: "Message deleted" });
};
