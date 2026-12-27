import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import config from "../config/index.js";
import ApiError from "../utils/ApiError.js";

// The extension comes from these lists, never from the uploaded file's name.
const IMAGE_EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
const VIDEO_EXTENSIONS = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};
const EXTENSIONS = { ...IMAGE_EXTENSIONS, ...VIDEO_EXTENSIONS };

/** "image", "video", or "file" for everything else, which is only ever downloaded. */
export const getFileKind = ({ mimetype }) => {
  if (Object.hasOwn(IMAGE_EXTENSIONS, mimetype)) return "image";
  return Object.hasOwn(VIDEO_EXTENSIONS, mimetype) ? "video" : "file";
};

/** chats/images, chats/videos or chats/files */
const chatFolder = (kind) => path.join(config.chatsDir, `${kind}s`);

[config.profilesDir, ...["image", "video", "file"].map(chatFolder)].forEach(
  (dir) => fs.mkdirSync(dir, { recursive: true }),
);

/** Saves under a random name, which nobody can guess. */
const storeIn = (getFolder) =>
  multer.diskStorage({
    destination: (_req, file, cb) => cb(null, getFolder(file)),
    filename: (_req, file, cb) =>
      cb(null, `${randomUUID()}${EXTENSIONS[file.mimetype] ?? ""}`),
  });

export const uploadAvatar = multer({
  storage: storeIn(() => config.profilesDir),
  fileFilter: (_req, file, cb) => {
    if (getFileKind(file) === "image") return cb(null, true);
    cb(ApiError.badRequest("Only JPG, PNG, WebP and GIF images are allowed"));
  },
  limits: { fileSize: config.maxAvatarSize },
}).single("image");

export const uploadAttachments = multer({
  storage: storeIn((file) => chatFolder(getFileKind(file))),
  defParamCharset: "utf8", // keeps file names in any language readable
  limits: { fileSize: config.maxAttachmentSize },
}).array("files", config.maxAttachments);
