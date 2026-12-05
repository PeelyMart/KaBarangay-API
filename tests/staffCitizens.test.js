import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/staff.js", () => {
  const MockStaff = jest.fn();
  MockStaff.findById = jest.fn();
  return { default: MockStaff };
});

jest.unstable_mockModule("../src/models/citizen.js", () => {
  const MockCitizen = jest.fn().mockImplementation(() => ({
    save: jest.fn().mockResolvedValue(true),
  }));
  MockCitizen.find = jest.fn();
  MockCitizen.findById = jest.fn();
  return { default: MockCitizen };
});

const mockStaff = (await import("../src/models/staff.js")).default;
const mockCitizen = (await import("../src/models/citizen.js")).default;
const app = (await import("../src/app.js")).default;

const PATH = "/api/c3RhZmY/citizens";

const staffToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4599" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const citizenToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const activeStaff = { _id: "60d5ec49f1b2c8112c8e4599", isActive: true };

const sampleCitizen = {
  _id: "60d5ec49f1b2c8112c8e4567",
  firstName: "Juan",
  lastName: "Cruz",
  email: "juan@example.com",
  isActive: true,
  isVerified: false,
  idPath: "/images/id-juan.png",
  createdAt: new Date("2026-12-01"),
};

describe("Staff Citizen Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe(`GET ${PATH}`, () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app).get(PATH);

      expect(res.statusCode).toBe(401);
    });

    it("should return 403 when caller is not staff", async () => {
      mockStaff.findById.mockResolvedValue(null);

      const res = await request(app)
        .get(PATH)
        .set("Authorization", `Bearer ${citizenToken}`);

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("Unauthorized staff");
    });

    it("should list citizens without exposing passwords", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockCitizen.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([
          { ...sampleCitizen, password: "bcrypt-hash" },
        ]),
      });

      const res = await request(app)
        .get(PATH)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].firstName).toBe("Juan");
      expect(res.body.data[0].password).toBeUndefined();
      expect(res.body.data[0].idPath).toBe("/images/id-juan.png");
    });
  });

  describe(`GET ${PATH}/:id`, () => {
    it("should return one citizen with id image path", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockCitizen.findById.mockResolvedValue({ ...sampleCitizen, password: "hash" });

      const res = await request(app)
        .get(`${PATH}/60d5ec49f1b2c8112c8e4567`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.idPath).toBe("/images/id-juan.png");
      expect(res.body.data.password).toBeUndefined();
    });

    it("should return 404 when citizen does not exist", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockCitizen.findById.mockResolvedValue(null);

      const res = await request(app)
        .get(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe(`PATCH ${PATH}/:id`, () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app)
        .patch(`${PATH}/60d5ec49f1b2c8112c8e4567`)
        .send({ isVerified: true });

      expect(res.statusCode).toBe(401);
    });

    it("should flip verification to true", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        ...sampleCitizen,
        isVerified: false,
        save: jest.fn().mockResolvedValue(true),
      };
      mockCitizen.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${PATH}/60d5ec49f1b2c8112c8e4567`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ isVerified: true });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.isVerified).toBe(true);
    });

    it("should ignore non-updatable fields like email and password", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        ...sampleCitizen,
        email: "juan@example.com",
        password: "hashed",
        save: jest.fn().mockResolvedValue(true),
      };
      mockCitizen.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${PATH}/60d5ec49f1b2c8112c8e4567`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ email: "hacked@evil.com", password: "newpass", isVerified: true });

      expect(res.statusCode).toBe(200);
      expect(mockDoc.email).toBe("juan@example.com");
      expect(mockDoc.password).toBe("hashed");
    });

    it("should return 404 when citizen does not exist", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockCitizen.findById.mockResolvedValue(null);

      const res = await request(app)
        .patch(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ isVerified: true });

      expect(res.statusCode).toBe(404);
    });
  });
});
