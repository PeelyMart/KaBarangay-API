import express from "express";
import cors from "cors";
import path from "path";
import authRoutes from "./routes/authRoutes.js";
import documentRequestRoutes from "./routes/documentRequestRoutes.js";
import equipmentRequestRoutes from "./routes/equipmentRequestRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import staffAuthRoutes from "./routes/staffAuthRoutes.js";
import staffComplaintRoutes from "./routes/staffComplaintRoutes.js";
import staffEquipmentRequestRoutes from "./routes/staffEquipmentRequestRoutes.js";
import staffDocumentRequestRoutes from "./routes/staffDocumentRequestRoutes.js";
import staffCitizenRoutes from "./routes/staffCitizenRoutes.js";
import { IMAGE_BIN_DIR } from "./config/storageConfig.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static image bin (locally saved citizen images)
app.use("/images", express.static(path.resolve(process.cwd(), IMAGE_BIN_DIR)));

// Health Check
app.use("/health", (req, res) => {
  res.json({ status: "OK" });
});

// Auth Routes
app.use("/api/auth", authRoutes);

// Document Request Routes
app.use("/api/document-requests", documentRequestRoutes);

// Equipment Request Routes
app.use("/api/equipment-requests", equipmentRequestRoutes);

// Complaint Routes
app.use("/api/complaints", complaintRoutes);

// Announcement Routes (staff POST/PATCH/DELETE obfuscated as base64 of "staff")
app.use("/api/c3RhZmY/announcements", announcementRoutes);

// Staff Auth Routes (login/register under the staff prefix)
app.use("/api/c3RhZmY/auth", staffAuthRoutes);

// Staff Complaint Routes (view-all, update status, delete — staff only)
app.use("/api/c3RhZmY/complaints", staffComplaintRoutes);

// Staff Equipment Request Routes (view-all, update status, delete — staff only)
app.use("/api/c3RhZmY/equipment-requests", staffEquipmentRequestRoutes);

// Staff Document Request Routes (view-all, update status, delete — staff only)
app.use("/api/c3RhZmY/document-requests", staffDocumentRequestRoutes);

// Staff Citizen Routes (view-all, view-one, update verification — staff only)
app.use("/api/c3RhZmY/citizens", staffCitizenRoutes);

export default app;
