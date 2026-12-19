import { Router } from "express";
import * as authController from "./controller.js";
import { loginLimiter, registerLimiter, usernameCheckLimiter } from "../../../middlewares/rateLimiters.js";

const router = Router();

router.post("/register", registerLimiter, authController.register);
router.post("/login", loginLimiter, authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.get("/username-available", usernameCheckLimiter, authController.checkUsername);

export default router;
