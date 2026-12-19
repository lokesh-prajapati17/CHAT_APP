import Message from "./model.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { assertObjectId } from "../../../utils/validators.js";
import { SOCKET_EVENTS } from "../../../socket/index.js";

// POST /api/messages   { from, to, text }
export const sendMessage = async (req, res) => {
  const { from, to, text } = req.body;
  assertObjectId(from, "sender id");
  assertObjectId(to, "receiver id");
  if (!text?.trim()) throw ApiError.badRequest("Message text is required");

  const message = await Message.create({ sender: from, receiver: to, text });

  // Push to the receiver in real time (no-op if they are offline).
  req.app.get("io")?.to(String(to)).emit(SOCKET_EVENTS.NEW_MESSAGE, message);

  sendResponse(res, { statusCode: 201, message: "Message sent", data: message });
};

// GET /api/messages?from=&to=
export const getConversation = async (req, res) => {
  const { from, to } = req.query;
  assertObjectId(from, "sender id");
  assertObjectId(to, "receiver id");

  const messages = await Message.find({
    $or: [
      { sender: from, receiver: to },
      { sender: to, receiver: from },
    ],
  }).sort({ createdAt: 1 });

  sendResponse(res, { data: messages });
};
