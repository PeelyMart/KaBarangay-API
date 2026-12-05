import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/citizen.js", () => {
  const MockCitizen = jest.fn();
  MockCitizen.findById = jest.fn();
  return { default: MockCitizen };
});

jest.unstable_mockModule("../src/models/complaint.js", () => {
  const MockComplaint = jest.fn().mockImplementation((data) => ({
    status: "open",
    ...data,
    _id: "60d5ec49f1b2c8112c8e4570",
    save: jest.fn().mockResolvedValue(true),
  }));
  MockComplaint.find = jest.fn();
  MockComplaint.findById = jest.fn();
  MockComplaint.findByIdAndDelete = jest.fn();
  return { default: MockComplaint };
});

const mockCitizen = (await import("../src/models/citizen.js")).default;
const mockComplaint = (await import("../src/models/complaint.js")).default;
const app = (await import("../src/app.js")).default;

const validToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const verifiedCitizen = {
  _id: "60d5ec49f1b2c8112c8e4567",
  isActive: true,
  isVerified: true,
  email: "citizen@example.com",
};

describe("Complaint Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/complaints", () => {
    it("should return 401 when token is missing", async () => {
      const res = await request(app)
        .post("/api/complaints")
        .send({ complaintType: "Noise", description: "Loud music at night" });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when citizen is not verified", async () => {
      mockCitizen.findById.mockResolvedValue({
        ...verifiedCitizen,
        isVerified: false,
      });

      const res = await request(app)
        .post("/api/complaints")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ complaintType: "Noise", description: "Loud music at night" });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("not verified");
    });

    it("should return 400 when complaintType is missing", async () => {
      mockCitizen.findById.mockResolvedValue(verifiedCitizen);

      const res = await request(app)
        .post("/api/complaints")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ description: "Loud music at night" });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("complaintType");
    });

    it("should return 400 when description is missing", async () => {
      mockCitizen.findById.mockResolvedValue(verifiedCitizen);

      const res = await request(app)
        .post("/api/complaints")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ complaintType: "Noise" });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("description");
    });

    it("should create complaint with generated UUID and citizen email", async () => {
      mockCitizen.findById.mockResolvedValue(verifiedCitizen);

      const res = await request(app)
        .post("/api/complaints")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          complaintType: "Noise",
          description: "Loud music at night",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.uuid).toBeDefined();
      expect(res.body.data.complaintType).toBe("Noise");
      expect(res.body.data.email).toBe("citizen@example.com");
      expect(res.body.data.status).toBe("open");
    });
  });

  describe("GET /api/complaints", () => {
    it("should list complaints for the authenticated citizen", async () => {
      const sampleList = [
        { uuid: "uuid-1", complaintType: "Noise" },
        { uuid: "uuid-2", complaintType: "Stray Animals" },
      ];
      mockComplaint.find.mockResolvedValue(sampleList);

      const res = await request(app)
        .get("/api/complaints")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("PATCH /api/complaints/:id", () => {
    it("should return 404 when complaint does not exist", async () => {
      mockComplaint.findById.mockResolvedValue(null);

      const res = await request(app)
        .patch("/api/complaints/nonexistent")
        .send({ status: "processing" });

      expect(res.statusCode).toBe(404);
      expect(res.body.message).toContain("not found");
    });

    it("should update status and processedBy partially", async () => {
      const mockDoc = {
        _id: "complaint123",
        status: "open",
        processedBy: null,
        save: jest.fn().mockResolvedValue(true),
      };
      mockComplaint.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch("/api/complaints/complaint123")
        .send({ status: "processing", processedBy: "staff456" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.status).toBe("processing");
      expect(mockDoc.processedBy).toBe("staff456");
    });

    it("should ignore non-updatable fields", async () => {
      const mockDoc = {
        _id: "complaint123",
        complaintType: "Noise",
        requestBy: "original-citizen",
        save: jest.fn().mockResolvedValue(true),
      };
      mockComplaint.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch("/api/complaints/complaint123")
        .send({ complaintType: "Hacked", requestBy: "someone-else" });

      expect(res.statusCode).toBe(200);
      expect(mockDoc.complaintType).toBe("Noise");
      expect(mockDoc.requestBy).toBe("original-citizen");
    });
  });

  describe("DELETE /api/complaints/:id", () => {
    it("should delete complaint", async () => {
      mockComplaint.findByIdAndDelete.mockResolvedValue({ _id: "complaint123" });

      const res = await request(app).delete("/api/complaints/complaint123");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 when deleting nonexistent complaint", async () => {
      mockComplaint.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app).delete("/api/complaints/none");

      expect(res.statusCode).toBe(404);
    });
  });
});
