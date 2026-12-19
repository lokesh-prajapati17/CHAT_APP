import { Server } from "socket.io";
import config from "../config/index.js";

export const SOCKET_EVENTS = {
  NEW_MESSAGE: "message:new",
};

/**
 * Each connected client passes its userId in the handshake (`auth.userId`)
 * and joins a room named after it, so the server can emit to a user with
 * `io.to(userId).emit(...)`.
 */
export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: config.clientUrls },
  });

  io.on("connection", (socket) => {
    const { userId } = socket.handshake.auth || {};
    if (userId) socket.join(String(userId));
  });

  return io;
};
