import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 8000,
  mongoUrl: process.env.MONGO_URL || "mongodb://localhost:27017/chat_app",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim()),
  uploadsDir: path.join(rootDir, "uploads"),
  maxUploadSize: 5 * 1024 * 1024, // 5 MB
};

export default config;
