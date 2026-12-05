import express from "express";
import { authenticateStaff } from "../middleware/authStaff.js";
import {
  list,
  create,
  update,
  remove,
} from "../controllers/hotlineController.js";

const router = express.Router();

router.get("/", list);
router.post("/", authenticateStaff, create);
router.patch("/:id", authenticateStaff, update);
router.delete("/:id", authenticateStaff, remove);

export default router;