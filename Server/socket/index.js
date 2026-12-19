import { Server } from "socket.io";
import config from "../config/index.js";

export const SOCKET_EVENTS = {
  NEW_MESSAGE: "message:new",
  MESSAGES_READ: "messages:read",
  ONLINE_USERS: "users:online",
};

/**
 * Each connected client passes its userId in the handshake (`auth.userId`)
 * and joins a room named after it, so the server can emit to a user with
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

  io.on("connection", (socket) => {
    const { userId: rawUserId } = socket.handshake.auth || {};
    if (!rawUserId) return;
    const userId = String(rawUserId);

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
