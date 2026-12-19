import bcrypt from "bcryptjs";
import Session from "./model.js";
import { User } from "../User/index.js";
import { IGNORE_CASE } from "../User/model.js";
import { validateUserFields } from "../User/validation.js";
import config from "../../../config/index.js";
import ApiError from "../../../utils/ApiError.js";
import sendResponse from "../../../utils/sendResponse.js";
import { createAccessToken, createRefreshToken, hashToken } from "../../../utils/tokens.js";

const REFRESH_COOKIE = "refreshToken";
const { accessTokenSeconds, cookie, rememberedSessionMs, sessionMs } = config.auth;

const getLifetime = (remember) => (remember ? rememberedSessionMs : sessionMs);

/** Without maxAge the browser drops the cookie when it closes. */
const setRefreshCookie = (res, token, remember) =>
  res.cookie(REFRESH_COOKIE, token, { ...cookie, ...(remember && { maxAge: rememberedSessionMs }) });

const getTokenHash = (req) => {
  const token = req.cookies[REFRESH_COOKIE];
  return typeof token === "string" ? hashToken(token) : null;
};

const toAuthData = (user) => ({
  user,
  accessToken: createAccessToken(user._id),
  expiresIn: accessTokenSeconds,
});

/** Signs this browser in as `user`, replacing whoever was signed in before. */
const startSession = async (req, res, user, remember) => {
  const previous = getTokenHash(req);
  if (previous) await Session.deleteOne({ tokenHash: previous });

  const token = createRefreshToken();
  await Session.create({
    user: user._id,
    tokenHash: hashToken(token),
    remember,
    expiresAt: new Date(Date.now() + getLifetime(remember)),
  });
  setRefreshCookie(res, token, remember);
  return toAuthData(user);
};

// POST /api/auth/register   { fullName, username, email, password }
export const register = async (req, res) => {
  const { password, ...details } = validateUserFields(req.body, ["fullName", "username", "email", "password"]);

  // Checked together, so the form can show both problems at once.
  const [usernameTaken, emailTaken] = await Promise.all([
    User.exists({ username: details.username }).collation(IGNORE_CASE),
    User.exists({ email: details.email }),
  ]);
  if (usernameTaken || emailTaken) {
    const errors = {
      ...(usernameTaken && { username: "This username is already in use" }),
      ...(emailTaken && { email: "This email is already in use" }),
    };
    throw new ApiError(409, Object.values(errors).join(", "), errors);
  }

  const user = await User.create({ ...details, password: await bcrypt.hash(password, 10) });
  const data = await startSession(req, res, user, true);
  sendResponse(res, { statusCode: 201, message: "Registered successfully", data });
};

// POST /api/auth/login   { identifier, password, remember? }   identifier: username or email
export const login = async (req, res) => {
  const { identifier, password, remember } = req.body ?? {};
  if (typeof identifier !== "string" || typeof password !== "string" || !identifier.trim() || !password) {
    throw ApiError.badRequest("Username or email and password are required");
  }

  const user = await User.findByLogin(identifier).select("+password");
  const isValid = user && (await bcrypt.compare(password, user.password));
  if (!isValid) throw ApiError.unauthorized("Incorrect username/email or password");

  const data = await startSession(req, res, user, remember === true);
  sendResponse(res, { message: "Login successful", data });
};

// POST /api/auth/refresh
// Swaps the cookie for a new access token and keeps the session alive.
export const refresh = async (req, res) => {
  const tokenHash = getTokenHash(req);
  const session = tokenHash && (await Session.findOne({ tokenHash, expiresAt: { $gt: new Date() } }));
  const user = session && (await User.findById(session.user));
  if (!user) {
    res.clearCookie(REFRESH_COOKIE, cookie);
    throw ApiError.unauthorized("Your session has ended. Please sign in again.");
  }

  // updateOne, not save: signing out in another tab must not be undone here.
  const expiresAt = new Date(Date.now() + getLifetime(session.remember));
  await Session.updateOne({ _id: session._id }, { expiresAt });
  setRefreshCookie(res, req.cookies[REFRESH_COOKIE], session.remember);

  sendResponse(res, { data: toAuthData(user) });
};

// POST /api/auth/logout
export const logout = async (req, res) => {
  const tokenHash = getTokenHash(req);
  if (tokenHash) await Session.deleteOne({ tokenHash });
  res.clearCookie(REFRESH_COOKIE, cookie);
  sendResponse(res, { message: "Signed out" });
};

// GET /api/auth/username-available?username=
export const checkUsername = async (req, res) => {
  const { username } = validateUserFields(req.query, ["username"]);
  const taken = await User.exists({ username }).collation(IGNORE_CASE);
  sendResponse(res, { data: { available: !taken } });
};
