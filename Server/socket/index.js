import { Server } from "socket.io";
import config from "../config/index.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const SOCKET_EVENTS = {
  NEW_MESSAGE: "message:new",
  MESSAGES_READ: "messages:read",
  MESSAGE_REACTION: "message:reaction",
  MESSAGE_DELETED: "message:deleted",
  ONLINE_USERS: "users:online",
};

/**
 * Each connected client passes its access token in the handshake (`auth.token`)
 * and joins a room named after its user id, so the server can emit to a user with
 * `io.to(userId).emit(...)`. The list of online user ids is broadcast
 * whenever someone comes online or goes offline.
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
