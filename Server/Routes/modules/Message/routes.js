import { Router } from "express";
import { uploadAttachments } from "../../../middlewares/upload.js";
import * as messageController from "./controller.js";

const router = Router();

router.get("/", messageController.getMessages);
router.post("/", uploadAttachments, messageController.sendMessage);
router.post("/forward", messageController.forwardMessage);
router.put("/read", messageController.readMessages);
router.put("/:id/reaction", messageController.reactToMessage);
router.put("/:id/star", messageController.starMessage);
router.put("/:id/pin", messageController.pinMessage);
router.delete("/", messageController.clearChat);
router.delete("/:id", messageController.deleteMessage);

export default router;
