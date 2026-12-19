import fs from "node:fs";
import multer from "multer";
import config from "../config/index.js";
import ApiError from "../utils/ApiError.js";

// The extension comes from this list, never from the uploaded file's name.
const IMAGE_EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

fs.mkdirSync(config.uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadsDir),
  filename: (_req, file, cb) => {
    const ext = IMAGE_EXTENSIONS[file.mimetype];
    cb(null, `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const imageFilter = (_req, file, cb) => {
  if (Object.hasOwn(IMAGE_EXTENSIONS, file.mimetype)) return cb(null, true);
  cb(ApiError.badRequest("Only JPG, PNG, WebP and GIF images are allowed"));
};

export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: config.maxUploadSize },
});
