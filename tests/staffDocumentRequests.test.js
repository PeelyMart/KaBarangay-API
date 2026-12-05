import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/staff.js", () => {
  const MockStaff = jest.fn();
  MockStaff.findById = jest.fn();
  return { default: MockStaff };
});

jest.unstable_mockModule("../src/models/documentRequest.js", () => {
  const MockDocRequest = jest.fn();
  MockDocRequest.find = jest.fn();
  MockDocRequest.findById = jest.fn();
  MockDocRequest.findByIdAndDelete = jest.fn();
  return { default: MockDocRequest };
});

const mockStaff = (await import("../src/models/staff.js")).default;
const mockDocRequest = (await import("../src/models/documentRequest.js")).default;
const app = (await import("../src/app.js")).default;

const PATH = "/api/c3RhZmY/document-requests";

const staffToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4599" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const citizenToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const activeStaff = { _id: "60d5ec49f1b2c8112c8e4599", isActive: true };

describe("Staff Document Request Routes", () => {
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

    it("should list all requests with populated citizen and staff names", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockDocRequest.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([
          {
            _id: "d1",
            uuid: "uuid-1",
            docType: "Barangay Clearance",
            receipt: "/images/abc.jpg",
            requestBy: { firstName: "Juan", lastName: "Cruz" },
            processedBy: null,
          },
        ]),
      });

      const res = await request(app)
        .get(PATH)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].requestBy.firstName).toBe("Juan");
      expect(res.body.data[0].receipt).toBe("/images/abc.jpg");
    });
  });

  describe(`PATCH ${PATH}/:id`, () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app)
        .patch(`${PATH}/doc123`)
        .send({ status: "open" });

      expect(res.statusCode).toBe(401);
    });

    it("should update status and processedBy", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        _id: "doc123",
        status: "for validation",
        processedBy: null,
        save: jest.fn().mockResolvedValue(true),
      };
      mockDocRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${PATH}/doc123`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "processing", processedBy: "60d5ec49f1b2c8112c8e4599" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.status).toBe("processing");
      expect(mockDoc.processedBy).toBe("60d5ec49f1b2c8112c8e4599");
    });

    it("should return 404 when request does not exist", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockDocRequest.findById.mockResolvedValue(null);

      const res = await request(app)
        .patch(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "closed" });

      expect(res.statusCode).toBe(404);
    });
  });

  describe(`DELETE ${PATH}/:id`, () => {
    it("should delete request with staff token", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockDocRequest.findByIdAndDelete.mockResolvedValue({ _id: "doc123" });

      const res = await request(app)
        .delete(`${PATH}/doc123`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 when deleting nonexistent request", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockDocRequest.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app)
        .delete(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
