import {
  createRequest,
  buildCreationView,
  listRequests,
  listAllRequests,
  listRequestsByCitizenId,
  updateRequest,
  deleteRequest,
} from "../services/documentRequestService.js";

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
    const { docType, receiptNumber, sendTo, receipt } = req.body;
    const docRequest = await createRequest(req.citizenId, {
      docType,
      receiptNumber,
      sendTo,
      receipt,
      file: req.file,
    });
    return sendSuccess(
      res,
      201,
      "Document request created",
      buildCreationView(docRequest)
    );
  } catch (error) {
    return sendError(res, error);
  }
};

const list = async (req, res) => {
  try {
    const requests = await listRequests(req.citizenId);
    return sendSuccess(res, 200, "Document requests fetched", requests);
  } catch (error) {
    return sendError(res, error);
  }
};

const listAll = async (req, res) => {
  try {
    const requests = await listAllRequests();
    return sendSuccess(res, 200, "Document requests fetched", requests);
  } catch (error) {
    return sendError(res, error);
  }
};

const listByCitizen = async (req, res) => {
  try {
    const requests = await listRequestsByCitizenId(req.params.citizenId);
    return sendSuccess(res, 200, "Document requests fetched", requests);
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const docRequest = await updateRequest(req.params.id, req.body);
    return sendSuccess(res, 200, "Document request updated", docRequest);
  } catch (error) {
    return sendError(res, error);
  }
};

const remove = async (req, res) => {
  try {
    await deleteRequest(req.params.id);
    return sendSuccess(res, 200, "Document request deleted");
  } catch (error) {
    return sendError(res, error);
  }
};

export { create, list, listAll, listByCitizen, update, remove };
