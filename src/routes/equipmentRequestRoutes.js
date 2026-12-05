import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  create,
  list,
  listByCitizen,
  update,
  remove,
} from "../controllers/equipmentRequestController.js";

const router = express.Router();

router.post("/", authenticateToken, create);
router.get("/", authenticateToken, list);
router.get("/citizen/:citizenId", authenticateToken, listByCitizen);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;
