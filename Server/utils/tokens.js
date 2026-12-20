import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import config from "../config/index.js";
import ApiError from "./ApiError.js";

const { jwtSecret, accessTokenSeconds } = config.auth;

/** Short-lived token sent with every API call and socket connection. */
export const createAccessToken = (userId) =>
  jwt.sign({}, jwtSecret, {
    subject: String(userId),
    expiresIn: accessTokenSeconds,
    algorithm: "HS256",
  });

/** Returns the user id, or throws a 401. */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, jwtSecret, { algorithms: ["HS256"] }).sub;
  } catch {
    throw ApiError.unauthorized("Please sign in");
  }
};

export const createRefreshToken = () =>
  crypto.randomBytes(32).toString("base64url");

/** Only the hash is stored, so a leaked database cannot be used to sign in. */
export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
