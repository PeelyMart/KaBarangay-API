import express from "express";
import {
  list,
  create,
  update,
  remove,
} from "../controllers/hotlineController.js";

const router = express.Router();

router.get("/", list);
router.post("/", create);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;