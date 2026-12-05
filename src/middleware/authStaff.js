import jwt from "jsonwebtoken";
import Staff from "../models/staff.js";

const JWT_SECRET = process.env.JWT_SECRET || "kabarangay_jwt_secret_key_change_in_env";

export const authenticateStaff = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ success: false, message: "Staff token missing" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Verify staff exists in DB
    const staff = await Staff.findById(decoded.id);
    if (!staff || !staff.isActive) {
      return res.status(403).json({ success: false, message: "Unauthorized staff" });
    }
    req.staffId = decoded.id;
    next();
  } catch {
    return res.status(403).json({ success: false, message: "Invalid staff token" });
  }
};
