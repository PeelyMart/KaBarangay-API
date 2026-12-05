import { registerCitizen, loginCitizen } from "../services/authService.js";

/**
 * Controller to handle registration
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, idPath } = req.body;

    // Simple & standard validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields: firstName, lastName, email, password",
      });
    }

    const citizen = await registerCitizen({
      firstName,
      lastName,
      email,
      password,
      idPath,
    });

    return res.status(201).json({
      success: true,
      message: "Citizen registered successfully",
      data: citizen,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

/**
 * Controller to handle login
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Simple & standard validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const result = await loginCitizen({ email, password });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: result.token,
      data: result.citizen,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
