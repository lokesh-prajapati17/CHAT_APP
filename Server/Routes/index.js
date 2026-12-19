import { Router } from "express";
import { userRoutes } from "./modules/User/index.js";
import { messageRoutes } from "./modules/Message/index.js";

/**
 * Central API router. Every module registers its routes here and the
 * whole router is mounted at /api in app.js.
 */
const router = Router();

router.use("/users", userRoutes);
router.use("/messages", messageRoutes);

export default router;
