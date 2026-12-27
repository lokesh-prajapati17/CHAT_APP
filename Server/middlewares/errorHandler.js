import fs from "node:fs";
import multer from "multer";
import ApiError from "../utils/ApiError.js";
import config from "../config/index.js";

export const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// Express 5 forwards rejected promises from async handlers here automatically.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  // The request failed, so nothing uses the files it uploaded.
  [req.file, ...(req.files ?? [])].forEach((file) => file && fs.unlink(file.path, () => {}));

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err instanceof ApiError ? err.errors : undefined;

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}`;
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    errors = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    message = Object.values(errors).join(", ");
  } else if (err.code === 11000) {
    statusCode = 409;
    const [field = "value"] = Object.keys(err.keyPattern || {});
    message = `This ${field} is already in use`;
    errors = { [field]: message };
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
  }

  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(config.nodeEnv === "development" && statusCode >= 500 && { stack: err.stack }),
  });
};
