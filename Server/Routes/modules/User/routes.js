import { Router } from "express";
import * as userController from "./controller.js";
import { uploadImage } from "../../../middlewares/upload.js";

const router = Router();

router.post("/register", userController.register);
router.post("/login", userController.login);

router.get("/:id", userController.getUser);
router.put("/:id", userController.updateUser);
router.get("/:id/chats", userController.getChats);
router.get("/:id/contacts", userController.getUsers);
router.put("/:id/avatar", uploadImage.single("image"), userController.updateAvatar);
router.put("/:id/settings", userController.updateSettings);

export default router;
