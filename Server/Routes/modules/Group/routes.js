import { Router } from "express";
import * as groupController from "./controller.js";
import { uploadAvatar } from "../../../middlewares/upload.js";

const router = Router();

router.post("/", uploadAvatar, groupController.createGroup);
router.put("/:id", groupController.updateGroup);
router.put("/:id/avatar", uploadAvatar, groupController.updateGroupAvatar);
router.delete("/:id/avatar", groupController.removeGroupAvatar);
router.post("/:id/members", groupController.addMembers);
router.put("/:id/members/:userId", groupController.setMemberRole);
router.delete("/:id/members/:userId", groupController.removeMember);

export default router;
