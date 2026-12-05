import { randomUUID } from "crypto";
import Announcement from "../models/Announcement.js";

const fail = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

const createAnnouncement = async (staffId, { title, body }) => {
  if (!title || !title.trim()) {
    fail("title is required", 400);
  }

  const announcement = new Announcement({
    uuid: randomUUID(),
    title,
    body,
    postedBy: staffId,
  });

  await announcement.save();

  return announcement;
};

const listAnnouncements = async () => {
  return Announcement.find().sort({ createdAt: -1 });
};

const applyUpdate = (announcement, updates) => {
  const allowed = ["title", "body"];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      announcement[key] = updates[key];
    }
  }

  return announcement;
};

const updateAnnouncement = async (announcementId, updates) => {
  const announcement = await Announcement.findById(announcementId);
  if (!announcement) {
    fail("Announcement not found", 404);
  }

  applyUpdate(announcement, updates);

  await announcement.save();

  return announcement;
};

const deleteAnnouncement = async (announcementId) => {
  const announcement = await Announcement.findByIdAndDelete(announcementId);
  if (!announcement) {
    fail("Announcement not found", 404);
  }
  return announcement;
};

export { createAnnouncement, listAnnouncements, updateAnnouncement, deleteAnnouncement };
