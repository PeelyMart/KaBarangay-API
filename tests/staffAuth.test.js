import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/staff.js", () => {
  const MockStaff = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: "60d5ec49f1b2c8112c8e4599",
    isActive: true,
    comparePassword: jest.fn().mockResolvedValue(true),
    save: jest.fn().mockResolvedValue(true),
  }));
  MockStaff.findOne = jest.fn();
  MockStaff.findById = jest.fn();
  return { default: MockStaff };
});

const mockStaff = (await import("../src/models/staff.js")).default;
const app = (await import("../src/app.js")).default;

const LOGIN_PATH = "/api/c3RhZmY/auth/login";
const REGISTER_PATH = "/api/c3RhZmY/auth/register";

describe("Staff Auth Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe(`POST ${REGISTER_PATH}`, () => {
    it("should return 400 when required fields are missing", async () => {
      const res = await request(app)
        .post(REGISTER_PATH)
        .send({ email: "staff@example.com" });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("required fields");
    });

    it("should return 400 when email is already registered", async () => {
      mockStaff.findOne.mockResolvedValue({ _id: "existing", email: "staff@example.com" });

      const res = await request(app)
        .post(REGISTER_PATH)
        .send({
          firstName: "Maria",
          lastName: "Santos",
          email: "staff@example.com",
          password: "password123",
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("already registered");
    });

    it("should register staff successfully without exposing password", async () => {
      mockStaff.findOne.mockResolvedValue(null);

      const res = await request(app)
        .post(REGISTER_PATH)
        .send({
          firstName: "Maria",
          lastName: "Santos",
          email: "staff@example.com",
          password: "password123",
          position: " Clerk",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe("staff@example.com");
      expect(res.body.data.password).toBeUndefined();
    });
  });

  describe(`POST ${LOGIN_PATH}`, () => {
    it("should return 400 when email or password is missing", async () => {
      const res = await request(app)
        .post(LOGIN_PATH)
        .send({ email: "staff@example.com" });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 401 when staff does not exist", async () => {
      mockStaff.findOne.mockResolvedValue(null);

      const res = await request(app)
        .post(LOGIN_PATH)
        .send({ email: "ghost@example.com", password: "password123" });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toContain("Invalid email or password");
    });

    it("should return 403 when staff account is deactivated", async () => {
      mockStaff.findOne.mockResolvedValue({
        _id: "60d5ec49f1b2c8112c8e4599",
        email: "staff@example.com",
        isActive: false,
        comparePassword: jest.fn().mockResolvedValue(true),
      });

      const res = await request(app)
        .post(LOGIN_PATH)
        .send({ email: "staff@example.com", password: "password123" });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("deactivated");
    });

    it("should return 401 when password does not match", async () => {
      mockStaff.findOne.mockResolvedValue({
        _id: "60d5ec49f1b2c8112c8e4599",
        email: "staff@example.com",
        isActive: true,
        comparePassword: jest.fn().mockResolvedValue(false),
      });

      const res = await request(app)
        .post(LOGIN_PATH)
        .send({ email: "staff@example.com", password: "wrong" });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toContain("Invalid email or password");
    });

    it("should return a token whose id is the staff id", async () => {
      mockStaff.findOne.mockResolvedValue({
        _id: "60d5ec49f1b2c8112c8e4599",
        firstName: "Maria",
        lastName: "Santos",
        email: "staff@example.com",
        position: "Clerk",
        isActive: true,
        comparePassword: jest.fn().mockResolvedValue(true),
      });

      const res = await request(app)
        .post(LOGIN_PATH)
        .send({ email: "staff@example.com", password: "password123" });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.data.email).toBe("staff@example.com");
      expect(res.body.data.password).toBeUndefined();

      const decoded = jwt.decode(res.body.token);
      expect(decoded.id).toBe("60d5ec49f1b2c8112c8e4599");
    });
  });
});
