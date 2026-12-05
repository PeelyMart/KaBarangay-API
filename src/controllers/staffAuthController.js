import { registerStaff, loginStaff } from "../services/staffAuthService.js";

const sendSuccess = (res, statusCode, message, data) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const sendError = (res, error) => {
  const statusCode = error.statusCode || 500;
  const message = error.statusCode ? error.message : "Internal server error";
  return res.status(statusCode).json({ success: false, message });
};

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, position } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all required fields: firstName, lastName, email, password",
      });
    }

    const staff = await registerStaff({
      firstName,
      lastName,
      email,
      password,
      position,
    });

    return sendSuccess(res, 201, "Staff registered successfully", staff);
  } catch (error) {
    return sendError(res, error);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const result = await loginStaff({ email, password });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: result.token,
      data: result.staff,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export { register, login };
