import mongoose from "mongoose";
import { Server } from "socket.io";
import Group from "../Routes/modules/Group/model.js";
import config from "../config/index.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const SOCKET_EVENTS = {
  NEW_MESSAGE: "message:new",
  MESSAGES_READ: "messages:read",
  MESSAGE_REACTION: "message:reaction",
  MESSAGE_DELETED: "message:deleted",
  ONLINE_USERS: "users:online",
  PINS_CHANGED: "messages:pins",
  GROUP_UPDATED: "group:updated", // { group }: created, changed, or someone was added
  GROUP_REMOVED: "group:removed", // { groupId }: you left or were removed
  TYPING: "typing", // client -> server { to, typing }; server -> client { chatId, from, typing }
};

/**
 * Each connected client passes its access token in the handshake (`auth.token`)
 * and joins a room named after its user id, so the server can emit to a user with
 * `io.to(userId).emit(...)`. The list of online user ids is broadcast
 * whenever someone comes online or goes offline.
 * Typing is only passed on, never stored: the receiver drops it after a few seconds
 * without a refresh, or when the typer goes offline.
 */
export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: config.clientUrls },
  });

  // userId -> number of open connections (tabs / devices)
  const connections = new Map();
  const onlineUserIds = () => [...connections.keys()];

  io.use((socket, next) => {
    try {
      socket.data.userId = verifyAccessToken(socket.handshake.auth?.token);
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    const { userId } = socket.data;

    socket.join(userId);
    const open = connections.get(userId) || 0;
    connections.set(userId, open + 1);
    if (open === 0) io.emit(SOCKET_EVENTS.ONLINE_USERS, onlineUserIds());
    else socket.emit(SOCKET_EVENTS.ONLINE_USERS, onlineUserIds());

    // `to` is a person or a group. `chatId` is the chat as the receivers know it.
    socket.on(SOCKET_EVENTS.TYPING, async (payload) => {
      const { to, typing } = payload ?? {};
      if (typeof to !== "string" || !mongoose.isValidObjectId(to) || to === userId) return;
      const signal = { from: userId, typing: typing === true };
      const group = await Group.findOne({ _id: to, "members.user": userId }).select("members.user");
      if (group) io.to(group.memberIds(userId)).emit(SOCKET_EVENTS.TYPING, { ...signal, chatId: to });
      else io.to(to).emit(SOCKET_EVENTS.TYPING, { ...signal, chatId: userId });
    });

    socket.on("disconnect", () => {
      const remaining = connections.get(userId) - 1;
      if (remaining > 0) {
        connections.set(userId, remaining);
        return;
      }
      connections.delete(userId);
      io.emit(SOCKET_EVENTS.ONLINE_USERS, onlineUserIds());
    });
  });

  return io;
};
