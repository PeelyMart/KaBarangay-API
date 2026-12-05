import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/citizen.js", () => {
  const MockCitizen = jest.fn();
  MockCitizen.findById = jest.fn();
  return { default: MockCitizen };
});

jest.unstable_mockModule("../src/models/documentRequest.js", () => {
  const MockDocRequest = jest.fn().mockImplementation((data) => ({
    status: "for validation",
    createdAt: new Date("2026-12-05T08:00:00Z"),
    ...data,
    _id: "60d5ec49f1b2c8112c8e4568",
    save: jest.fn().mockResolvedValue(true),
  }));
  MockDocRequest.find = jest.fn();
  MockDocRequest.findById = jest.fn();
  MockDocRequest.findByIdAndDelete = jest.fn();
  return { default: MockDocRequest };
});

jest.unstable_mockModule("../src/services/storageService.js", () => ({
  saveImage: jest.fn().mockResolvedValue("/images/test-receipt.jpg"),
}));

const mockCitizen = (await import("../src/models/citizen.js")).default;
const mockDocRequest = (await import("../src/models/documentRequest.js")).default;
const app = (await import("../src/app.js")).default;

const validToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

describe("Document Request Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/document-requests", () => {
    it("should return 401 when token is missing", async () => {
      const res = await request(app)
        .post("/api/document-requests")
        .send({ docType: "Barangay Clearance" });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when citizen is not verified", async () => {
      mockCitizen.findById.mockResolvedValue({
        _id: "60d5ec49f1b2c8112c8e4567",
        isVerified: false,
        email: "citizen@example.com",
      });

      const res = await request(app)
        .post("/api/document-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .field("docType", "Barangay Clearance");

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("not verified");
    });

    it("should create document request with generated UUID and citizen default email", async () => {
      mockCitizen.findById.mockResolvedValue({
        _id: "60d5ec49f1b2c8112c8e4567",
        isVerified: true,
        email: "citizen@example.com",
      });

      const res = await request(app)
        .post("/api/document-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .field("docType", "Barangay Clearance")
        .field("receiptNumber", "RCP-2026-0001")
        .attach("receipt", Buffer.from("fake-image"), {
          filename: "receipt.jpg",
          contentType: "image/jpeg",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.uuid).toBeDefined();
      expect(res.body.data.status).toBe("for validation");
      expect(res.body.data.receipt).toBe("/images/test-receipt.jpg");
      expect(res.body.data.createdAt).toBeDefined();
    });

    it("should return 400 when receiptNumber is missing", async () => {
      mockCitizen.findById.mockResolvedValue({
        _id: "60d5ec49f1b2c8112c8e4567",
        isVerified: true,
        email: "citizen@example.com",
      });

      const res = await request(app)
        .post("/api/document-requests")
        .set("Authorization", `Bearer ${validToken}`)
        .field("docType", "Barangay Clearance")
        .attach("receipt", Buffer.from("fake-image"), {
          filename: "receipt.jpg",
          contentType: "image/jpeg",
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("receiptNumber");
    });
  });

  describe("GET /api/document-requests", () => {
    it("should list requests for the authenticated citizen", async () => {
      const sampleList = [
        { uuid: "uuid-1", docType: "Clearance" },
        { uuid: "uuid-2", docType: "Indigency" },
      ];
      mockDocRequest.find.mockResolvedValue(sampleList);

      const res = await request(app)
        .get("/api/document-requests")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
    });

    it("should list requests by citizen id from the path", async () => {
      const sampleList = [{ uuid: "uuid-1", docType: "Clearance" }];
      mockDocRequest.find.mockResolvedValue(sampleList);

      const res = await request(app)
        .get("/api/document-requests/citizen/60d5ec49f1b2c8112c8e4567")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(mockDocRequest.find).toHaveBeenCalledWith({
        requestBy: "60d5ec49f1b2c8112c8e4567",
      });
    });

    it("should return an empty list when citizen has no requests", async () => {
      mockDocRequest.find.mockResolvedValue([]);

      const res = await request(app)
        .get("/api/document-requests/citizen/60d5ec49f1b2c8112c8e4567")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });

    it("should return 401 when token is missing on citizen lookup", async () => {
      const res = await request(app).get(
        "/api/document-requests/citizen/60d5ec49f1b2c8112c8e4567"
      );

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("PATCH /api/document-requests/:id", () => {
    it("should update status and processedBy partially", async () => {
      const mockDoc = {
        _id: "doc123",
        status: "open",
        processedBy: null,
        save: jest.fn().mockResolvedValue(true),
      };
      mockDocRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch("/api/document-requests/doc123")
        .send({ status: "processing", processedBy: "staff456" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.status).toBe("processing");
      expect(mockDoc.processedBy).toBe("staff456");
    });
  });

  describe("DELETE /api/document-requests/:id", () => {
    it("should delete document request", async () => {
      mockDocRequest.findByIdAndDelete.mockResolvedValue({ _id: "doc123" });

      const res = await request(app).delete("/api/document-requests/doc123");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
