import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/citizen.js", () => {
  const MockCitizen = jest.fn();
  MockCitizen.findById = jest.fn();
  return { default: MockCitizen };
});

jest.unstable_mockModule("../src/models/equipmentRequest.js", () => {
  const MockEquipRequest = jest.fn().mockImplementation((data) => ({
    status: "requesting",
    ...data,
    _id: "60d5ec49f1b2c8112c8e4569",
    returnedDate: undefined,
    save: jest.fn().mockResolvedValue(true),
  }));
  MockEquipRequest.find = jest.fn();
  MockEquipRequest.findById = jest.fn();
  MockEquipRequest.findByIdAndDelete = jest.fn();
  return { default: MockEquipRequest };
});

const mockCitizen = (await import("../src/models/citizen.js")).default;
const mockEquipRequest = (await import("../src/models/equipmentRequest.js")).default;
const app = (await import("../src/app.js")).default;

const validToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const activeCitizen = {
  _id: "60d5ec49f1b2c8112c8e4567",
  isActive: true,
  isVerified: true,
  email: "citizen@example.com",
};

describe("Equipment Request Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/equipment-requests", () => {
    it("should return 401 when token is missing", async () => {
      const res = await request(app)
        .post("/api/equipment-requests")
        .send({ nameOfEquipment: "Projector" });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when citizen account is deactivated", async () => {
      mockCitizen.findById.mockResolvedValue({
        ...activeCitizen,
        isActive: false,
      });

      const res = await request(app)
        .post("/api/equipment-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ nameOfEquipment: "Projector" });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("deactivated");
    });

    it("should return 403 when citizen is not verified", async () => {
      mockCitizen.findById.mockResolvedValue({
        ...activeCitizen,
        isVerified: false,
      });

      const res = await request(app)
        .post("/api/equipment-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ nameOfEquipment: "Projector" });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("not verified");
    });

    it("should return 400 when nameOfEquipment is missing", async () => {
      mockCitizen.findById.mockResolvedValue(activeCitizen);

      const res = await request(app)
        .post("/api/equipment-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("nameOfEquipment");
    });

    it("should create equipment request with generated UUID", async () => {
      mockCitizen.findById.mockResolvedValue(activeCitizen);

      const res = await request(app)
        .post("/api/equipment-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ nameOfEquipment: "Projector" });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.uuid).toBeDefined();
      expect(res.body.data.nameOfEquipment).toBe("Projector");
      expect(res.body.data.status).toBe("requesting");
    });
  });

  describe("GET /api/equipment-requests", () => {
    it("should list requests for the authenticated citizen", async () => {
      const sampleList = [
        { uuid: "uuid-1", nameOfEquipment: "Projector" },
        { uuid: "uuid-2", nameOfEquipment: "Sound System" },
      ];
      mockEquipRequest.find.mockResolvedValue(sampleList);

      const res = await request(app)
        .get("/api/equipment-requests")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
    });

    it("should list requests by citizen id from the path", async () => {
      const sampleList = [{ uuid: "uuid-1", nameOfEquipment: "Projector" }];
      mockEquipRequest.find.mockResolvedValue(sampleList);

      const res = await request(app)
        .get("/api/equipment-requests/citizen/60d5ec49f1b2c8112c8e4567")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(mockEquipRequest.find).toHaveBeenCalledWith({
        requestBy: "60d5ec49f1b2c8112c8e4567",
      });
    });

    it("should return an empty list when citizen has no requests", async () => {
      mockEquipRequest.find.mockResolvedValue([]);

      const res = await request(app)
        .get("/api/equipment-requests/citizen/60d5ec49f1b2c8112c8e4567")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });

    it("should return 401 when token is missing on citizen lookup", async () => {
      const res = await request(app).get(
        "/api/equipment-requests/citizen/60d5ec49f1b2c8112c8e4567"
      );

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("PATCH /api/equipment-requests/:id", () => {
    it("should return 404 when request does not exist", async () => {
      mockEquipRequest.findById.mockResolvedValue(null);

      const res = await request(app)
        .patch("/api/equipment-requests/nonexistent")
        .send({ status: "borrowing" });

      expect(res.statusCode).toBe(404);
      expect(res.body.message).toContain("not found");
    });

    it("should update status and processedBy partially", async () => {
      const mockDoc = {
        _id: "equip123",
        status: "requesting",
        processedBy: null,
        returnedDate: undefined,
        save: jest.fn().mockResolvedValue(true),
      };
      mockEquipRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch("/api/equipment-requests/equip123")
        .send({ status: "borrowing", processedBy: "staff456" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.status).toBe("borrowing");
      expect(mockDoc.processedBy).toBe("staff456");
    });

    it("should set returnedDate automatically when status becomes returned", async () => {
      const mockDoc = {
        _id: "equip123",
        status: "borrowing",
        returnedDate: undefined,
        save: jest.fn().mockResolvedValue(true),
      };
      mockEquipRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch("/api/equipment-requests/equip123")
        .send({ status: "returned" });

      expect(res.statusCode).toBe(200);
      expect(mockDoc.returnedDate).toBeInstanceOf(Date);
    });

    it("should ignore non-updatable fields", async () => {
      const mockDoc = {
        _id: "equip123",
        nameOfEquipment: "Projector",
        status: "requesting",
        save: jest.fn().mockResolvedValue(true),
      };
      mockEquipRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch("/api/equipment-requests/equip123")
        .send({ nameOfEquipment: "Hacked", requestBy: "someone-else" });

      expect(res.statusCode).toBe(200);
      expect(mockDoc.nameOfEquipment).toBe("Projector");
    });
  });

  describe("DELETE /api/equipment-requests/:id", () => {
    it("should delete equipment request", async () => {
      mockEquipRequest.findByIdAndDelete.mockResolvedValue({ _id: "equip123" });

      const res = await request(app).delete("/api/equipment-requests/equip123");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 when deleting nonexistent request", async () => {
      mockEquipRequest.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app).delete("/api/equipment-requests/none");

      expect(res.statusCode).toBe(404);
    });
  });
});
