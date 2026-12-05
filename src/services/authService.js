import jwt from "jsonwebtoken";
import Citizen from "../models/citizen.js";

const JWT_SECRET = process.env.JWT_SECRET || "kabarangay_jwt_secret_key_change_in_env";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

/**
 * Generate JWT token embedding the citizen's ID
 * @param {string|ObjectId} citizenId
 * @returns {string} JWT Token
 */
export const generateToken = (citizenId) => {
  return jwt.sign({ id: citizenId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

/**
 * Service to handle citizen registration
 */
export const registerCitizen = async (citizenData) => {
  const { firstName, lastName, email, password, idPath } = citizenData;

  // Check if citizen already exists
  const existingCitizen = await Citizen.findOne({ email });
  if (existingCitizen) {
    const error = new Error("Email is already registered");
    error.statusCode = 400;
    throw error;
  }

  // Create new citizen
  const citizen = new Citizen({
    firstName,
    lastName,
    email,
    password,
    idPath,
  });

  await citizen.save();

  return {
    _id: citizen._id,
    firstName: citizen.firstName,
    lastName: citizen.lastName,
    email: citizen.email,
    isActive: citizen.isActive,
    isVerified: citizen.isVerified,
  };
};

/**
 * Service to handle citizen login
 */
export const loginCitizen = async ({ email, password }) => {
  // Find citizen by email
  const citizen = await Citizen.findOne({ email });
  if (!citizen) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Check account status
  if (!citizen.isActive) {
    const error = new Error("Account is deactivated");
    error.statusCode = 403;
    throw error;
  }

  // Verify password
  const isMatch = await citizen.comparePassword(password);
  if (!isMatch) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Generate JWT token containing the citizen's ID
  const token = generateToken(citizen._id);

  return {
    token,
    citizen: {
      _id: citizen._id,
      firstName: citizen.firstName,
      lastName: citizen.lastName,
      email: citizen.email,
      isActive: citizen.isActive,
      isVerified: citizen.isVerified,
    },
  };
};
