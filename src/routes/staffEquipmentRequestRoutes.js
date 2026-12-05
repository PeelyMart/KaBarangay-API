import express from "express";
import { authenticateStaff } from "../middleware/authStaff.js";
import {
  listAll,
  update,
  remove,
} from "../controllers/equipmentRequestController.js";

const router = express.Router();

router.get("/", authenticateStaff, listAll);
router.patch("/:id", authenticateStaff, update);
router.delete("/:id", authenticateStaff, remove);

export default router;
