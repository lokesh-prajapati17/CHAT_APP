import { Router } from "express";
import requireAuth from "../middlewares/requireAuth.js";
import { authRoutes } from "./modules/Auth/index.js";
import { userRoutes } from "./modules/User/index.js";
import { messageRoutes } from "./modules/Message/index.js";
import { groupRoutes } from "./modules/Group/index.js";

/**
 * Central API router. Every module registers its routes here and the
 * whole router is mounted at /api in app.js.
 */
const router = Router();

router.use("/auth", authRoutes);

// Everything below needs a signed-in user, available as req.userId.
router.use(requireAuth);
router.use("/users", userRoutes);
router.use("/messages", messageRoutes);
router.use("/groups", groupRoutes);

export default router;
