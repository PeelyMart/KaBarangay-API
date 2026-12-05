import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/staff.js", () => {
  const MockStaff = jest.fn();
  MockStaff.findById = jest.fn();
  return { default: MockStaff };
});

jest.unstable_mockModule("../src/models/equipmentRequest.js", () => {
  const MockEquipRequest = jest.fn();
  MockEquipRequest.find = jest.fn();
  MockEquipRequest.findById = jest.fn();
  MockEquipRequest.findByIdAndDelete = jest.fn();
  return { default: MockEquipRequest };
});

const mockStaff = (await import("../src/models/staff.js")).default;
const mockEquipRequest = (await import("../src/models/equipmentRequest.js")).default;
const app = (await import("../src/app.js")).default;

const PATH = "/api/c3RhZmY/equipment-requests";

const staffToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4599" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const citizenToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4567" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const activeStaff = { _id: "60d5ec49f1b2c8112c8e4599", isActive: true };

describe("Staff Equipment Request Routes", () => {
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
      mockEquipRequest.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([
          {
            _id: "e1",
            uuid: "uuid-1",
            nameOfEquipment: "Projector",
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
        .patch(`${PATH}/equip123`)
        .send({ status: "borrowing" });

      expect(res.statusCode).toBe(401);
    });

    it("should update status and processedBy", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        _id: "equip123",
        status: "requesting",
        processedBy: null,
        returnedDate: undefined,
        save: jest.fn().mockResolvedValue(true),
      };
      mockEquipRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${PATH}/equip123`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "borrowing", processedBy: "60d5ec49f1b2c8112c8e4599" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.status).toBe("borrowing");
      expect(mockDoc.processedBy).toBe("60d5ec49f1b2c8112c8e4599");
    });

    it("should set returnedDate automatically when status becomes returned", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        _id: "equip123",
        status: "borrowing",
        processedBy: "60d5ec49f1b2c8112c8e4599",
        returnedDate: undefined,
        save: jest.fn().mockResolvedValue(true),
      };
      mockEquipRequest.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${PATH}/equip123`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "returned" });

      expect(res.statusCode).toBe(200);
      expect(mockDoc.returnedDate).toBeInstanceOf(Date);
      expect(mockDoc.processedBy).toBe("60d5ec49f1b2c8112c8e4599");
    });

    it("should return 404 when request does not exist", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockEquipRequest.findById.mockResolvedValue(null);

      const res = await request(app)
        .patch(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ status: "borrowing" });

      expect(res.statusCode).toBe(404);
    });
  });

  describe(`DELETE ${PATH}/:id`, () => {
    it("should delete request with staff token", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockEquipRequest.findByIdAndDelete.mockResolvedValue({ _id: "equip123" });

      const res = await request(app)
        .delete(`${PATH}/equip123`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 when deleting nonexistent request", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockEquipRequest.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app)
        .delete(`${PATH}/none`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
