import { Router } from "express";
import * as userController from "./controller.js";
import { uploadImage } from "../../../middlewares/upload.js";

const router = Router();

router.put("/me", userController.updateUser);
router.get("/me/chats", userController.getChats);
router.get("/me/contacts", userController.getUsers);
router.put(
  "/me/avatar",
  uploadImage.single("image"),
  userController.updateAvatar,
);
router.put("/me/settings", userController.updateSettings);

export default router;
