import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/staff.js", () => {
  const MockStaff = jest.fn();
  MockStaff.findById = jest.fn();
  return { default: MockStaff };
});

jest.unstable_mockModule("../src/models/complaint.js", () => {
  const MockComplaint = jest.fn();
  MockComplaint.find = jest.fn();
  MockComplaint.findById = jest.fn();
  MockComplaint.findByIdAndDelete = jest.fn();
  return { default: MockComplaint };
});

const mockStaff = (await import("../src/models/staff.js")).default;
const mockComplaint = (await import("../src/models/complaint.js")).default;
const app = (await import("../src/app.js")).default;

const PATH = "/api/c3RhZmY/complaints";

const staffToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4599" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const activeStaff = { _id: "60d5ec49f1b2c8112c8e4599", isActive: true };

const citizenToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

describe("Staff Complaint Routes", () => {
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

    it("should list all complaints with populated citizen and staff names", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockComplaint.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([
          {
            _id: "c1",
            uuid: "uuid-1",
            complaintType: "Noise",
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
    });
  });

  describe(`PATCH ${PATH}/:id`, () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app)
        .patch(`${PATH}/complaint123`)
        .send({ status: "processing" });

      expect(res.statusCode).toBe(401);
    });

    it("should update status and processedBy", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        _id: "complaint123",
        status: "open",
        processedBy: null,
        save: jest.fn().mockResolvedValue(true),
      };
      mockComplaint.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${PATH}/complaint123`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "processing", processedBy: "60d5ec49f1b2c8112c8e4599" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.status).toBe("processing");
      expect(mockDoc.processedBy).toBe("60d5ec49f1b2c8112c8e4599");
    });

    it("should return 404 when complaint does not exist", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockComplaint.findById.mockResolvedValue(null);

      const res = await request(app)
        .patch(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "closed" });

      expect(res.statusCode).toBe(404);
    });
  });

  describe(`DELETE ${PATH}/:id`, () => {
    it("should delete complaint with staff token", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockComplaint.findByIdAndDelete.mockResolvedValue({ _id: "complaint123" });

      const res = await request(app)
        .delete(`${PATH}/complaint123`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 when deleting nonexistent complaint", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockComplaint.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app)
        .delete(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
