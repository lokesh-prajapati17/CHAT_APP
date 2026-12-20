import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import config from "./config/index.js";
import routes from "./Routes/index.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const app = express();
app.set("trust proxy", config.trustProxy);

// Allow the client (a different origin) to load uploaded files.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.clientUrls, credentials: true }));
app.use(express.json());
app.use(cookieParser());
if (config.nodeEnv === "development") app.use(morgan("dev"));

// `?name=` downloads under that name. Files that are not images or videos could be
// anything, so they are always sent as a download, never opened as a page here.
const filesDir = path.join(config.chatsDir, "files");
app.use(
  "/uploads/chats",
  express.static(config.chatsDir, {
    setHeaders: (res, filePath) => {
      const { name } = res.req.query;
      if (name || filePath.startsWith(filesDir)) res.attachment(String(name || "file"));
    },
  }),
);
app.use("/uploads", express.static(config.profilesDir));
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
