import { Router } from "express";
import * as userController from "./controller.js";
import { uploadAvatar } from "../../../middlewares/upload.js";

const router = Router();

router.put("/me", userController.updateUser);
router.get("/me/chats", userController.getChats);
router.get("/me/contacts", userController.getUsers);
router.put("/me/avatar", uploadAvatar, userController.updateAvatar);
router.delete("/me/avatar", userController.removeAvatar);
router.put("/me/settings", userController.updateSettings);

export default router;
