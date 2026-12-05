import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "kabarangay_jwt_secret_key_change_in_env";

/**
 * Middleware to authenticate requests using JWT
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token missing or invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.citizenId = decoded.id;
    next();
  } catch {
    return res.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
