import { io } from "socket.io-client";
import { SOCKET_URL } from "@/config";

let socket = null;

/** Returns a socket for `userId`, reusing the current one when possible. */
export const connectSocket = (userId) => {
  if (socket && socket.auth?.userId === userId) return socket;
  socket?.disconnect();
  socket = io(SOCKET_URL, { auth: { userId } });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
