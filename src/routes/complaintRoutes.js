import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  create,
  list,
  update,
  remove,
} from "../controllers/complaintController.js";

const router = express.Router();

const uploadComplaintImages = (req, res, next) => {
  upload.array("images", 5)(req, res, (err) => {
    if (!err) return next();

    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Each image must be 5 MB or smaller",
      });
    }

    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        success: false,
        message: "Maximum of 5 images allowed",
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message || "Invalid image upload",
    });
  });
};

router.post("/", authenticateToken, uploadComplaintImages, create);
router.get("/", authenticateToken, list);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;