import Message from "./model.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { assertObjectId } from "../../../utils/validators.js";
import { SOCKET_EVENTS } from "../../../socket/index.js";

// POST /api/messages   { to, text }
export const sendMessage = async (req, res) => {
  const from = req.userId;
  const { to, text } = req.body ?? {};
  assertObjectId(to, "receiver id");
  if (typeof text !== "string" || !text.trim()) throw ApiError.badRequest("Message text is required");

  const message = await Message.create({ sender: from, receiver: to, text });

  // Push to the receiver in real time (no-op if they are offline).
  req.app.get("io")?.to(String(to)).emit(SOCKET_EVENTS.NEW_MESSAGE, message);

  sendResponse(res, { statusCode: 201, message: "Message sent", data: message });
};

// GET /api/messages?contactId=
export const getMessages = async (req, res) => {
  const { userId } = req;
  const { contactId } = req.query;
  assertObjectId(contactId, "contact id");

  const messages = await Message.find({
    $or: [
      { sender: userId, receiver: contactId },
      { sender: contactId, receiver: userId },
    ],
  })
    .select("-__v")
    .sort({ createdAt: 1 })
    .lean();

  sendResponse(res, { data: messages });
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
    { readAt }
  );

  // Tell the original sender, so their ticks update live.
  if (modifiedCount > 0) {
    req.app.get("io")?.to(String(contactId)).emit(SOCKET_EVENTS.MESSAGES_READ, { by: userId, readAt });
  }

  sendResponse(res, { data: { modifiedCount } });
};
