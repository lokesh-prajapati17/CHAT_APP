import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import Message from "./model.js";
import config from "../../../config/index.js";
import { getFileKind } from "../../../middlewares/upload.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { assertObjectId } from "../../../utils/validators.js";
import { SOCKET_EVENTS } from "../../../socket/index.js";

const MAX_FORWARD_CHATS = 5;
const CHATS_URL_PREFIX = "/uploads/chats/";
const DELETE_FOR_EVERYONE_MINUTES = 5;
const EMOJI = /^\p{RGI_Emoji}$/v;
const QUOTE = { path: "replyTo", select: "sender text attachment deleted" };

/** Pushes to a user in real time (no-op if they are offline). */
const emitTo = (req, userId, event, payload) =>
  req.app.get("io")?.to(String(userId)).emit(event, payload);

/** Filter for the conversation of two people. */
const between = (a, b) => ({
  $or: [
    { sender: a, receiver: b },
    { sender: b, receiver: a },
  ],
});

/** Filter for one message, only if the signed-in user sent or received it. */
const ownMessage = (id, userId) => {
  assertObjectId(id, "message id");
  return { _id: id, $or: [{ sender: userId }, { receiver: userId }] };
};

/** Filter for messages the user has not deleted, for themselves or for everyone. */
const notDeleted = (userId) => ({
  deleted: { $ne: true },
  deletedFor: { $ne: userId },
});

/** Like `ownMessage`, but only if it can still be used (reacted to, starred, forwarded). */
const usableMessage = (id, userId) => ({
  ...ownMessage(id, userId),
  ...notDeleted(userId),
});

/** What a message stores about its uploaded file. */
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
  if (await Message.exists({ "attachment.url": url })) return;
  const filePath = path.join(config.chatsDir, url.slice(CHATS_URL_PREFIX.length));
  await fs.unlink(filePath).catch(() => {});
};

// POST /api/messages   { to, text, formats?, replyTo? }
// With a file it is multipart/form-data (field: "file"), and text is optional.
export const sendMessage = async (req, res) => {
  const from = req.userId;
  const { to, text = "", formats, replyTo } = req.body ?? {};
  assertObjectId(to, "receiver id");
  if (replyTo) {
    assertObjectId(replyTo, "reply message id");
    const inThisChat = await Message.exists({
      _id: replyTo,
      ...between(from, to),
      ...notDeleted(from),
    });
    if (!inThisChat)
      throw ApiError.badRequest("You can only reply to a message in this chat");
  }

  const message = await Message.create({
    sender: from,
    receiver: to,
    text,
    formats,
    attachment: req.file && toAttachment(req.file),
    replyTo,
  });
  await message.populate(QUOTE);
  emitTo(req, to, SOCKET_EVENTS.NEW_MESSAGE, message);

  sendResponse(res, {
    statusCode: 201,
    message: "Message sent",
    data: message,
  });
};

// POST /api/messages/forward   { messageId, to: [userId] }
// Returns the new messages, one per person.
export const forwardMessage = async (req, res) => {
  const { messageId, to } = req.body ?? {};
  const receivers = Array.isArray(to) ? [...new Set(to)] : [];
  if (!receivers.length || receivers.length > MAX_FORWARD_CHATS) {
    throw ApiError.badRequest(`Choose 1 to ${MAX_FORWARD_CHATS} people`);
  }
  receivers.forEach((id) => assertObjectId(id, "receiver id"));

  const original = await Message.findOne(usableMessage(messageId, req.userId))
    .select("text formats attachment")
    .lean();
  if (!original) throw ApiError.notFound("Message not found");

  const messages = await Message.insertMany(
    receivers.map((receiver) => ({
      sender: req.userId,
      receiver,
      text: original.text,
      formats: original.formats,
      attachment: original.attachment,
      forwarded: true,
    })),
  );
  messages.forEach((message) =>
    emitTo(req, message.receiver, SOCKET_EVENTS.NEW_MESSAGE, message),
  );

  sendResponse(res, {
    statusCode: 201,
    message: "Message forwarded",
    data: messages,
  });
};

// GET /api/messages?contactId=
export const getMessages = async (req, res) => {
  const { userId } = req;
  const { contactId } = req.query;
  assertObjectId(contactId, "contact id");

  const messages = await Message.find({
    ...between(userId, contactId),
    deletedFor: { $ne: userId },
  })
    .select("-__v -deletedFor")
    .sort({ createdAt: 1 })
    .populate(QUOTE)
    .lean();

  const data = messages.map(({ starredBy = [], ...message }) => ({
    ...message,
    starred: starredBy.some((id) => String(id) === userId),
  }));
  sendResponse(res, { data });
};

// PUT /api/messages/read   { contactId }
// Marks everything contactId sent to the signed-in user as read.
export const readMessages = async (req, res) => {
  const { userId } = req;
  const { contactId } = req.body ?? {};
  assertObjectId(contactId, "contact id");

  const readAt = new Date();
  const { modifiedCount } = await Message.updateMany(
    { sender: contactId, receiver: userId, readAt: null },
    { readAt },
  );

  // Tell the original sender, so their ticks update live.
  if (modifiedCount > 0)
    emitTo(req, contactId, SOCKET_EVENTS.MESSAGES_READ, { by: userId, readAt });

  sendResponse(res, { data: { modifiedCount } });
};

// PUT /api/messages/:id/reaction   { emoji }   (null removes it)
export const reactToMessage = async (req, res) => {
  const { userId } = req;
  const emoji = req.body?.emoji ?? null;
  if (emoji !== null && (typeof emoji !== "string" || !EMOJI.test(emoji)))
    throw ApiError.badRequest("Choose an emoji");

  // One atomic step, so both people can react at the same moment.
  const user = new mongoose.Types.ObjectId(userId);
  const others = {
    $filter: {
      input: { $ifNull: ["$reactions", []] },
      cond: { $ne: ["$$this.user", user] },
    },
  };
  const message = await Message.findOneAndUpdate(
    usableMessage(req.params.id, userId),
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

  const { _id: messageId, sender, receiver, reactions } = message;
  const data = { messageId, reactions };
  emitTo(
    req,
    String(sender) === userId ? receiver : sender,
    SOCKET_EVENTS.MESSAGE_REACTION,
    data,
  );

  sendResponse(res, { data });
};

// PUT /api/messages/:id/star   { starred }
export const starMessage = async (req, res) => {
  const { starred } = req.body ?? {};
  if (typeof starred !== "boolean")
    throw ApiError.badRequest("starred must be true or false");

  const { matchedCount } = await Message.updateOne(
    usableMessage(req.params.id, req.userId),
    {
      [starred ? "$addToSet" : "$pull"]: { starredBy: req.userId },
    },
  );
  if (!matchedCount) throw ApiError.notFound("Message not found");

  sendResponse(res, { data: { messageId: req.params.id, starred } });
};

// DELETE /api/messages/:id   ?everyone=true
// Without `everyone` the message is only hidden from the signed-in user.
export const deleteMessage = async (req, res) => {
  const { userId } = req;
  const { id } = req.params;

  if (req.query.everyone === "true") {
    const message = await Message.findOneAndUpdate(
      {
        ...usableMessage(id, userId),
        sender: userId,
        createdAt: {
          $gte: new Date(Date.now() - DELETE_FOR_EVERYONE_MINUTES * 60 * 1000),
        },
      },
      {
        text: "",
        formats: [],
        attachment: null,
        deleted: true,
        replyTo: null,
        forwarded: false,
        reactions: [],
        starredBy: [],
      },
    ).lean();
    if (!message)
      throw ApiError.badRequest(
        `Only your own messages can be deleted for everyone, within ${DELETE_FOR_EVERYONE_MINUTES} minutes of sending`,
      );
    if (message.attachment) await removeAttachment(message.attachment.url);
    emitTo(req, message.receiver, SOCKET_EVENTS.MESSAGE_DELETED, {
      messageId: id,
    });
  } else {
    const { matchedCount } = await Message.updateOne(ownMessage(id, userId), {
      $addToSet: { deletedFor: userId },
    });
    if (!matchedCount) throw ApiError.notFound("Message not found");
  }

  sendResponse(res, { message: "Message deleted" });
};
