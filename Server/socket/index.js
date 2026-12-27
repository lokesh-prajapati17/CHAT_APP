import mongoose from "mongoose";
import { Server } from "socket.io";
import config from "../config/index.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const SOCKET_EVENTS = {
  NEW_MESSAGE: "message:new",
  MESSAGES_READ: "messages:read",
  MESSAGE_REACTION: "message:reaction",
  MESSAGE_DELETED: "message:deleted",
  ONLINE_USERS: "users:online",
  PINS_CHANGED: "messages:pins",
  TYPING: "typing", // client -> server { to, typing }; server -> client { from, typing }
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

    socket.on(SOCKET_EVENTS.TYPING, (payload) => {
      const { to, typing } = payload ?? {};
      if (typeof to !== "string" || !mongoose.isValidObjectId(to) || to === userId) return;
      io.to(to).emit(SOCKET_EVENTS.TYPING, { from: userId, typing: typing === true });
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
