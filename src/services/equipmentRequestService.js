import { randomUUID } from "crypto";
import EquipRequest from "../models/equipmentRequest.js";
import Citizen from "../models/citizen.js";

const fail = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

const findCitizenById = async (citizenId) => {
  const citizen = await Citizen.findById(citizenId);
  if (!citizen) {
    fail("Citizen not found", 404);
  }
  return citizen;
};

const assertCitizenActive = (citizen) => {
  if (!citizen.isActive) {
    fail("Citizen account is deactivated", 403);
  }
};

const assertCitizenVerified = (citizen) => {
  if (!citizen.isVerified) {
    fail("Citizen is not verified", 403);
  }
};

const isValidDate = (value) => {
  return !Number.isNaN(Date.parse(value));
};

const isValidTime = (value) => {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
};

const createRequest = async (
  citizenId,
  { nameOfEquipment, quantity, purpose, bookingDate, bookingTime, contactNumber }
) => {
  const citizen = await findCitizenById(citizenId);
  assertCitizenActive(citizen);
  assertCitizenVerified(citizen);

  if (!nameOfEquipment || !nameOfEquipment.trim()) {
    fail("nameOfEquipment is required", 400);
  }

  if (!purpose || !purpose.trim()) {
    fail("purpose is required", 400);
  }

  if (!bookingDate || !isValidDate(bookingDate)) {
    fail("bookingDate is required in a valid date format (YYYY-MM-DD)", 400);
  }

  if (!bookingTime || !isValidTime(bookingTime)) {
    fail("bookingTime is required in 24-hour HH:mm format", 400);
  }

  const equipRequest = new EquipRequest({
    uuid: randomUUID(),
    nameOfEquipment,
    quantity,
    purpose,
    bookingDate,
    bookingTime,
    contactNumber,
    requestBy: citizenId,
  });

  await equipRequest.save();

  return equipRequest;
};

const listRequests = async (citizenId) => {
  return EquipRequest.find({ requestBy: citizenId });
};

const listAllRequests = async () => {
  return EquipRequest.find()
    .populate("requestBy", "firstName lastName email")
    .populate("processedBy", "firstName lastName position")
    .sort({ createdAt: -1 });
};

const listRequestsByCitizenId = async (citizenId) => {
  return EquipRequest.find({ requestBy: citizenId });
};

const applyUpdate = (equipRequest, updates) => {
  const allowed = ["status", "processedBy", "rejectionReason"];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      equipRequest[key] = updates[key];
    }
  }

  return equipRequest;
};

const markReturned = (equipRequest) => {
  equipRequest.returnedDate = new Date();
  return equipRequest;
};

const clearReturned = (equipRequest) => {
  equipRequest.returnedDate = undefined;
  return equipRequest;
};

const syncReturnedDate = (equipRequest) => {
  if (equipRequest.status === "returned" && !equipRequest.returnedDate) {
    return markReturned(equipRequest);
  }
  if (equipRequest.status !== "returned" && equipRequest.returnedDate) {
    return clearReturned(equipRequest);
  }
  return equipRequest;
};

const updateRequest = async (requestId, updates) => {
  const equipRequest = await EquipRequest.findById(requestId);
  if (!equipRequest) {
    fail("Equipment request not found", 404);
  }

  applyUpdate(equipRequest, updates);
  syncReturnedDate(equipRequest);

  await equipRequest.save();

  return equipRequest;
};

const deleteRequest = async (requestId) => {
  const equipRequest = await EquipRequest.findByIdAndDelete(requestId);
  if (!equipRequest) {
    fail("Equipment request not found", 404);
  }
  return equipRequest;
};

export { createRequest, listRequests, listAllRequests, listRequestsByCitizenId, updateRequest, deleteRequest };
