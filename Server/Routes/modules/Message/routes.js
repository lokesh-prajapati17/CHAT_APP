import { Router } from "express";
import * as messageController from "./controller.js";

const router = Router();

router.get("/", messageController.getConversation);
router.post("/", messageController.sendMessage);
router.put("/read", messageController.markConversationRead);

export default router;
