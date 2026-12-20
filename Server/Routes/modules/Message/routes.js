import { Router } from "express";
import * as messageController from "./controller.js";

const router = Router();

router.get("/", messageController.getMessages);
router.post("/", messageController.sendMessage);
router.put("/read", messageController.readMessages);

export default router;
