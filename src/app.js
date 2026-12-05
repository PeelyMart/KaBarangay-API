import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import documentRequestRoutes from "./routes/documentRequestRoutes.js";
import equipmentRequestRoutes from "./routes/equipmentRequestRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

export default app;
