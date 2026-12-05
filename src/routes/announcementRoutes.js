import express from "express";
import { authenticateStaff } from "../middleware/authStaff.js";
import {
  create,
  list,
  update,
  remove,
} from "../controllers/announcementController.js";

const router = express.Router();

router.post("/", authenticateStaff, create);
router.get("/", list);
router.patch("/:id", authenticateStaff, update);
router.delete("/:id", authenticateStaff, remove);

export default router;
