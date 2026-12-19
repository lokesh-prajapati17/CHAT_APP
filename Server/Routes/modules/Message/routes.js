import { Router } from "express";
import * as messageController from "./controller.js";

const router = Router();

router.get("/", messageController.getConversation);
router.post("/", messageController.sendMessage);

export default router;
