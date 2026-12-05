import request from "supertest";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../src/models/staff.js", () => {
  const MockStaff = jest.fn();
  MockStaff.findById = jest.fn();
  return { default: MockStaff };
});

jest.unstable_mockModule("../src/models/Announcement.js", () => {
  const MockAnnouncement = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: "60d5ec49f1b2c8112c8e4571",
    save: jest.fn().mockResolvedValue(true),
  }));
  MockAnnouncement.find = jest.fn(() => ({
    sort: jest.fn().mockResolvedValue([]),
  }));
  MockAnnouncement.findById = jest.fn();
  MockAnnouncement.findByIdAndDelete = jest.fn();
  return { default: MockAnnouncement };
});

const mockStaff = (await import("../src/models/staff.js")).default;
const mockAnnouncement = (await import("../src/models/Announcement.js")).default;
const app = (await import("../src/app.js")).default;

const staffToken = jwt.sign(
  { id: "60d5ec49f1b2c8112c8e4599" },
  "kabarangay_jwt_secret_key_change_in_env"
);

const activeStaff = {
  _id: "60d5ec49f1b2c8112c8e4599",
  isActive: true,
  email: "staff@example.com",
};

const BASE = "/api/c3RhZmY/announcements";

describe("Announcement Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST " + BASE, () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app)
        .post(BASE)
        .send({ title: "Road Closure", body: "Main street closed Saturday" });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when staff does not exist or is inactive", async () => {
      mockStaff.findById.mockResolvedValue(null);

      const res = await request(app)
        .post(BASE)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ title: "Road Closure", body: "Main street closed Saturday" });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toContain("Unauthorized staff");
    });

    it("should return 400 when title is missing", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);

      const res = await request(app)
        .post(BASE)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ body: "Main street closed Saturday" });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("title");
    });

    it("should create announcement with generated UUID", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);

      const res = await request(app)
        .post(BASE)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ title: "Road Closure", body: "Main street closed Saturday" });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.uuid).toBeDefined();
      expect(res.body.data.title).toBe("Road Closure");
    });
  });

  describe("GET " + BASE, () => {
    it("should list announcements without authentication", async () => {
      const sampleList = [
        { uuid: "uuid-1", title: "Road Closure" },
        { uuid: "uuid-2", title: "Free Vaccination" },
      ];
      mockAnnouncement.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(sampleList),
      });

      const res = await request(app).get(BASE);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("PATCH " + BASE + "/:id", () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app)
        .patch(`${BASE}/announcement123`)
        .send({ title: "Updated" });

      expect(res.statusCode).toBe(401);
    });

    it("should update title and body partially", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      const mockDoc = {
        _id: "announcement123",
        title: "Road Closure",
        body: "Main street closed Saturday",
        save: jest.fn().mockResolvedValue(true),
      };
      mockAnnouncement.findById.mockResolvedValue(mockDoc);

      const res = await request(app)
        .patch(`${BASE}/announcement123`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ title: "Updated Road Closure" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockDoc.title).toBe("Updated Road Closure");
      expect(mockDoc.body).toBe("Main street closed Saturday");
    });
  });

  describe("DELETE " + BASE + "/:id", () => {
    it("should return 401 when staff token is missing", async () => {
      const res = await request(app).delete(`${BASE}/announcement123`);

      expect(res.statusCode).toBe(401);
    });

    it("should delete announcement with staff token", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockAnnouncement.findByIdAndDelete.mockResolvedValue({ _id: "announcement123" });

      const res = await request(app)
        .delete(`${BASE}/announcement123`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 when deleting nonexistent announcement", async () => {
      mockStaff.findById.mockResolvedValue(activeStaff);
      mockAnnouncement.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app)
        .delete(`${BASE}/none`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
