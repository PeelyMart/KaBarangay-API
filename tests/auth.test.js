import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

// Mock Citizen model before importing authService
jest.unstable_mockModule("../src/models/citizen.js", () => {
  const MockCitizen = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: "68c6f1e2f8a9b0c1d2e3f4a5",
    isActive: true,
    isVerified: false,
    save: jest.fn().mockResolvedValue(true),
  }));

  MockCitizen.findOne = jest.fn();

  return {
    default: MockCitizen,
  };
});

const mockCitizen = (await import("../src/models/citizen.js")).default;
const { registerCitizen, loginCitizen, generateToken } = await import(
  "../src/services/authService.js"
);
const { register, login } = await import(
  "../src/controllers/authController.js"
);

describe("Auth Unit Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateToken", () => {
    it("should generate a valid JWT containing the citizen id", () => {
      const citizenId = "68c6f1e2f8a9b0c1d2e3f4a5";
      const token = generateToken(citizenId);
      const decoded = jwt.decode(token);
      expect(decoded.id).toBe(citizenId);
    });
  });

  describe("registerCitizen Service", () => {
    it("should throw error if citizen email exists", async () => {
      mockCitizen.findOne.mockResolvedValue({ email: "test@example.com" });

      await expect(
        registerCitizen({
          firstName: "Juan",
          lastName: "Dela Cruz",
          email: "test@example.com",
          password: "password123",
        })
      ).rejects.toThrow("Email is already registered");
    });

    it("should register user and return citizen data", async () => {
      mockCitizen.findOne.mockResolvedValue(null);

      const result = await registerCitizen({
        firstName: "Juan",
        lastName: "Dela Cruz",
        email: "test@example.com",
        password: "password123",
      });

      expect(result.email).toBe("test@example.com");
      expect(result.firstName).toBe("Juan");
      expect(result._id).toBeDefined();
    });
  });

  describe("loginCitizen Service", () => {
    it("should throw error when user not found", async () => {
      mockCitizen.findOne.mockResolvedValue(null);

      await expect(
        loginCitizen({ email: "notfound@example.com", password: "password123" })
      ).rejects.toThrow("Invalid email or password");
    });

    it("should throw error when account is inactive", async () => {
      mockCitizen.findOne.mockResolvedValue({
        _id: "123",
        email: "inactive@example.com",
        isActive: false,
      });

      await expect(
        loginCitizen({ email: "inactive@example.com", password: "password123" })
      ).rejects.toThrow("Account is deactivated");
    });

    it("should return token and citizen info on correct credentials", async () => {
      mockCitizen.findOne.mockResolvedValue({
        _id: "68c6f1e2f8a9b0c1d2e3f4a5",
        firstName: "Juan",
        lastName: "Dela Cruz",
        email: "test@example.com",
        isActive: true,
        isVerified: false,
        comparePassword: jest.fn().mockResolvedValue(true),
      });

      const result = await loginCitizen({
        email: "test@example.com",
        password: "password123",
      });

      expect(result.token).toBeDefined();
      const decoded = jwt.decode(result.token);
      expect(decoded.id).toBe("68c6f1e2f8a9b0c1d2e3f4a5");
      expect(result.citizen.email).toBe("test@example.com");
    });
  });

  describe("authController", () => {
    it("should return 400 on missing registration fields", async () => {
      const req = { body: { email: "juan@example.com" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });

    it("should return 400 on missing login fields", async () => {
      const req = { body: { email: "juan@example.com" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });
  });
});
