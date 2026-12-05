import express from "express";
import { authenticateStaff } from "../middleware/authStaff.js";
import { list, getOne, update } from "../controllers/citizenController.js";

const router = express.Router();

router.get("/", authenticateStaff, list);
router.get("/:id", authenticateStaff, getOne);
router.patch("/:id", authenticateStaff, update);

export default router;
