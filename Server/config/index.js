import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing. Add it to Server/.env (create one with: openssl rand -hex 32)");
}

const uploadsDir = path.join(rootDir, "../Uploads-Images");
const DAY_MS = 24 * 60 * 60 * 1000;
const nodeEnv = process.env.NODE_ENV || "development";
const sameSite = process.env.COOKIE_SAME_SITE || "lax";

const config = {
  nodeEnv,
  port: Number(process.env.PORT) || 8000,
  mongoUrl: process.env.MONGO_URL || "mongodb://localhost:27017/chat_app",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim()),
  profilesDir: path.join(uploadsDir, "profiles"), // served at /uploads
  chatsDir: path.join(uploadsDir, "chats"), // images/, videos/ and files/, served at /uploads/chats
  maxAvatarSize: 5 * 1024 * 1024, // 5 MB
  maxAttachmentSize: 50 * 1024 * 1024, // 50 MB
  maxAttachments: 10, // per message
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    accessTokenSeconds: 15 * 60,
    // How long a login lasts without being used
    sessionMs: DAY_MS,
    rememberedSessionMs: 30 * DAY_MS,
    cookie: {
      httpOnly: true,
      sameSite,
      secure: nodeEnv === "production" || sameSite === "none",
      path: "/api/auth",
    },
  },
};

export default config;
