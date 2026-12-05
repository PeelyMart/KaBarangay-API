import { listAllCitizens, findCitizen, updateCitizen } from "../services/citizenService.js";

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
    const citizens = await listAllCitizens();
    return sendSuccess(res, 200, "Citizens fetched", citizens);
  } catch (error) {
    return sendError(res, error);
  }
};

const getOne = async (req, res) => {
  try {
    const citizen = await findCitizen(req.params.id);
    return sendSuccess(res, 200, "Citizen fetched", {
      _id: citizen._id,
      firstName: citizen.firstName,
      lastName: citizen.lastName,
      email: citizen.email,
      isActive: citizen.isActive,
      isVerified: citizen.isVerified,
      idPath: citizen.idPath,
      createdAt: citizen.createdAt,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const citizen = await updateCitizen(req.params.id, req.body);
    return sendSuccess(res, 200, "Citizen updated", citizen);
  } catch (error) {
    return sendError(res, error);
  }
};

export { list, getOne, update };
