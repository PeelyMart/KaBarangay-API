import jwt from "jsonwebtoken";
import Staff from "../models/staff.js";

const JWT_SECRET = process.env.JWT_SECRET || "kabarangay_jwt_secret_key_change_in_env";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const fail = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

const generateToken = (staffId) => {
  return jwt.sign({ id: staffId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

const buildStaffView = (staff) => {
  return {
    _id: staff._id,
    firstName: staff.firstName,
    lastName: staff.lastName,
    email: staff.email,
    position: staff.position,
    isActive: staff.isActive,
  };
};

const registerStaff = async ({ firstName, lastName, email, password, position }) => {
  const existingStaff = await Staff.findOne({ email });
  if (existingStaff) {
    fail("Email is already registered", 400);
  }

  const staff = new Staff({
    firstName,
    lastName,
    email,
    password,
    position,
  });

  await staff.save();

  return buildStaffView(staff);
};

const loginStaff = async ({ email, password }) => {
  const staff = await Staff.findOne({ email });
  if (!staff) {
    fail("Invalid email or password", 401);
  }

  if (!staff.isActive) {
    fail("Account is deactivated", 403);
  }

  const isMatch = await staff.comparePassword(password);
  if (!isMatch) {
    fail("Invalid email or password", 401);
  }

  const token = generateToken(staff._id);

  return {
    token,
    staff: buildStaffView(staff),
  };
};

export { registerStaff, loginStaff };
