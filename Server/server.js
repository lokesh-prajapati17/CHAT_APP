import http from "node:http";
import app from "./app.js";
import config from "./config/index.js";
import connectDB from "./config/db.js";
import { initSocket } from "./socket/index.js";

const listen = (server, port) =>
  new Promise((resolve, reject) => {
    server.once("error", (error) => {
      if (error.code === "EADDRINUSE") {
        error.message =
          `Port ${port} is already in use. Set a different PORT in .env ` +
          "(on macOS, port 5000/7000 is used by AirPlay Receiver).";
      }
      reject(error);
    });
    server.listen(port, resolve);
  });

// Node allows 5 minutes per request, too short for several large files on a slow connection.
const REQUEST_TIMEOUT_MS = 30 * 60 * 1000;

const start = async () => {
  await connectDB();

  const httpServer = http.createServer({ requestTimeout: REQUEST_TIMEOUT_MS }, app);
  const io = initSocket(httpServer);
  app.set("io", io); // controllers emit via req.app.get("io")

  await listen(httpServer, config.port);
  console.log(`Server is running on http://localhost:${config.port}`);
};

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
