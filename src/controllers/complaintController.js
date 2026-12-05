import {
  createComplaint,
  listComplaints,
  listAllComplaints,
  updateComplaint,
  deleteComplaint,
} from "../services/complaintService.js";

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
    const { complaintType, description } = req.body;
    const complaint = await createComplaint(req.citizenId, {
      complaintType,
      description,
    });
    return sendSuccess(res, 201, "Complaint created", complaint);
  } catch (error) {
    return sendError(res, error);
  }
};

const list = async (req, res) => {
  try {
    const complaints = await listComplaints(req.citizenId);
    return sendSuccess(res, 200, "Complaints fetched", complaints);
  } catch (error) {
    return sendError(res, error);
  }
};

const listAll = async (req, res) => {
  try {
    const complaints = await listAllComplaints();
    return sendSuccess(res, 200, "Complaints fetched", complaints);
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const complaint = await updateComplaint(req.params.id, req.body);
    return sendSuccess(res, 200, "Complaint updated", complaint);
  } catch (error) {
    return sendError(res, error);
  }
};

const remove = async (req, res) => {
  try {
    await deleteComplaint(req.params.id);
    return sendSuccess(res, 200, "Complaint deleted");
  } catch (error) {
    return sendError(res, error);
  }
};

export { create, list, listAll, update, remove };
