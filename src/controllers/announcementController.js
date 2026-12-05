import {
  createAnnouncement,
  listAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
} from "../services/announcementService.js";

const sendSuccess = (res, statusCode, message, data) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const sendError = (res, error) => {
  const statusCode = error.statusCode || 500;
  const message = error.statusCode ? error.message : "Internal server error";
  return res.status(statusCode).json({ success: false, message });
};

const create = async (req, res) => {
  try {
    const { title, body } = req.body;
    const announcement = await createAnnouncement(req.staffId, { title, body });
    return sendSuccess(res, 201, "Announcement created", announcement);
  } catch (error) {
    return sendError(res, error);
  }
};

const list = async (req, res) => {
  try {
    const announcements = await listAnnouncements();
    return sendSuccess(res, 200, "Announcements fetched", announcements);
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const announcement = await updateAnnouncement(req.params.id, req.body);
    return sendSuccess(res, 200, "Announcement updated", announcement);
  } catch (error) {
    return sendError(res, error);
  }
};

const remove = async (req, res) => {
  try {
    await deleteAnnouncement(req.params.id);
    return sendSuccess(res, 200, "Announcement deleted");
  } catch (error) {
    return sendError(res, error);
  }
};

export { create, list, update, remove };
