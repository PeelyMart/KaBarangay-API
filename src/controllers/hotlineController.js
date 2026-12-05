import {
  listHotlines,
  createHotline,
  updateHotline,
  deleteHotline,
} from "../services/hotlineService.js";

const sendSuccess = (res, statusCode, message, data) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const sendError = (res, error) => {
  const statusCode = error.statusCode || 500;
  const message = error.statusCode ? error.message : "Internal server error";
  return res.status(statusCode).json({ success: false, message });
};

const list = async (req, res) => {
  try {
    const hotlines = await listHotlines();
    return sendSuccess(res, 200, "Hotlines fetched", hotlines);
  } catch (error) {
    return sendError(res, error);
  }
};

const create = async (req, res) => {
  try {
    const hotline = await createHotline(req.body);
    return sendSuccess(res, 201, "Hotline created", hotline);
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const hotline = await updateHotline(req.params.id, req.body);
    return sendSuccess(res, 200, "Hotline updated", hotline);
  } catch (error) {
    return sendError(res, error);
  }
};

const remove = async (req, res) => {
  try {
    await deleteHotline(req.params.id);
    return sendSuccess(res, 200, "Hotline deleted");
  } catch (error) {
    return sendError(res, error);
  }
};

export { list, create, update, remove };