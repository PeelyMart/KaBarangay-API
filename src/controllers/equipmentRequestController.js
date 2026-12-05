import {
  createRequest,
  listRequests,
  listAllRequests,
  listRequestsByCitizenId,
  updateRequest,
  deleteRequest,
} from "../services/equipmentRequestService.js";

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
    const {
      nameOfEquipment,
      quantity,
      purpose,
      bookingDate,
      bookingTime,
      contactNumber,
    } = req.body;
    const equipRequest = await createRequest(req.citizenId, {
      nameOfEquipment,
      quantity,
      purpose,
      bookingDate,
      bookingTime,
      contactNumber,
    });
    return sendSuccess(res, 201, "Equipment request created", equipRequest);
  } catch (error) {
    return sendError(res, error);
  }
};

const list = async (req, res) => {
  try {
    const requests = await listRequests(req.citizenId);
    return sendSuccess(res, 200, "Equipment requests fetched", requests);
  } catch (error) {
    return sendError(res, error);
  }
};

const listAll = async (req, res) => {
  try {
    const requests = await listAllRequests();
    return sendSuccess(res, 200, "Equipment requests fetched", requests);
  } catch (error) {
    return sendError(res, error);
  }
};

const listByCitizen = async (req, res) => {
  try {
    const requests = await listRequestsByCitizenId(req.params.citizenId);
    return sendSuccess(res, 200, "Equipment requests fetched", requests);
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const equipRequest = await updateRequest(req.params.id, req.body);
    return sendSuccess(res, 200, "Equipment request updated", equipRequest);
  } catch (error) {
    return sendError(res, error);
  }
};

const remove = async (req, res) => {
  try {
    await deleteRequest(req.params.id);
    return sendSuccess(res, 200, "Equipment request deleted");
  } catch (error) {
    return sendError(res, error);
  }
};

export { create, list, listAll, listByCitizen, update, remove };
