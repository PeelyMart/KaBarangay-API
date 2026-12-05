import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  create,
  list,
  update,
  remove,
} from "../controllers/equipmentRequestController.js";

const router = express.Router();

router.post("/", authenticateToken, create);
router.get("/", authenticateToken, list);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;
