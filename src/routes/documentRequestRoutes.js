import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  create,
  list,
  listByCitizen,
  update,
  remove,
} from "../controllers/documentRequestController.js";

const router = express.Router();

router.post("/", authenticateToken, upload.single("receipt"), create);
router.get("/", authenticateToken, list);
router.get("/citizen/:citizenId", authenticateToken, listByCitizen);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;
