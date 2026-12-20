import { rateLimit } from "express-rate-limit";
import ApiError from "../utils/ApiError.js";

const MINUTE_MS = 60 * 1000;

const createLimiter = (message, options) =>
  rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => next(ApiError.tooManyRequests(message)),
    ...options,
  });

/** Counts failed logins only. */
export const loginLimiter = createLimiter("Too many failed logins. Please try again in 15 minutes.", {
  windowMs: 15 * MINUTE_MS,
  limit: 10,
  skipSuccessfulRequests: true,
});

/** Counts created accounts only, so fixing form errors is never blocked. */
export const registerLimiter = createLimiter("Too many new accounts. Please try again later.", {
  windowMs: 60 * MINUTE_MS,
  limit: 20,
  skipFailedRequests: true,
});

export const usernameCheckLimiter = createLimiter("Too many username checks. Please wait a minute.", {
  windowMs: MINUTE_MS,
  limit: 60,
});
