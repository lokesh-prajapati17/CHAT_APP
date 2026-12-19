import { io } from "socket.io-client";
import { SOCKET_URL } from "@/config";
import { getAccessToken } from "./session";

const RETRY_DELAY_MS = 5000;

let socket = null;
let socketUserId = null;

/** Returns a socket for the signed-in user, reusing the current one when possible. */
export const connectSocket = (userId) => {
  if (socket && socketUserId === userId) return socket;
  disconnectSocket();

  const created = io(SOCKET_URL, {
    // Runs on every (re)connect, so the token is always fresh.
    auth: (send) =>
      getAccessToken()
        .then((token) => send({ token }))
        .catch(() => send({})),
  });
  // socket.io does not retry by itself after the server refuses a token.
  created.on("connect_error", () => {
    if (created.active) return;
    setTimeout(() => socket === created && created.connect(), RETRY_DELAY_MS);
  });

  socket = created;
  socketUserId = userId;
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
  socketUserId = null;
};
