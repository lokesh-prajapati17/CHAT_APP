import { verifyAccessToken } from "../utils/tokens.js";

/** Sets req.userId from the "Authorization: Bearer <token>" header, or answers 401. */
const requireAuth = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  req.userId = verifyAccessToken(scheme === "Bearer" ? token : undefined);
  next();
};

export default requireAuth;
