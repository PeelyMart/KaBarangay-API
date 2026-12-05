import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import documentRequestRoutes from "./routes/documentRequestRoutes.js";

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

export default app;
